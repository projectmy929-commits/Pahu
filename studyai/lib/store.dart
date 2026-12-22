import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

const supaUrl = String.fromEnvironment('SUPABASE_URL');
const supaKey = String.fromEnvironment('SUPABASE_ANON_KEY');
const apiUrl = String.fromEnvironment('API_URL');
late SharedPreferences prefs;

List<Map<String, dynamic>> load(String k) =>
    (jsonDecode(prefs.getString(k) ?? '[]') as List).cast<Map<String, dynamic>>();
Future<void> save(String k, List v) => prefs.setString(k, jsonEncode(v));
