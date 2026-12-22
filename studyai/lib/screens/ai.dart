import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';
import '../store.dart';

final chat = <(bool, String)>[];

class Ai extends StatefulWidget {
  const Ai({super.key});
  @override
  State<Ai> createState() => _AiState();
}

class _AiState extends State<Ai> {
  final input = TextEditingController();
  bool busy = false;

  Future<void> ask() async {
    final q = input.text.trim();
    if (q.isEmpty || busy) return;
    input.clear();
    setState(() {
      chat.add((true, q));
      busy = true;
    });
    String a;
    try {
      final token = Supabase.instance.client.auth.currentSession?.accessToken;
      final r = await http
          .post(Uri.parse('$apiUrl/ask'), headers: {'Content-Type': 'application/json', 'Authorization': 'Bearer $token'}, body: jsonEncode({'question': q}))
          .timeout(const Duration(seconds: 60));
      a = r.statusCode == 200 ? jsonDecode(utf8.decode(r.bodyBytes))['answer'] : 'Server error ${r.statusCode}';
    } catch (_) {
      a = 'AI se connect nahi hua. Setup aur internet check karein.';
    }
    chat.add((false, a));
    if (mounted) setState(() => busy = false);
  }

  @override
  Widget build(BuildContext context) => Column(children: [
        Expanded(
          child: ListView(padding: const EdgeInsets.all(12), children: [
            for (final m in chat) Card(color: m.$1 ? Theme.of(context).colorScheme.primaryContainer : null, child: Padding(padding: const EdgeInsets.all(12), child: SelectableText(m.$2))),
          ]),
        ),
        if (busy) const LinearProgressIndicator(),
        TextField(controller: input, onSubmitted: (_) => ask(), decoration: InputDecoration(hintText: 'Apna doubt likhein', contentPadding: const EdgeInsets.all(12), suffixIcon: IconButton(icon: const Icon(Icons.send), onPressed: ask))),
      ]);
}
