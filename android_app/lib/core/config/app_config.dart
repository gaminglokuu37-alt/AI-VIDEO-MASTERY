class AppConfig {
  static const String brandName = 'AI VIDEO MASTERY';
  static const String tagline = 'Create Better. Create Smarter.';
  static const String appVersionName = '1.0.0';
  static const int appVersionCode = 1;

  /// Production backend URL (override at build time via --dart-define=AVM_API_URL=...).
  static const String defaultBaseUrl = String.fromEnvironment(
    'AVM_API_URL',
    defaultValue: 'https://aivideomastery.com',
  );

  /// Verified Android App client identifier paired with backend ANDROID_APP_CLIENT_SECRET.
  static const String androidClientSecret = String.fromEnvironment(
    'AVM_APP_SECRET',
    defaultValue: 'avm-android-v1-client-secret',
  );
}
