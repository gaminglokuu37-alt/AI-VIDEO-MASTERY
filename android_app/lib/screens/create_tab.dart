import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import '../core/services/api_client.dart';
import '../core/theme/shimmer.dart';
import '../core/theme/world_palettes.dart';

class CreateTab extends StatefulWidget {
  final AvmApiClient api;
  final Map<String, dynamic>? user;
  final VoidCallback onOrderCreated;
  final VoidCallback onRequireAuth;

  const CreateTab({
    super.key,
    required this.api,
    required this.user,
    required this.onOrderCreated,
    required this.onRequireAuth,
  });

  @override
  State<CreateTab> createState() => _CreateTabState();
}

class _CreateTabState extends State<CreateTab> {
  String _mode = 'ai_tools';
  List<dynamic> _tools = [];
  String _activeToolKey = 'video-script';
  final _promptCtrl = TextEditingController();
  bool _runningAi = false;
  bool _savingProject = false;
  String? _aiOutput;
  List<String>? _setupInstructions;

  // Finger-following floating dock state
  double _dockDragOffset = 0;
  bool _dockExpanded = false;

  // Custom Video Ad Order fields
  final _customerCtrl = TextEditingController();
  final _bizCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  String _videoType = 'Product Advertisement Videos';
  String _duration = '30 seconds';
  String _language = 'English';
  String? _logoUrl;
  final List<String> _refUrls = [];
  bool _submittingOrder = false;

  static const _presets = [
    ('30s Espresso Ad', 'video-script', '30-second dark moody iced espresso commercial for Reels'),
    ('Veo Macro Orbit', 'video-prompt', '85mm macro orbit around a titanium smartwatch, 60fps'),
    ('Viral Shorts Hook', 'video-idea', '5 YouTube Shorts hooks for an AI creator channel'),
  ];

  static const _videoTypes = [
    'Product Advertisement Videos',
    'Restaurant Advertisements',
    'Food Commercials',
    'Clothing Brand Promotions',
    'Real Estate Videos',
    'Business Introduction Videos',
    'Social Media Advertisements',
    'YouTube Advertisements',
    'Cinematic Commercials',
    'Logo Animations',
    'Event Promotional Videos',
  ];

  @override
  void initState() {
    super.initState();
    _loadTools();
  }

  Future<void> _loadTools() async {
    try {
      final res = await widget.api.fetchAiTools();
      if (mounted) {
        setState(() => _tools = (res['tools'] as List<dynamic>?) ?? []);
      }
    } catch (_) {}
  }

  void _cycleTool(int delta) {
    if (_tools.isEmpty) return;
    final idx = _tools.indexWhere((t) => t['key'].toString() == _activeToolKey);
    final next = ((idx < 0 ? 0 : idx) + delta) % _tools.length;
    final resolved = next < 0 ? _tools.length - 1 : next;
    setState(() => _activeToolKey = _tools[resolved]['key'].toString());
  }

  Future<void> _runAi() async {
    if (_promptCtrl.text.trim().isEmpty) return;
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    setState(() {
      _runningAi = true;
      _aiOutput = null;
      _setupInstructions = null;
      _dockExpanded = false;
    });
    try {
      final res = await widget.api.runAiTool(_activeToolKey, {'prompt': _promptCtrl.text.trim()});
      if (mounted) setState(() => _aiOutput = res['output']?.toString());
    } on ApiException catch (e) {
      if (mounted) {
        if (e.code == 'AI_NOT_CONFIGURED') {
          setState(() => _setupInstructions = e.setupInstructions);
        } else {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.message)));
        }
      }
    } finally {
      if (mounted) setState(() => _runningAi = false);
    }
  }

  Future<void> _saveToLibrary(String toolTitle) async {
    if (_aiOutput == null || _savingProject) return;
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    setState(() => _savingProject = true);
    try {
      await widget.api.saveProject(
        title: '$toolTitle: ${_promptCtrl.text.trim().isNotEmpty ? _promptCtrl.text.trim() : 'AI Output'}',
        projectType: 'ai_generation',
        summary: 'Generated with $toolTitle',
        aiOutput: _aiOutput,
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Saved to Library → Projects')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Could not save project: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _savingProject = false);
    }
  }

  Future<void> _pickAndUpload(String purpose) async {
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    final xfile = await ImagePicker().pickImage(source: ImageSource.gallery);
    if (xfile == null) return;
    try {
      final url = await widget.api.uploadFile(File(xfile.path), purpose: purpose);
      if (mounted) {
        setState(() {
          if (purpose == 'logo') {
            _logoUrl = url;
          } else {
            _refUrls.add(url);
          }
        });
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  Future<void> _submitOrder() async {
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    setState(() => _submittingOrder = true);
    try {
      await widget.api.createOrder({
        'serviceId': 'srv-video-ads',
        'customerName': _customerCtrl.text.trim().isNotEmpty
            ? _customerCtrl.text.trim()
            : (widget.user?['fullName'] ?? ''),
        'businessName': _bizCtrl.text.trim(),
        'contactEmail': _emailCtrl.text.trim().isNotEmpty
            ? _emailCtrl.text.trim()
            : (widget.user?['email'] ?? ''),
        'contactPhone': _phoneCtrl.text.trim(),
        'productDescription': _descCtrl.text.trim(),
        'videoType': _videoType,
        'preferredDuration': _duration,
        'preferredLanguage': _language,
        'additionalInstructions': _notesCtrl.text.trim(),
        'logoUrl': _logoUrl,
        'referenceFiles': _refUrls,
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Order submitted! Check Library → Projects.')),
        );
        widget.onOrderCreated();
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    } finally {
      if (mounted) setState(() => _submittingOrder = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final world = WorldPalettes.forKey(_activeToolKey);
    final activeTool = _tools.firstWhere(
      (t) => t['key'].toString() == _activeToolKey,
      orElse: () => null,
    );
    final toolTitle = (activeTool?['title']?.toString() ?? 'AI Studio').replaceAll(' Generator', '');

    return AnimatedContainer(
      duration: const Duration(milliseconds: 800),
      curve: Curves.easeInOut,
      decoration: BoxDecoration(
        gradient: RadialGradient(
          center: const Alignment(-0.4, -0.7),
          radius: 1.15,
          colors: [world.glow, Colors.transparent],
        ),
      ),
      child: Stack(
        children: [
          // Secondary Artwork Mesh Accent
          Positioned.fill(
            child: IgnorePointer(
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 900),
                decoration: BoxDecoration(
                  gradient: RadialGradient(
                    center: const Alignment(0.75, 0.35),
                    radius: 0.9,
                    colors: [world.glow.withValues(alpha: 0.12), Colors.transparent],
                  ),
                ),
              ),
            ),
          ),

          Column(
            children: [
              // Minimal Chrome Header
              Padding(
                padding: const EdgeInsets.fromLTRB(22, 18, 22, 10),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                            color: world.accent,
                            shape: BoxShape.circle,
                            boxShadow: [BoxShadow(color: world.accent.withValues(alpha: 0.6), blurRadius: 10)],
                          ),
                        ),
                        const SizedBox(width: 10),
                        Text(
                          world.label,
                          style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, letterSpacing: 0.3),
                        ),
                      ],
                    ),
                    Row(
                      children: [
                        ChoiceChip(
                          label: const Text('Studio', style: TextStyle(fontSize: 12)),
                          selected: _mode == 'ai_tools',
                          onSelected: (_) => setState(() => _mode = 'ai_tools'),
                        ),
                        const SizedBox(width: 6),
                        ChoiceChip(
                          label: const Text('Order Ad', style: TextStyle(fontSize: 12)),
                          selected: _mode == 'order',
                          onSelected: (_) => setState(() => _mode = 'order'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),

              if (_mode == 'ai_tools') ...[
                // Output Stage (Swipe left/right to switch worlds!)
                Expanded(
                  child: GestureDetector(
                    onHorizontalDragEnd: (details) {
                      if ((details.primaryVelocity ?? 0) < -250) _cycleTool(1);
                      if ((details.primaryVelocity ?? 0) > 250) _cycleTool(-1);
                    },
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(20, 6, 20, 170),
                      child: Container(
                        padding: const EdgeInsets.all(22),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.03),
                          borderRadius: BorderRadius.circular(26),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  toolTitle,
                                  style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700, letterSpacing: -0.3),
                                ),
                                if (_aiOutput != null)
                                  Row(
                                    children: [
                                      IconButton(
                                        icon: const Icon(Icons.copy_rounded, size: 18),
                                        onPressed: () {
                                          Clipboard.setData(ClipboardData(text: _aiOutput!));
                                          ScaffoldMessenger.of(context).showSnackBar(
                                            const SnackBar(content: Text('Copied to clipboard')),
                                          );
                                        },
                                      ),
                                      IconButton(
                                        icon: Icon(
                                          _savingProject ? Icons.hourglass_top_rounded : Icons.bookmark_border_rounded,
                                          size: 18,
                                        ),
                                        onPressed: _savingProject ? null : () => _saveToLibrary(toolTitle),
                                      ),
                                    ],
                                  ),
                              ],
                            ),
                            const SizedBox(height: 14),
                            Expanded(
                              child: _runningAi
                                  ? const Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        ShimmerBox(height: 14, width: 180, radius: 8),
                                        SizedBox(height: 12),
                                        ShimmerBox(height: 14, radius: 8),
                                        SizedBox(height: 10),
                                        ShimmerBox(height: 14, width: 250, radius: 8),
                                        SizedBox(height: 10),
                                        ShimmerBox(height: 14, width: 210, radius: 8),
                                      ],
                                    )
                                  : _setupInstructions != null
                                      ? ListView(
                                          children: _setupInstructions!
                                              .map((s) => Padding(
                                                    padding: const EdgeInsets.only(bottom: 6),
                                                    child: Text('• $s',
                                                        style: const TextStyle(fontSize: 12, color: Colors.amberAccent)),
                                                  ))
                                              .toList(),
                                        )
                                      : _aiOutput != null
                                          ? SingleChildScrollView(
                                              child: SelectableText(
                                                _aiOutput!,
                                                style: const TextStyle(fontSize: 14, height: 1.6),
                                              ),
                                            )
                                          : Center(
                                              child: Column(
                                                mainAxisSize: MainAxisSize.min,
                                                children: [
                                                  Text(
                                                    'Swipe left/right to switch worlds,\nor pull up the dock below for presets.',
                                                    textAlign: TextAlign.center,
                                                    style: TextStyle(
                                                      color: Colors.white.withValues(alpha: 0.45),
                                                      fontSize: 13,
                                                      height: 1.5,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ] else
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.fromLTRB(20, 8, 20, 100),
                    children: [
                      SizedBox(
                        height: 44,
                        child: ListView(
                          scrollDirection: Axis.horizontal,
                          children: _videoTypes
                              .map((t) => Padding(
                                    padding: const EdgeInsets.only(right: 8),
                                    child: ChoiceChip(
                                      label: Text(t, style: const TextStyle(fontSize: 11)),
                                      selected: _videoType == t,
                                      onSelected: (_) => setState(() => _videoType = t),
                                    ),
                                  ))
                              .toList(),
                        ),
                      ),
                      const SizedBox(height: 12),
                      TextField(controller: _customerCtrl, decoration: const InputDecoration(labelText: 'Your Name')),
                      const SizedBox(height: 10),
                      TextField(controller: _bizCtrl, decoration: const InputDecoration(labelText: 'Business Name')),
                      const SizedBox(height: 10),
                      TextField(controller: _emailCtrl, decoration: const InputDecoration(labelText: 'Email')),
                      const SizedBox(height: 10),
                      TextField(controller: _phoneCtrl, decoration: const InputDecoration(labelText: 'Phone / WhatsApp')),
                      const SizedBox(height: 10),
                      TextField(controller: _descCtrl, maxLines: 3, decoration: const InputDecoration(labelText: 'Brief Description')),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: () => _pickAndUpload('logo'),
                              icon: const Icon(Icons.upload, size: 16),
                              label: Text(_logoUrl != null ? 'Logo Added' : 'Logo'),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: () => _pickAndUpload('reference'),
                              icon: const Icon(Icons.photo_outlined, size: 16),
                              label: Text(_refUrls.isNotEmpty ? '${_refUrls.length} Refs' : 'References'),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      TextField(controller: _notesCtrl, decoration: const InputDecoration(labelText: 'Notes')),
                      const SizedBox(height: 14),
                      FilledButton(
                        onPressed: _submittingOrder ? null : _submitOrder,
                        style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(50)),
                        child: Text(_submittingOrder ? 'Submitting...' : 'Submit Order'),
                      ),
                    ],
                  ),
                ),
            ],
          ),

          // Finger-Following Interactive Now-Playing Dock
          if (_mode == 'ai_tools')
            Positioned(
              left: 16,
              right: 16,
              bottom: 92,
              child: GestureDetector(
                onVerticalDragUpdate: (details) {
                  setState(() {
                    _dockDragOffset = (_dockDragOffset + details.delta.dy).clamp(-90.0, 40.0);
                  });
                },
                onVerticalDragEnd: (details) {
                  final v = details.primaryVelocity ?? 0;
                  setState(() {
                    if (v < -200 || _dockDragOffset < -30) {
                      _dockExpanded = true;
                    } else if (v > 200 || _dockDragOffset > 20) {
                      _dockExpanded = false;
                    }
                    _dockDragOffset = 0;
                  });
                },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 260),
                  curve: Curves.easeOutCubic,
                  transform: Matrix4.translationValues(0, _dockDragOffset * 0.35, 0),
                  padding: const EdgeInsets.fromLTRB(14, 8, 10, 10),
                  decoration: BoxDecoration(
                    color: const Color(0xFF16161B).withValues(alpha: 0.94),
                    borderRadius: BorderRadius.circular(28),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.45),
                        blurRadius: 28,
                        offset: const Offset(0, 12),
                      ),
                      BoxShadow(
                        color: world.glow.withValues(alpha: 0.25),
                        blurRadius: 24,
                      ),
                    ],
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      // Drag handle pill
                      GestureDetector(
                        onTap: () => setState(() => _dockExpanded = !_dockExpanded),
                        child: Container(
                          width: 34,
                          height: 4,
                          margin: const EdgeInsets.only(bottom: 8),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.22),
                            borderRadius: BorderRadius.circular(4),
                          ),
                        ),
                      ),
                      if (_dockExpanded) ...[
                        SizedBox(
                          height: 38,
                          child: ListView(
                            scrollDirection: Axis.horizontal,
                            children: _tools.map((t) {
                              final key = t['key'].toString();
                              return Padding(
                                padding: const EdgeInsets.only(right: 6),
                                child: ChoiceChip(
                                  label: Text(t['title'].toString().replaceAll(' Generator', ''),
                                      style: const TextStyle(fontSize: 11)),
                                  selected: _activeToolKey == key,
                                  onSelected: (_) => setState(() => _activeToolKey = key),
                                ),
                              );
                            }).toList(),
                          ),
                        ),
                        const SizedBox(height: 6),
                        SizedBox(
                          height: 36,
                          child: ListView(
                            scrollDirection: Axis.horizontal,
                            children: _presets
                                .map((p) => Padding(
                                      padding: const EdgeInsets.only(right: 6),
                                      child: ActionChip(
                                        label: Text(p.$1, style: const TextStyle(fontSize: 11)),
                                        onPressed: () {
                                          setState(() {
                                            _activeToolKey = p.$2;
                                            _promptCtrl.text = p.$3;
                                          });
                                        },
                                      ),
                                    ))
                                .toList(),
                          ),
                        ),
                        const SizedBox(height: 8),
                      ],
                      Row(
                        children: [
                          Container(
                            width: 8,
                            height: 8,
                            decoration: BoxDecoration(color: world.accent, shape: BoxShape.circle),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: TextField(
                              controller: _promptCtrl,
                              decoration: InputDecoration(
                                hintText: 'Create in ${world.label}...',
                                border: InputBorder.none,
                                enabledBorder: InputBorder.none,
                                focusedBorder: InputBorder.none,
                                filled: false,
                                isDense: true,
                              ),
                            ),
                          ),
                          IconButton.filled(
                            onPressed: _runningAi ? null : _runAi,
                            icon: Icon(_runningAi ? Icons.hourglass_top_rounded : Icons.play_arrow_rounded),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
