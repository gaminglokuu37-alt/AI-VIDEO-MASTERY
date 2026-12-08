import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../core/services/api_client.dart';

class ProjectsTab extends StatefulWidget {
  final AvmApiClient api;
  final Map<String, dynamic>? user;
  final VoidCallback onRequireAuth;

  const ProjectsTab({
    super.key,
    required this.api,
    required this.user,
    required this.onRequireAuth,
  });

  @override
  State<ProjectsTab> createState() => _ProjectsTabState();
}

class _ProjectsTabState extends State<ProjectsTab> {
  List<dynamic> _orders = [];
  List<dynamic> _projects = [];
  bool _loading = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    if (widget.user == null) return;
    setState(() => _loading = true);
    try {
      final [ordRes, prjRes] = await Future.wait([
        widget.api.fetchOrders(),
        widget.api.fetchProjects(),
      ]);
      if (mounted) {
        setState(() {
          _orders = (ordRes['orders'] as List<dynamic>?) ?? [];
          _projects = (prjRes['projects'] as List<dynamic>?) ?? [];
        });
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (widget.user == null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.folder_copy_outlined, size: 48),
              const SizedBox(height: 12),
              const Text('Sign in to view your Orders & Projects',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
              const SizedBox(height: 14),
              FilledButton(onPressed: widget.onRequireAuth, child: const Text('Sign In')),
            ],
          ),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: _load,
      child: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const Text('My Orders', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                const SizedBox(height: 10),
                if (_orders.isEmpty)
                  const Card(
                    child: Padding(
                      padding: EdgeInsets.all(16),
                      child: Text('No orders yet. Tap Create to submit your first video ad brief.'),
                    ),
                  ),
                ..._orders.map((o) => Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      child: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(o['orderNumber']?.toString() ?? '',
                                    style: const TextStyle(fontWeight: FontWeight.w800, color: Color(0xFFA78BFA))),
                                Chip(label: Text(o['status']?.toString() ?? 'Pending')),
                              ],
                            ),
                            Text(o['serviceTitle']?.toString() ?? o['videoType']?.toString() ?? '',
                                style: const TextStyle(fontWeight: FontWeight.w700)),
                            const SizedBox(height: 4),
                            Text(o['productDescription']?.toString() ?? '',
                                style: const TextStyle(fontSize: 12, color: Colors.grey)),
                          ],
                        ),
                      ),
                    )),
                const SizedBox(height: 20),
                const Text('Projects & Deliverables', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                const SizedBox(height: 10),
                ..._projects.map((p) {
                  final progress = ((p['progressPercent'] as num?) ?? 0).toDouble() / 100.0;
                  final deliverables = (p['deliverableUrls'] as List<dynamic>?) ?? [];
                  return Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(p['title']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w800)),
                          const SizedBox(height: 4),
                          Text('${p['status']} • ${p['progressPercent']}%',
                              style: const TextStyle(fontSize: 12, color: Colors.blueAccent)),
                          const SizedBox(height: 8),
                          LinearProgressIndicator(value: progress),
                          if (deliverables.isNotEmpty) ...[
                            const SizedBox(height: 10),
                            Wrap(
                              spacing: 8,
                              children: deliverables.map((d) {
                                return ActionChip(
                                  avatar: const Icon(Icons.download, size: 16),
                                  label: Text(d['name']?.toString() ?? 'Download'),
                                  onPressed: () {
                                    final rawUrl = d['url']?.toString() ?? '';
                                    final fullUrl = rawUrl.startsWith('http')
                                        ? rawUrl
                                        : '${widget.api.baseUrl}$rawUrl';
                                    launchUrl(Uri.parse(fullUrl), mode: LaunchMode.externalApplication);
                                  },
                                );
                              }).toList(),
                            ),
                          ],
                        ],
                      ),
                    ),
                  );
                }),
              ],
            ),
    );
  }
}
