import 'package:flutter/material.dart';
import '../core/config/app_config.dart';
import '../core/services/api_client.dart';

class ProfileTab extends StatefulWidget {
  final AvmApiClient api;
  final Map<String, dynamic>? user;
  final ThemeMode themeMode;
  final VoidCallback onToggleTheme;
  final VoidCallback onRequireAuth;
  final Future<void> Function() onSignedOut;

  const ProfileTab({
    super.key,
    required this.api,
    required this.user,
    required this.themeMode,
    required this.onToggleTheme,
    required this.onRequireAuth,
    required this.onSignedOut,
  });

  @override
  State<ProfileTab> createState() => _ProfileTabState();
}

class _ProfileTabState extends State<ProfileTab> {
  String _updateStatus = 'Tap to check latest app version';

  Future<void> _checkUpdate() async {
    try {
      final res = await widget.api.checkAppVersion();
      final latest = res['latest'] as Map<String, dynamic>?;
      final updateAvailable = res['updateAvailable'] == true;
      setState(() {
        _updateStatus = updateAvailable
            ? 'Update available: v${latest?['versionName']} (Build ${latest?['versionCode']})'
            : 'Up to date (v${AppConfig.appVersionName})';
      });
    } catch (e) {
      setState(() => _updateStatus = 'Update check failed: $e');
    }
  }

  Future<void> _openSupportDialog() async {
    final subj = TextEditingController();
    final msg = TextEditingController();
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Contact Studio Support'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: subj, decoration: const InputDecoration(labelText: 'Subject')),
            const SizedBox(height: 10),
            TextField(controller: msg, maxLines: 3, decoration: const InputDecoration(labelText: 'Message')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')),
          FilledButton(
            onPressed: () async {
              await widget.api.createSupportTicket({
                'name': widget.user?['fullName'] ?? 'Android User',
                'email': widget.user?['email'] ?? 'user@aivideomastery.com',
                'subject': subj.text.trim(),
                'message': msg.text.trim(),
              });
              if (ctx.mounted) Navigator.pop(ctx);
              if (mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Support request sent!')),
                );
              }
            },
            child: const Text('Send'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: widget.user == null
                ? Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Guest Mode', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                      const SizedBox(height: 6),
                      const Text('Sign in to sync orders, favorites, and AI creations.'),
                      const SizedBox(height: 12),
                      FilledButton(onPressed: widget.onRequireAuth, child: const Text('Sign In / Register')),
                    ],
                  )
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(widget.user!['fullName']?.toString() ?? '',
                          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800)),
                      Text(widget.user!['email']?.toString() ?? '', style: const TextStyle(color: Colors.grey)),
                      const SizedBox(height: 8),
                      Chip(label: Text('Role: ${widget.user!['role']}')),
                    ],
                  ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              SwitchListTile(
                title: const Text('Dark Theme'),
                subtitle: const Text('Switch between Dark Navy and Light Mode'),
                value: widget.themeMode == ThemeMode.dark,
                onChanged: (_) => widget.onToggleTheme(),
              ),
              ListTile(
                leading: const Icon(Icons.system_update),
                title: const Text('Check for App Updates'),
                subtitle: Text(_updateStatus),
                onTap: _checkUpdate,
              ),
              ListTile(
                leading: const Icon(Icons.support_agent),
                title: const Text('Customer Support'),
                subtitle: const Text('Submit a support ticket directly to the studio'),
                onTap: _openSupportDialog,
              ),
              ListTile(
                leading: const Icon(Icons.info_outline),
                title: const Text(AppConfig.brandName),
                subtitle: const Text('${AppConfig.tagline} • v${AppConfig.appVersionName}'),
              ),
            ],
          ),
        ),
        if (widget.user != null) ...[
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: widget.onSignedOut,
            icon: const Icon(Icons.logout),
            label: const Text('Sign Out'),
          ),
        ],
      ],
    );
  }
}
