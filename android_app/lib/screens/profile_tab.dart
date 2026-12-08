import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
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
  String _updateStatus = 'Version ${AppConfig.appVersionName}';

  Future<void> _checkUpdate() async {
    try {
      final res = await widget.api.checkAppVersion();
      final latest = res['latest'] as Map<String, dynamic>?;
      final updateAvailable = res['updateAvailable'] == true;
      setState(() {
        _updateStatus = updateAvailable
            ? 'Update available: v${latest?['versionName']}'
            : 'Up to date (v${AppConfig.appVersionName})';
      });
    } catch (e) {
      setState(() => _updateStatus = 'Offline: $e');
    }
  }

  Future<void> _openServerUrlDialog() async {
    final ctrl = TextEditingController(text: widget.api.baseUrl);
    String? errorText;
    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setDialogState) => AlertDialog(
          title: const Text('Backend Server URL'),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextField(
                controller: ctrl,
                keyboardType: TextInputType.url,
                decoration: InputDecoration(
                  labelText: 'API Base URL',
                  hintText: AppConfig.defaultBaseUrl,
                  errorText: errorText,
                ),
              ),
            ],
          ),
          actions: [
            TextButton(
              onPressed: () async {
                await widget.api.setBaseUrl(AppConfig.defaultBaseUrl);
                if (ctx.mounted) Navigator.pop(ctx);
                if (mounted) setState(() {});
              },
              child: const Text('Restore Default'),
            ),
            FilledButton(
              onPressed: () async {
                final raw = ctrl.text.trim();
                final uri = Uri.tryParse(raw);
                if (uri == null ||
                    !(uri.isScheme('http') || uri.isScheme('https')) ||
                    uri.host.isEmpty) {
                  setDialogState(() => errorText = 'Enter a valid http:// or https:// URL');
                  return;
                }
                await widget.api.setBaseUrl(raw);
                if (ctx.mounted) Navigator.pop(ctx);
                if (mounted) {
                  setState(() {});
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Server URL saved')),
                  );
                }
              },
              child: const Text('Save'),
            ),
          ],
        ),
      ),
    );
  }

  Future<void> _openSupportDialog() async {
    final subj = TextEditingController();
    final msg = TextEditingController();
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Support — Senura Milshan'),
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
                'name': widget.user?['fullName'] ?? 'Senura Milshan',
                'email': widget.user?['email'] ?? 'senuradigital@gmail.com',
                'subject': subj.text.trim(),
                'message': msg.text.trim(),
              });
              if (ctx.mounted) Navigator.pop(ctx);
              if (mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Support ticket sent')),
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
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 100),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: widget.user == null
                ? Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Guest Account', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                      const SizedBox(height: 6),
                      const Text('Sign in to sync projects, prompts, and AI creations.',
                          style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                      const SizedBox(height: 14),
                      FilledButton(onPressed: widget.onRequireAuth, child: const Text('Sign In')),
                    ],
                  )
                : Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(widget.user!['fullName']?.toString() ?? '',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
                      const SizedBox(height: 4),
                      Text(widget.user!['email']?.toString() ?? '',
                          style: const TextStyle(fontSize: 12, color: Color(0xFF71717A))),
                    ],
                  ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              SwitchListTile(
                title: const Text('Dark Theme', style: TextStyle(fontSize: 14)),
                value: widget.themeMode == ThemeMode.dark,
                onChanged: (_) => widget.onToggleTheme(),
              ),
              ListTile(
                leading: const Icon(Icons.system_update_outlined, size: 20),
                title: const Text('App Version', style: TextStyle(fontSize: 14)),
                subtitle: Text(_updateStatus, style: const TextStyle(fontSize: 12, color: Color(0xFF71717A))),
                onTap: _checkUpdate,
              ),
              ListTile(
                leading: const Icon(Icons.dns_outlined, size: 20),
                title: const Text('Server URL', style: TextStyle(fontSize: 14)),
                subtitle: Text(widget.api.baseUrl, style: const TextStyle(fontSize: 12, color: Color(0xFF71717A))),
                onTap: _openServerUrlDialog,
              ),
              ListTile(
                leading: const Icon(Icons.support_agent_outlined, size: 20),
                title: const Text('Support Ticket', style: TextStyle(fontSize: 14)),
                subtitle: const Text('Send a ticket to the studio', style: TextStyle(fontSize: 12, color: Color(0xFF71717A))),
                onTap: _openSupportDialog,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: [
              const ListTile(
                leading: Icon(Icons.person_pin_outlined, size: 20),
                title: Text('Founder & Creator', style: TextStyle(fontSize: 14)),
                subtitle: Text('Senura Milshan', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
              ),
              ListTile(
                leading: const Icon(Icons.chat_outlined, size: 20),
                title: const Text('Business WhatsApp', style: TextStyle(fontSize: 14)),
                subtitle: const Text('0712480526', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                onTap: () => launchUrl(Uri.parse('https://wa.me/94712480526'), mode: LaunchMode.externalApplication),
              ),
              ListTile(
                leading: const Icon(Icons.chat_bubble_outline, size: 20),
                title: const Text('Private WhatsApp', style: TextStyle(fontSize: 14)),
                subtitle: const Text('0789991752', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                onTap: () => launchUrl(Uri.parse('https://wa.me/94789991752'), mode: LaunchMode.externalApplication),
              ),
              ListTile(
                leading: const Icon(Icons.mail_outline, size: 20),
                title: const Text('Business Email', style: TextStyle(fontSize: 14)),
                subtitle: const Text('senuradigital@gmail.com', style: TextStyle(fontSize: 12, color: Color(0xFFA1A1AA))),
                onTap: () => launchUrl(Uri.parse('mailto:senuradigital@gmail.com')),
              ),
            ],
          ),
        ),
        if (widget.user != null) ...[
          const SizedBox(height: 16),
          OutlinedButton(
            onPressed: widget.onSignedOut,
            child: const Text('Sign Out'),
          ),
        ],
      ],
    );
  }
}
