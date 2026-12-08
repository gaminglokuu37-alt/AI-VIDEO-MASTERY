import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../config/app_config.dart';

class ApiException implements Exception {
  final String message;
  final int statusCode;
  final String? code;
  final List<String>? setupInstructions;

  ApiException(
    this.message, {
    this.statusCode = 400,
    this.code,
    this.setupInstructions,
  });

  @override
  String toString() => message;
}

class AvmApiClient {
  static const _tokenKey = 'avm_auth_token';
  static const _baseUrlKey = 'avm_base_url';

  String baseUrl = AppConfig.defaultBaseUrl;
  String? authToken;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    authToken = prefs.getString(_tokenKey);
    baseUrl = prefs.getString(_baseUrlKey) ?? AppConfig.defaultBaseUrl;
  }

  Future<void> setBaseUrl(String url) async {
    baseUrl = url.trim().replaceAll(RegExp(r'/$'), '');
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, baseUrl);
  }

  Future<void> saveToken(String? token) async {
    authToken = token;
    final prefs = await SharedPreferences.getInstance();
    if (token == null) {
      await prefs.remove(_tokenKey);
    } else {
      await prefs.setString(_tokenKey, token);
    }
  }

  Map<String, String> _headers({bool jsonBody = true}) {
    final h = <String, String>{
      'x-avm-platform': 'android-app',
      'x-avm-app-key': AppConfig.androidClientSecret,
    };
    if (jsonBody) {
      h['Content-Type'] = 'application/json';
    }
    if (authToken != null && authToken!.isNotEmpty) {
      h['Authorization'] = 'Bearer $authToken';
    }
    return h;
  }

  Future<Map<String, dynamic>> _get(String path) async {
    final res = await http.get(Uri.parse('$baseUrl$path'), headers: _headers());
    return _decode(res);
  }

  Future<Map<String, dynamic>> _post(String path, Map<String, dynamic> body) async {
    final res = await http.post(
      Uri.parse('$baseUrl$path'),
      headers: _headers(),
      body: jsonEncode(body),
    );
    return _decode(res);
  }

  Future<Map<String, dynamic>> _patch(String path, Map<String, dynamic> body) async {
    final res = await http.patch(
      Uri.parse('$baseUrl$path'),
      headers: _headers(),
      body: jsonEncode(body),
    );
    return _decode(res);
  }

  Map<String, dynamic> _decode(http.Response res) {
    final map = res.body.isNotEmpty
        ? jsonDecode(res.body) as Map<String, dynamic>
        : <String, dynamic>{};
    if (res.statusCode >= 400) {
      throw ApiException(
        (map['error'] as String?) ?? 'Request failed (${res.statusCode})',
        statusCode: res.statusCode,
        code: map['code'] as String?,
        setupInstructions: (map['setupInstructions'] as List<dynamic>?)
            ?.map((e) => e.toString())
            .toList(),
      );
    }
    return map;
  }

  Future<Map<String, dynamic>> login(String email, String password) async {
    final res = await _post('/api/auth/login', {'email': email, 'password': password});
    if (res['token'] != null) await saveToken(res['token'] as String);
    return res;
  }

  Future<Map<String, dynamic>> register({
    required String fullName,
    required String email,
    required String password,
    String? phone,
    String? companyName,
  }) async {
    final res = await _post('/api/auth/register', {
      'fullName': fullName,
      'email': email,
      'password': password,
      'phone': phone,
      'companyName': companyName,
    });
    if (res['token'] != null) await saveToken(res['token'] as String);
    return res;
  }

  Future<Map<String, dynamic>> fetchMe() => _get('/api/auth/me');
  Future<Map<String, dynamic>> updateProfile(Map<String, dynamic> patch) =>
      _patch('/api/auth/me', patch);

  Future<Map<String, dynamic>> fetchPublicCatalog() => _get('/api/public/catalog');
  Future<Map<String, dynamic>> fetchPrompts({String? category, String? search}) {
    final qp = <String, String>{};
    if (category != null && category != 'all') qp['category'] = category;
    if (search != null && search.isNotEmpty) qp['search'] = search;
    final query = qp.isEmpty ? '' : '?${Uri(queryParameters: qp).query}';
    return _get('/api/prompts$query');
  }

  Future<Map<String, dynamic>> copyPrompt(String promptId) =>
      _post('/api/prompts/$promptId', {});

  Future<Map<String, dynamic>> toggleFavorite(String itemType, String itemId) =>
      _post('/api/favorites', {'itemType': itemType, 'itemId': itemId});

  Future<Map<String, dynamic>> fetchFavorites() => _get('/api/favorites');
  Future<Map<String, dynamic>> fetchServices() => _get('/api/services');
  Future<Map<String, dynamic>> fetchOrders() => _get('/api/orders');
  Future<Map<String, dynamic>> fetchProjects() => _get('/api/projects');
  Future<Map<String, dynamic>> saveProject({
    required String title,
    String projectType = 'ai_generation',
    String? summary,
    String? aiOutput,
  }) =>
      _post('/api/projects', {
        'title': title,
        'projectType': projectType,
        'summary': summary ?? 'Saved from AI Studio',
        'aiOutput': aiOutput,
      });
  Future<Map<String, dynamic>> fetchNotifications() => _get('/api/notifications');
  Future<Map<String, dynamic>> fetchAiTools() => _get('/api/ai/generate');

  Future<Map<String, dynamic>> runAiTool(String toolKey, Map<String, String> inputs) =>
      _post('/api/ai/generate', {'toolKey': toolKey, 'inputs': inputs});

  Future<Map<String, dynamic>> createOrder(Map<String, dynamic> payload) =>
      _post('/api/orders', payload);

  Future<Map<String, dynamic>> createSupportTicket(Map<String, dynamic> payload) =>
      _post('/api/support', payload);

  Future<Map<String, dynamic>> checkAppVersion() =>
      _get('/api/app-version?currentCode=${AppConfig.appVersionCode}');

  Future<String> uploadFile(File file, {String purpose = 'reference'}) async {
    final req = http.MultipartRequest('POST', Uri.parse('$baseUrl/api/upload'));
    req.headers.addAll(_headers(jsonBody: false));
    req.fields['purpose'] = purpose;
    req.files.add(await http.MultipartFile.fromPath('file', file.path));
    final streamed = await req.send();
    final res = await http.Response.fromStream(streamed);
    final decoded = _decode(res);
    return (decoded['file'] as Map<String, dynamic>)['publicUrl'] as String;
  }
}
