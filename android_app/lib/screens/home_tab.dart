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
  List<dynamic> _services = [];
  List<dynamic> _tutorials = [];
  List<dynamic> _projects = [];
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final catalog = await widget.api.fetchPublicCatalog();
      final promptsRes = await widget.api.fetchPrompts();
      List<dynamic> projects = [];
      if (widget.api.authToken != null) {
        final prjRes = await widget.api.fetchProjects();
        projects = (prjRes['projects'] as List<dynamic>?) ?? [];
      }
      if (mounted) {
        setState(() {
          _services = (catalog['services'] as List<dynamic>?) ?? [];
          _tutorials = (catalog['tutorials'] as List<dynamic>?) ?? [];
          _prompts = (promptsRes['prompts'] as List<dynamic>?) ?? [];
          _projects = projects;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _error = e.toString());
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
        padding: const EdgeInsets.all(16),
        children: [
          // Personalized Welcome Header
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(24),
              gradient: const LinearGradient(
                colors: [Color(0xFF3B1D8E), Color(0xFF1D4ED8)],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text(
                  'FREE LAUNCH EDITION • ALL TOOLS UNLOCKED',
                  style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.white70),
                ),
                const SizedBox(height: 6),
                Text(
                  'Welcome back, $name',
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: Colors.white),
                ),
                const SizedBox(height: 4),
                const Text(
                  'Create Better. Create Smarter.',
                  style: TextStyle(fontSize: 13, color: Colors.white70),
                ),
                const SizedBox(height: 14),
                if (widget.user == null)
                  FilledButton.tonal(
                    onPressed: widget.onRequireAuth,
                    child: const Text('Sign In / Create Free Account'),
                  ),
              ],
            ),
          ),

          const SizedBox(height: 20),
          // Quick Actions
          const Text('Quick Actions', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: _QuickCard(
                  icon: Icons.auto_awesome,
                  title: '11 AI Tools',
                  subtitle: 'Scripts & Prompts',
                  onTap: () => widget.onNavigateTab(2),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _QuickCard(
                  icon: Icons.movie_creation_outlined,
                  title: 'Order Video Ad',
                  subtitle: 'Custom Commercials',
                  onTap: () => widget.onNavigateTab(2),
                ),
              ),
            ],
          ),

          if (_error != null) ...[
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Text('Backend offline or unreachable (${widget.api.baseUrl}): $_error',
                    style: const TextStyle(fontSize: 12, color: Colors.amberAccent)),
              ),
            ),
          ],

          if (_loading)
            const Padding(
              padding: EdgeInsets.all(24),
              child: Center(child: CircularProgressIndicator()),
            )
          else ...[
            // Featured Tools
            const SizedBox(height: 22),
            _SectionHeader(title: 'Featured Tools', actionLabel: 'Open Studio', onTap: () => widget.onNavigateTab(2)),
            const SizedBox(height: 8),
            SizedBox(
              height: 108,
              child: ListView(
                scrollDirection: Axis.horizontal,
                children: const [
                  _MiniBadgeCard(title: 'AI Video Script', tag: 'Hook + Scenes'),
                  _MiniBadgeCard(title: 'Ad Script Studio', tag: 'Commercials'),
                  _MiniBadgeCard(title: 'Veo Prompt Builder', tag: 'Camera Motion'),
                  _MiniBadgeCard(title: 'Content Calendar', tag: '30-Day Plan'),
                ],
              ),
            ),

            // Popular Prompts
            const SizedBox(height: 20),
            _SectionHeader(title: 'Popular Prompts', actionLabel: 'See All', onTap: () => widget.onNavigateTab(1)),
            const SizedBox(height: 8),
            ..._prompts.take(3).map((p) => Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    title: Text(p['title']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Text(p['categoryName']?.toString() ?? ''),
                    trailing: const Icon(Icons.arrow_forward_ios, size: 14),
                    onTap: () => widget.onNavigateTab(1),
                  ),
                )),

            // Video Creation Services
            const SizedBox(height: 16),
            _SectionHeader(title: 'Video Creation Services', actionLabel: 'Explore', onTap: () => widget.onNavigateTab(1)),
            const SizedBox(height: 8),
            ..._services.take(3).map((s) => Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    leading: const Icon(Icons.videocam_outlined),
                    title: Text(s['title']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Text(s['tagline']?.toString() ?? ''),
                    onTap: () => widget.onNavigateTab(2),
                  ),
                )),

            // Recent Projects
            if (_projects.isNotEmpty) ...[
              const SizedBox(height: 16),
              _SectionHeader(title: 'Recent Projects', actionLabel: 'View All', onTap: () => widget.onNavigateTab(3)),
              const SizedBox(height: 8),
              ..._projects.take(2).map((prj) => Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: ListTile(
                      title: Text(prj['title']?.toString() ?? ''),
                      subtitle: Text('${prj['status']} • ${prj['progressPercent']}%'),
                      onTap: () => widget.onNavigateTab(3),
                    ),
                  )),
            ],

            // New Features & Tutorials
            const SizedBox(height: 16),
            const Text('Tutorials & New Features', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            ..._tutorials.take(3).map((t) => Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: ListTile(
                    leading: const Icon(Icons.school_outlined),
                    title: Text(t['title']?.toString() ?? ''),
                    subtitle: Text('${t['category']} • ${t['duration']}'),
                  ),
                )),
          ],
        ],
      ),
    );
  }
}

class _QuickCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _QuickCard({required this.icon, required this.title, required this.subtitle, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Icon(icon, size: 26),
              const SizedBox(height: 10),
              Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
              Text(subtitle, style: const TextStyle(fontSize: 12, color: Colors.grey)),
            ],
          ),
        ),
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final String actionLabel;
  final VoidCallback onTap;

  const _SectionHeader({required this.title, required this.actionLabel, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
        TextButton(onPressed: onTap, child: Text(actionLabel)),
      ],
    );
  }
}

class _MiniBadgeCard extends StatelessWidget {
  final String title;
  final String tag;

  const _MiniBadgeCard({required this.title, required this.tag});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 155,
      margin: const EdgeInsets.only(right: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Theme.of(context).cardTheme.color,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: const Color(0xFF8B5CF6).withValues(alpha: 0.25)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
          const SizedBox(height: 4),
          Text(tag, style: const TextStyle(fontSize: 12, color: Colors.grey)),
        ],
      ),
    );
  }
}
