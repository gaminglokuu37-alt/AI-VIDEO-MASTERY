import 'package:flutter/material.dart';
import 'core/config/app_config.dart';
import 'core/services/api_client.dart';
import 'core/theme/app_theme.dart';
import 'screens/auth_screen.dart';
import 'screens/create_tab.dart';
import 'screens/explore_tab.dart';
import 'screens/home_tab.dart';
import 'screens/profile_tab.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const AiVideoMasteryApp());
}

class AiVideoMasteryApp extends StatefulWidget {
  const AiVideoMasteryApp({super.key});

  @override
  State<AiVideoMasteryApp> createState() => _AiVideoMasteryAppState();
}

class _AiVideoMasteryAppState extends State<AiVideoMasteryApp> {
  final AvmApiClient _api = AvmApiClient();
  bool _ready = false;
  ThemeMode _themeMode = ThemeMode.dark;
  Map<String, dynamic>? _user;

  @override
  void initState() {
    super.initState();
    _bootstrap();
  }

  Future<void> _bootstrap() async {
    await _api.init();
    await _refreshUser();
    if (mounted) setState(() => _ready = true);
  }

  Future<void> _refreshUser() async {
    if (_api.authToken == null) {
      if (mounted) setState(() => _user = null);
      return;
    }
    try {
      final me = await _api.fetchMe();
      if (mounted) {
        setState(() {
          _user = me['user'] as Map<String, dynamic>?;
          _themeMode = _user?['themePreference'] == 'light'
              ? ThemeMode.light
              : ThemeMode.dark;
        });
      }
    } catch (_) {}
  }

  void _toggleTheme() {
    setState(() {
      _themeMode = _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    });
    if (_user != null) {
      _api.updateProfile({
        'themePreference': _themeMode == ThemeMode.dark ? 'dark' : 'light',
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: AppConfig.brandName,
      debugShowCheckedModeBanner: false,
      themeMode: _themeMode,
      theme: AvmTheme.lightTheme(),
      darkTheme: AvmTheme.darkTheme(),
      home: !_ready
          ? const Scaffold(
              body: Center(
                child: SizedBox(
                  width: 24,
                  height: 24,
                  child: CircularProgressIndicator(strokeWidth: 2),
                ),
              ),
            )
          : MainShell(
              api: _api,
              user: _user,
              themeMode: _themeMode,
              onToggleTheme: _toggleTheme,
              onAuthChanged: _refreshUser,
            ),
    );
  }
}

class MainShell extends StatefulWidget {
  final AvmApiClient api;
  final Map<String, dynamic>? user;
  final ThemeMode themeMode;
  final VoidCallback onToggleTheme;
  final Future<void> Function() onAuthChanged;

  const MainShell({
    super.key,
    required this.api,
    required this.user,
    required this.themeMode,
    required this.onToggleTheme,
    required this.onAuthChanged,
  });

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _tabIndex = 0;

  void _openAuth() {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => AuthScreen(
          api: widget.api,
          onAuthenticated: widget.onAuthChanged,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final pages = [
      HomeTab(
        api: widget.api,
        user: widget.user,
        onNavigateTab: (idx) => setState(() => _tabIndex = idx),
        onRequireAuth: _openAuth,
      ),
      CreateTab(
        api: widget.api,
        user: widget.user,
        onOrderCreated: () => setState(() => _tabIndex = 2),
        onRequireAuth: _openAuth,
      ),
      ExploreTab(
        api: widget.api,
        user: widget.user,
        onOpenCreateService: () => setState(() => _tabIndex = 1),
        onRequireAuth: _openAuth,
      ),
      ProfileTab(
        api: widget.api,
        user: widget.user,
        themeMode: widget.themeMode,
        onToggleTheme: widget.onToggleTheme,
        onRequireAuth: _openAuth,
        onSignedOut: () async {
          await widget.api.saveToken(null);
          await widget.onAuthChanged();
        },
      ),
    ];

    const navIcons = [
      (Icons.home_outlined, Icons.home_rounded, 'Home'),
      (Icons.auto_awesome_outlined, Icons.auto_awesome_rounded, 'Studio'),
      (Icons.grid_view_outlined, Icons.grid_view_rounded, 'Library'),
      (Icons.person_outline_rounded, Icons.person_rounded, 'Profile'),
    ];

    return Scaffold(
      extendBody: true,
      body: SafeArea(
        bottom: false,
        child: IndexedStack(index: _tabIndex, children: pages),
      ),
      // Floating minimal 4-icon bottom navigation bar (no bulky labels)
      bottomNavigationBar: Padding(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 18),
        child: Container(
          height: 62,
          decoration: BoxDecoration(
            color: isDark ? AvmTheme.cardDark.withValues(alpha: 0.94) : Colors.white.withValues(alpha: 0.95),
            borderRadius: BorderRadius.circular(24),
            border: Border.all(
              color: isDark ? AvmTheme.borderDark : const Color(0xFFE4E4E7),
              width: 1,
            ),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: List.generate(navIcons.length, (idx) {
              final selected = _tabIndex == idx;
              final item = navIcons[idx];
              return IconButton(
                tooltip: item.$3,
                onPressed: () => setState(() => _tabIndex = idx),
                icon: AnimatedContainer(
                  duration: const Duration(milliseconds: 180),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: selected
                        ? (isDark ? const Color(0xFF27272A) : const Color(0xFFF4F4F5))
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Icon(
                    selected ? item.$2 : item.$1,
                    size: 22,
                    color: selected
                        ? (isDark ? const Color(0xFFFAFAFA) : const Color(0xFF09090B))
                        : const Color(0xFF71717A),
                  ),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }
}
