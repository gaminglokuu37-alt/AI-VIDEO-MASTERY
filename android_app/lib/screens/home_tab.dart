import 'package:flutter/material.dart';
import '../core/services/api_client.dart';

class HomeTab extends StatefulWidget {
  final AvmApiClient api;
  final Map<String, dynamic>? user;
  final void Function(int tabIndex) onNavigateTab;
  final VoidCallback onRequireAuth;

  const HomeTab({
    super.key,
    required this.api,
    required this.user,
    required this.onNavigateTab,
    required this.onRequireAuth,
  });

  @override
  State<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends State<HomeTab> {
  bool _loading = true;
  List<dynamic> _prompts = [];
  List<dynamic> _projects = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final promptsRes = await widget.api.fetchPrompts();
      List<dynamic> projects = [];
      if (widget.api.authToken != null) {
        final prjRes = await widget.api.fetchProjects();
        projects = (prjRes['projects'] as List<dynamic>?) ?? [];
      }
      if (mounted) {
        setState(() {
          _prompts = (promptsRes['prompts'] as List<dynamic>?) ?? [];
          _projects = projects;
        });
      }
    } catch (_) {
      // Offline graceful state
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final name = (widget.user?['fullName'] as String?) ?? 'Creator';
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 100),
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Hello, $name',
                    style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, letterSpacing: -0.5),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'Create Better. Create Smarter.',
                    style: TextStyle(fontSize: 13, color: Color(0xFF71717A)),
                  ),
                ],
              ),
              if (widget.user == null)
                TextButton(
                  onPressed: widget.onRequireAuth,
                  child: const Text('Sign In'),
                ),
            ],
          ),

          const SizedBox(height: 22),

          // Minimal Studio Entry Card
          InkWell(
            onTap: () => widget.onNavigateTab(1),
            borderRadius: BorderRadius.circular(18),
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: const Color(0xFF27272A),
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: const Icon(Icons.auto_awesome_rounded, size: 22),
                    ),
                    const SizedBox(width: 14),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Open AI Studio', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
                          SizedBox(height: 3),
                          Text('11 creator tools & custom video ads',
                              style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                        ],
                      ),
                    ),
                    const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: Color(0xFF71717A)),
                  ],
                ),
              ),
            ),
          ),

          const SizedBox(height: 24),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const Text('Featured Prompts', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
              TextButton(onPressed: () => widget.onNavigateTab(2), child: const Text('Library')),
            ],
          ),
          const SizedBox(height: 8),

          if (_loading)
            Column(
              children: List.generate(
                3,
                (_) => Container(
                  height: 76,
                  margin: const EdgeInsets.only(bottom: 10),
                  decoration: BoxDecoration(
                    color: const Color(0xFF121216),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(color: const Color(0xFF27272A)),
                  ),
                ),
              ),
            )
          else
            ..._prompts.take(4).map((p) => Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                    title: Text(p['title']?.toString() ?? '',
                        style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                    subtitle: Text(p['categoryName']?.toString() ?? '',
                        style: const TextStyle(fontSize: 12, color: Color(0xFF71717A))),
                    trailing: const Icon(Icons.chevron_right_rounded, color: Color(0xFF71717A)),
                    onTap: () => widget.onNavigateTab(2),
                  ),
                )),

          if (_projects.isNotEmpty) ...[
            const SizedBox(height: 20),
            const Text('Active Projects', style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
            const SizedBox(height: 10),
            ..._projects.take(2).map((prj) => Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                    title: Text(prj['title']?.toString() ?? '',
                        style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                    subtitle: Text('${prj['status']} • ${prj['progressPercent']}%',
                        style: const TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                    onTap: () => widget.onNavigateTab(2),
                  ),
                )),
          ],
        ],
      ),
    );
  }
}
