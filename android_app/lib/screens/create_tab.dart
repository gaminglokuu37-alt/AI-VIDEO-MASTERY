import 'dart:io';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../core/services/api_client.dart';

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
  final Map<String, TextEditingController> _toolCtrls = {};
  bool _runningAi = false;
  String? _aiOutput;
  List<String>? _setupInstructions;

  // Order Studio fields
  final _customerCtrl = TextEditingController();
  final _bizCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  final _notesCtrl = TextEditingController();
  String _videoType = 'Product Advertisement Videos';
  String _duration = '30 seconds';
  String _language = 'English';
  String _style = 'Dark Moody Cinematic';
  String? _logoUrl;
  final List<String> _refUrls = [];
  bool _submittingOrder = false;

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
        setState(() {
          _tools = (res['tools'] as List<dynamic>?) ?? [];
        });
      }
    } catch (_) {}
  }

  Future<void> _runAi() async {
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    final tool = _tools.firstWhere((t) => t['key'] == _activeToolKey, orElse: () => null);
    final fields = (tool?['fields'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? [];
    final inputs = <String, String>{};
    for (final f in fields) {
      inputs[f] = _toolCtrls[f]?.text ?? '';
    }
    setState(() {
      _runningAi = true;
      _aiOutput = null;
      _setupInstructions = null;
    });
    try {
      final res = await widget.api.runAiTool(_activeToolKey, inputs);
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
    final picker = ImagePicker();
    final xfile = await picker.pickImage(source: ImageSource.gallery);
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
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
      }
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
        'videoStyle': _style,
        'additionalInstructions': _notesCtrl.text.trim(),
        'logoUrl': _logoUrl,
        'referenceFiles': _refUrls,
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Order submitted! Check My Projects for live status.')),
        );
        widget.onOrderCreated();
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
      }
    } finally {
      if (mounted) setState(() => _submittingOrder = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final activeTool = _tools.firstWhere((t) => t['key'] == _activeToolKey, orElse: () => null);
    final fields = (activeTool?['fields'] as List<dynamic>?)?.map((e) => e.toString()).toList() ?? [];

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: SegmentedButton<String>(
            segments: const [
              ButtonSegment(value: 'ai_tools', label: Text('AI Tools (11)')),
              ButtonSegment(value: 'order', label: Text('Order Service')),
            ],
            selected: {_mode},
            onSelectionChanged: (s) => setState(() => _mode = s.first),
          ),
        ),
        Expanded(
          child: _mode == 'ai_tools'
              ? ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    DropdownButtonFormField<String>(
                      value: _tools.any((t) => t['key'] == _activeToolKey) ? _activeToolKey : null,
                      decoration: const InputDecoration(labelText: 'Select AI Creator Tool'),
                      items: _tools
                          .map((t) => DropdownMenuItem<String>(
                                value: t['key'].toString(),
                                child: Text(t['title'].toString()),
                              ))
                          .toList(),
                      onChanged: (v) {
                        if (v != null) {
                          setState(() {
                            _activeToolKey = v;
                            _aiOutput = null;
                            _setupInstructions = null;
                          });
                        }
                      },
                    ),
                    const SizedBox(height: 14),
                    ...fields.map((f) {
                      _toolCtrls.putIfAbsent(f, () => TextEditingController());
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 12),
                        child: TextField(
                          controller: _toolCtrls[f],
                          decoration: InputDecoration(labelText: f),
                        ),
                      );
                    }),
                    const SizedBox(height: 6),
                    FilledButton.icon(
                      onPressed: _runningAi ? null : _runAi,
                      style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(50)),
                      icon: const Icon(Icons.auto_awesome),
                      label: Text(_runningAi ? 'Generating...' : 'Generate with AI'),
                    ),
                    if (_setupInstructions != null) ...[
                      const SizedBox(height: 16),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text('AI API Key Setup Required',
                                  style: TextStyle(fontWeight: FontWeight.w800, color: Colors.amberAccent)),
                              const SizedBox(height: 8),
                              ..._setupInstructions!.map((s) => Text('• $s', style: const TextStyle(fontSize: 12))),
                            ],
                          ),
                        ),
                      ),
                    ],
                    if (_aiOutput != null) ...[
                      const SizedBox(height: 16),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: SelectableText(_aiOutput!),
                        ),
                      ),
                    ],
                  ],
                )
              : ListView(
                  padding: const EdgeInsets.all(16),
                  children: [
                    const Text('Custom Video Ad & Creative Order',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 12),
                    DropdownButtonFormField<String>(
                      value: _videoType,
                      decoration: const InputDecoration(labelText: 'Video / Service Type'),
                      items: _videoTypes.map((t) => DropdownMenuItem(value: t, child: Text(t))).toList(),
                      onChanged: (v) => setState(() => _videoType = v ?? _videoType),
                    ),
                    const SizedBox(height: 12),
                    TextField(controller: _customerCtrl, decoration: const InputDecoration(labelText: 'Customer Name')),
                    const SizedBox(height: 12),
                    TextField(controller: _bizCtrl, decoration: const InputDecoration(labelText: 'Business Name')),
                    const SizedBox(height: 12),
                    TextField(controller: _emailCtrl, decoration: const InputDecoration(labelText: 'Contact Email')),
                    const SizedBox(height: 12),
                    TextField(controller: _phoneCtrl, decoration: const InputDecoration(labelText: 'Phone / WhatsApp')),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _descCtrl,
                      maxLines: 3,
                      decoration: const InputDecoration(labelText: 'Product or Service Description'),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: _duration,
                            decoration: const InputDecoration(labelText: 'Duration'),
                            items: const ['15 seconds', '30 seconds', '60 seconds']
                                .map((d) => DropdownMenuItem(value: d, child: Text(d)))
                                .toList(),
                            onChanged: (v) => setState(() => _duration = v ?? _duration),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: DropdownButtonFormField<String>(
                            value: _language,
                            decoration: const InputDecoration(labelText: 'Language'),
                            items: const ['English', 'Sinhala', 'Tamil']
                                .map((l) => DropdownMenuItem(value: l, child: Text(l)))
                                .toList(),
                            onChanged: (v) => setState(() => _language = v ?? _language),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () => _pickAndUpload('logo'),
                            icon: const Icon(Icons.upload),
                            label: Text(_logoUrl != null ? 'Logo Added' : 'Upload Logo'),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton.icon(
                            onPressed: () => _pickAndUpload('reference'),
                            icon: const Icon(Icons.photo_library_outlined),
                            label: Text(_refUrls.isNotEmpty ? '${_refUrls.length} Refs' : 'Add Reference'),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _notesCtrl,
                      maxLines: 2,
                      decoration: const InputDecoration(labelText: 'Additional Instructions'),
                    ),
                    const SizedBox(height: 16),
                    FilledButton(
                      onPressed: _submittingOrder ? null : _submitOrder,
                      style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(52)),
                      child: Text(_submittingOrder ? 'Submitting...' : 'Submit Custom Order'),
                    ),
                  ],
                ),
        ),
      ],
    );
  }
}
