import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:image_picker/image_picker.dart';
import '../core/services/api_client.dart';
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
  String? _aiOutput;
  List<String>? _setupInstructions;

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

    return AnimatedContainer(
      duration: const Duration(milliseconds: 500),
      decoration: BoxDecoration(
        gradient: RadialGradient(
          center: const Alignment(0, -0.65),
          radius: 1.0,
          colors: [world.glow, Colors.transparent],
        ),
      ),
      child: Column(
        children: [
          // Top World Bar + Mode Switcher
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      width: 9,
                      height: 9,
                      decoration: BoxDecoration(color: world.accent, shape: BoxShape.circle),
                    ),
                    const SizedBox(width: 8),
                    Text(world.label,
                        style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, letterSpacing: 0.2)),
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
            // Horizontal scrollable pill-chips for 11 AI tools
            SizedBox(
              height: 44,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 20),
                children: _tools.map((t) {
                  final key = t['key'].toString();
                  final selected = _activeToolKey == key;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(t['title'].toString().replaceAll(' Generator', '')),
                      selected: selected,
                      onSelected: (_) => setState(() => _activeToolKey = key),
                    ),
                  );
                }).toList(),
              ),
            ),

            // 1-click presets
            SizedBox(
              height: 40,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 20),
                children: _presets
                    .map((p) => Padding(
                          padding: const EdgeInsets.only(right: 8),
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

            // Soft Layered World Output Stage
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
                child: Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.03),
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: Colors.white.withValues(alpha: 0.07)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            _aiOutput != null ? 'Session Output' : 'Ready in ${world.label}',
                            style: const TextStyle(fontSize: 12, color: Color(0xFFA1A1AA)),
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
                                  icon: const Icon(Icons.bookmark_border_rounded, size: 18),
                                  onPressed: () {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(content: Text('Saved to Projects')),
                                    );
                                  },
                                ),
                              ],
                            ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Expanded(
                        child: _runningAi
                            ? Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  LinearProgressIndicator(minHeight: 2, color: world.accent),
                                  const SizedBox(height: 16),
                                  const Text('Composing inside this world...',
                                      style: TextStyle(color: Color(0xFF71717A), fontSize: 13)),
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
                                    ? SingleChildScrollView(child: SelectableText(_aiOutput!))
                                    : const Center(
                                        child: Text(
                                          'Enter your idea in the dock below or tap a preset.',
                                          textAlign: TextAlign.center,
                                          style: TextStyle(color: Color(0xFF71717A), fontSize: 13),
                                        ),
                                      ),
                      ),
                    ],
                  ),
                ),
              ),
            ),

            // Signature Floating Now-Playing Style Dock
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 0, 20, 96),
              child: Container(
                padding: const EdgeInsets.fromLTRB(14, 6, 6, 6),
                decoration: BoxDecoration(
                  color: const Color(0xFF18181D),
                  borderRadius: BorderRadius.circular(28),
                  border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
                ),
                child: Row(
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
                          hintText: 'Create inside ${world.label}...',
                          border: InputBorder.none,
                          enabledBorder: InputBorder.none,
                          focusedBorder: InputBorder.none,
                          filled: false,
                        ),
                      ),
                    ),
                    IconButton.filled(
                      onPressed: _runningAi ? null : _runAi,
                      icon: const Icon(Icons.play_arrow_rounded),
                    ),
                  ],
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
    );
  }
}
