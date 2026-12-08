import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:url_launcher/url_launcher.dart';
import '../core/services/api_client.dart';
import '../core/theme/world_palettes.dart';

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
  List<dynamic> _orders = [];
  List<dynamic> _projects = [];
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
      List<dynamic> orders = [];
      List<dynamic> projects = [];
      if (widget.api.authToken != null) {
        final [ordRes, prjRes] = await Future.wait([
          widget.api.fetchOrders(),
          widget.api.fetchProjects(),
        ]);
        orders = (ordRes['orders'] as List<dynamic>?) ?? [];
        projects = (prjRes['projects'] as List<dynamic>?) ?? [];
      }
      if (mounted) {
        setState(() {
          _prompts = (prmRes['prompts'] as List<dynamic>?) ?? [];
          _categories = (prmRes['categories'] as List<dynamic>?) ?? [];
          _services = (srvRes['services'] as List<dynamic>?) ?? [];
          _orders = orders;
          _projects = projects;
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
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Prompt copied!')));
      }
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(e.toString())));
    }
  }

  @override
  Widget build(BuildContext context) {
    final activeWorld = WorldPalettes.forKey(_selectedCat == 'all' ? 'video-script' : _selectedCat);

    return AnimatedContainer(
      duration: const Duration(milliseconds: 500),
      decoration: BoxDecoration(
        gradient: RadialGradient(
          center: const Alignment(-0.5, -0.7),
          radius: 1.0,
          colors: [activeWorld.glow, Colors.transparent],
        ),
      ),
      child: Column(
        children: [
          SizedBox(
            height: 54,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
              children: [
                ChoiceChip(
                  label: const Text('Prompt Worlds'),
                  selected: _section == 'prompts',
                  onSelected: (_) => setState(() => _section = 'prompts'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  label: const Text('Services'),
                  selected: _section == 'services',
                  onSelected: (_) => setState(() => _section = 'services'),
                ),
                const SizedBox(width: 8),
                ChoiceChip(
                  label: Text('Projects (${_projects.length})'),
                  selected: _section == 'projects',
                  onSelected: (_) => setState(() => _section = 'projects'),
                ),
              ],
            ),
          ),

          if (_section == 'prompts') ...[
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 6),
              child: TextField(
                controller: _searchCtrl,
                decoration: InputDecoration(
                  hintText: 'Search prompt worlds...',
                  prefixIcon: const Icon(Icons.search_rounded, size: 18),
                  suffixIcon: IconButton(icon: const Icon(Icons.arrow_forward_rounded, size: 18), onPressed: _load),
                ),
                onSubmitted: (_) => _load(),
              ),
            ),
            SizedBox(
              height: 44,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 20),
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
                          label: Text(c['name'].toString().replaceAll(' Prompts', '')),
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
                ? ListView(
                    padding: const EdgeInsets.all(20),
                    children: List.generate(
                      4,
                      (_) => Container(
                        height: 110,
                        margin: const EdgeInsets.only(bottom: 12),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.03),
                          borderRadius: BorderRadius.circular(22),
                        ),
                      ),
                    ),
                  )
                : _section == 'prompts'
                    ? ListView.builder(
                        padding: const EdgeInsets.fromLTRB(20, 12, 20, 100),
                        itemCount: _prompts.length,
                        itemBuilder: (ctx, i) {
                          final p = _prompts[i] as Map<String, dynamic>;
                          final itemWorld = WorldPalettes.forKey(p['categoryId']?.toString() ?? 'video-script');
                          return Container(
                            margin: const EdgeInsets.only(bottom: 14),
                            padding: const EdgeInsets.all(18),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(22),
                              border: Border.all(color: Colors.white.withValues(alpha: 0.07)),
                              gradient: RadialGradient(
                                center: const Alignment(0.85, -0.7),
                                radius: 1.1,
                                colors: [itemWorld.glow, Colors.white.withValues(alpha: 0.03)],
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      width: 7,
                                      height: 7,
                                      decoration: BoxDecoration(color: itemWorld.accent, shape: BoxShape.circle),
                                    ),
                                    const SizedBox(width: 6),
                                    Text(p['categoryName']?.toString() ?? '',
                                        style: const TextStyle(fontSize: 11, color: Color(0xFFA1A1AA))),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(p['title']?.toString() ?? '',
                                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                                const SizedBox(height: 8),
                                Text(
                                  (p['fullPrompt']?.toString().isNotEmpty == true)
                                      ? p['fullPrompt'].toString()
                                      : p['promptPreview'].toString(),
                                  style: const TextStyle(fontSize: 12, color: Color(0xFFA1A1AA), height: 1.45),
                                ),
                                const SizedBox(height: 14),
                                FilledButton.tonalIcon(
                                  onPressed: () => _copyPrompt(p),
                                  icon: const Icon(Icons.copy_rounded, size: 15),
                                  label: const Text('Copy Full Prompt'),
                                ),
                              ],
                            ),
                          );
                        },
                      )
                    : _section == 'services'
                        ? ListView.builder(
                            padding: const EdgeInsets.fromLTRB(20, 12, 20, 100),
                            itemCount: _services.length,
                            itemBuilder: (ctx, i) {
                              final s = _services[i] as Map<String, dynamic>;
                              return Card(
                                margin: const EdgeInsets.only(bottom: 12),
                                child: ListTile(
                                  contentPadding: const EdgeInsets.all(16),
                                  title: Text(s['title']?.toString() ?? '',
                                      style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
                                  subtitle: Padding(
                                    padding: const EdgeInsets.only(top: 4),
                                    child: Text(s['tagline']?.toString() ?? '',
                                        style: const TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                                  ),
                                  trailing: IconButton(
                                    onPressed: widget.onOpenCreateService,
                                    icon: const Icon(Icons.arrow_forward_rounded),
                                  ),
                                ),
                              );
                            },
                          )
                        : ListView(
                            padding: const EdgeInsets.fromLTRB(20, 12, 20, 100),
                            children: [
                              ..._orders.map((o) => Card(
                                    margin: const EdgeInsets.only(bottom: 10),
                                    child: ListTile(
                                      title: Text('${o['orderNumber']} • ${o['serviceTitle'] ?? o['videoType']}'),
                                      subtitle: Text('Status: ${o['status']}'),
                                    ),
                                  )),
                              ..._projects.map((p) {
                                final deliverables = (p['deliverableUrls'] as List<dynamic>?) ?? [];
                                return Card(
                                  margin: const EdgeInsets.only(bottom: 10),
                                  child: Padding(
                                    padding: const EdgeInsets.all(16),
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(p['title']?.toString() ?? '',
                                            style: const TextStyle(fontWeight: FontWeight.w600)),
                                        const SizedBox(height: 6),
                                        LinearProgressIndicator(
                                          value: ((p['progressPercent'] as num?) ?? 0).toDouble() / 100.0,
                                        ),
                                        if (deliverables.isNotEmpty) ...[
                                          const SizedBox(height: 10),
                                          Wrap(
                                            spacing: 8,
                                            children: deliverables
                                                .map((d) => ActionChip(
                                                      label: Text(d['name']?.toString() ?? 'Download'),
                                                      onPressed: () {
                                                        final rawUrl = d['url']?.toString() ?? '';
                                                        final fullUrl = rawUrl.startsWith('http')
                                                            ? rawUrl
                                                            : '${widget.api.baseUrl}$rawUrl';
                                                        launchUrl(Uri.parse(fullUrl),
                                                            mode: LaunchMode.externalApplication);
                                                      },
                                                    ))
                                                .toList(),
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                );
                              }),
                            ],
                          ),
          ),
        ],
      ),
    );
  }
}
