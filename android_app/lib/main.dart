import 'package:flutter/material.dart';
import 'core/config/app_config.dart';
import 'core/services/api_client.dart';
import 'core/theme/app_theme.dart';
import 'screens/auth_screen.dart';
import 'screens/create_tab.dart';
import 'screens/explore_tab.dart';
import 'screens/home_tab.dart';
import 'screens/profile_tab.dart';
import 'screens/projects_tab.dart';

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
          if (_user?['themePreference'] == 'light') {
            _themeMode = ThemeMode.light;
          } else {
            _themeMode = ThemeMode.dark;
          }
        });
      }
    } catch (_) {
      // Token expired or server offline
    }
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
              body: Center(child: CircularProgressIndicator()),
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
    final pages = [
      HomeTab(
        api: widget.api,
        user: widget.user,
        onNavigateTab: (idx) => setState(() => _tabIndex = idx),
        onRequireAuth: _openAuth,
      ),
      ExploreTab(
        api: widget.api,
        user: widget.user,
        onOpenCreateService: () => setState(() => _tabIndex = 2),
        onRequireAuth: _openAuth,
      ),
      CreateTab(
        api: widget.api,
        user: widget.user,
        onOrderCreated: () => setState(() => _tabIndex = 3),
        onRequireAuth: _openAuth,
      ),
      ProjectsTab(
        api: widget.api,
        user: widget.user,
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

    return Scaffold(
      body: SafeArea(child: IndexedStack(index: _tabIndex, children: pages)),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tabIndex,
        onDestinationSelected: (idx) => setState(() => _tabIndex = idx),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Home'),
          NavigationDestination(icon: Icon(Icons.explore_outlined), selectedIcon: Icon(Icons.explore), label: 'Explore'),
          NavigationDestination(icon: Icon(Icons.auto_awesome_outlined), selectedIcon: Icon(Icons.auto_awesome), label: 'Create'),
          NavigationDestination(icon: Icon(Icons.folder_copy_outlined), selectedIcon: Icon(Icons.folder_copy), label: 'My Projects'),
          NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Profile'),
        ],
      ),
    );
  }
}
