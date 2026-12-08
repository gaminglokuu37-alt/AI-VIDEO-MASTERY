import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../core/services/api_client.dart';

class ExploreTab extends StatefulWidget {
  final AvmApiClient api;
  final Map<String, dynamic>? user;
  final VoidCallback onOpenCreateService;
  final VoidCallback onRequireAuth;

  const ExploreTab({
    super.key,
    required this.api,
    required this.user,
    required this.onOpenCreateService,
    required this.onRequireAuth,
  });

  @override
  State<ExploreTab> createState() => _ExploreTabState();
}

class _ExploreTabState extends State<ExploreTab> {
  String _section = 'prompts';
  String _selectedCat = 'all';
  final _searchCtrl = TextEditingController();
  List<dynamic> _categories = [];
  List<dynamic> _prompts = [];
  List<dynamic> _services = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final [prmRes, srvRes] = await Future.wait([
        widget.api.fetchPrompts(category: _selectedCat, search: _searchCtrl.text.trim()),
        widget.api.fetchServices(),
      ]);
      if (mounted) {
        setState(() {
          _prompts = (prmRes['prompts'] as List<dynamic>?) ?? [];
          _categories = (prmRes['categories'] as List<dynamic>?) ?? [];
          _services = (srvRes['services'] as List<dynamic>?) ?? [];
        });
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _copyPrompt(Map<String, dynamic> prompt) async {
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    try {
      final res = await widget.api.copyPrompt(prompt['id'].toString());
      final full = res['fullPrompt']?.toString() ?? prompt['fullPrompt']?.toString() ?? '';
      await Clipboard.setData(ClipboardData(text: full));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Full Master Prompt copied to clipboard!')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
      }
    }
  }

  Future<void> _toggleFav(String id) async {
    if (widget.user == null) {
      widget.onRequireAuth();
      return;
    }
    try {
      final res = await widget.api.toggleFavorite('prompt', id);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(res['favorited'] == true ? 'Saved to Favorites' : 'Removed from Favorites')),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: SegmentedButton<String>(
                  segments: const [
                    ButtonSegment(value: 'prompts', label: Text('Prompt Store')),
                    ButtonSegment(value: 'services', label: Text('Services (11)')),
                  ],
                  selected: {_section},
                  onSelectionChanged: (s) => setState(() => _section = s.first),
                ),
              ),
            ],
          ),
        ),
        if (_section == 'prompts') ...[
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            child: TextField(
              controller: _searchCtrl,
              decoration: InputDecoration(
                hintText: 'Search 11 prompt categories...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: IconButton(icon: const Icon(Icons.arrow_forward), onPressed: _load),
              ),
              onSubmitted: (_) => _load(),
            ),
          ),
          SizedBox(
            height: 44,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: [
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: const Text('All'),
                    selected: _selectedCat == 'all',
                    onSelected: (_) {
                      setState(() => _selectedCat = 'all');
                      _load();
                    },
                  ),
                ),
                ..._categories.map((c) => Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: ChoiceChip(
                        label: Text(c['name'].toString()),
                        selected: _selectedCat == c['id'].toString(),
                        onSelected: (_) {
                          setState(() => _selectedCat = c['id'].toString());
                          _load();
                        },
                      ),
                    )),
              ],
            ),
          ),
        ],
        Expanded(
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _section == 'prompts'
                  ? ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _prompts.length,
                      itemBuilder: (ctx, i) {
                        final p = _prompts[i] as Map<String, dynamic>;
                        return Card(
                          margin: const EdgeInsets.only(bottom: 12),
                          child: Padding(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  p['categoryName']?.toString() ?? '',
                                  style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFFA78BFA)),
                                ),
                                const SizedBox(height: 4),
                                Text(p['title']?.toString() ?? '', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
                                const SizedBox(height: 6),
                                Text(p['description']?.toString() ?? '', style: const TextStyle(fontSize: 12, color: Colors.grey)),
                                const SizedBox(height: 10),
                                Container(
                                  padding: const EdgeInsets.all(12),
                                  decoration: BoxDecoration(
                                    color: Colors.black26,
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: Text(
                                    (p['fullPrompt']?.toString().isNotEmpty == true)
                                        ? p['fullPrompt'].toString()
                                        : p['promptPreview'].toString(),
                                    style: const TextStyle(fontSize: 12),
                                  ),
                                ),
                                if ((p['instructions']?.toString() ?? '').isNotEmpty) ...[
                                  const SizedBox(height: 8),
                                  Text('Instructions: ${p['instructions']}', style: const TextStyle(fontSize: 11, color: Colors.grey)),
                                ],
                                const SizedBox(height: 12),
                                Row(
                                  children: [
                                    Expanded(
                                      child: FilledButton.icon(
                                        onPressed: () => _copyPrompt(p),
                                        icon: const Icon(Icons.copy, size: 16),
                                        label: const Text('Copy Full Prompt'),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    IconButton.outlined(
                                      onPressed: () => _toggleFav(p['id'].toString()),
                                      icon: const Icon(Icons.favorite_border),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        );
                      },
                    )
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _services.length,
                      itemBuilder: (ctx, i) {
                        final s = _services[i] as Map<String, dynamic>;
                        return Card(
                          margin: const EdgeInsets.only(bottom: 12),
                          child: ListTile(
                            contentPadding: const EdgeInsets.all(16),
                            title: Text(s['title']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w800)),
                            subtitle: Padding(
                              padding: const EdgeInsets.only(top: 6),
                              child: Text(s['description']?.toString() ?? '', maxLines: 3, overflow: TextOverflow.ellipsis),
                            ),
                            trailing: FilledButton.tonal(
                              onPressed: widget.onOpenCreateService,
                              child: const Text('Order'),
                            ),
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }
}
