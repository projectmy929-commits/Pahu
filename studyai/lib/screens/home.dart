import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../store.dart';
import 'ai.dart';
import 'notes.dart';
import 'quiz.dart';
import 'planner.dart';

class Home extends StatefulWidget {
  const Home({super.key});
  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  int tab = 0;
  static const names = ['Dashboard', 'AI Doubt', 'Notes', 'Quiz', 'Planner'];
  static const icons = [Icons.home, Icons.smart_toy, Icons.note, Icons.quiz, Icons.event];

  Widget dashboard() {
    final tasks = load('tasks'), scores = load('scores'), notes = load('notes');
    final done = tasks.where((t) => t['done'] == true).length;
    final avg = scores.isEmpty
        ? 0
        : scores.fold<int>(0, (a, s) => a + (s['pct'] as int)) ~/ scores.length;
    return ListView(padding: const EdgeInsets.all(12), children: [
      ListTile(title: const Text('Tasks complete'), trailing: Text('$done / ${tasks.length}')),
      LinearProgressIndicator(value: tasks.isEmpty ? 0 : done / tasks.length),
      ListTile(title: const Text('Quiz average'), trailing: Text('$avg%')),
      ListTile(title: const Text('Recent notes'), subtitle: Text(notes.isEmpty ? 'Notes tab me pehla note banayein' : notes.take(3).map((n) => n['title']).join('\n'))),
    ]);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: Text(names[tab]), actions: [
          if (supaUrl.isNotEmpty)
            IconButton(icon: const Icon(Icons.logout), tooltip: 'Logout', onPressed: () => Supabase.instance.client.auth.signOut()),
        ]),
        body: [dashboard, () => const Ai(), () => const Notes(), () => const Quiz(), () => const Planner()][tab](),
        bottomNavigationBar: NavigationBar(
          selectedIndex: tab,
          onDestinationSelected: (i) => setState(() => tab = i),
          destinations: [for (var i = 0; i < 5; i++) NavigationDestination(icon: Icon(icons[i]), label: names[i])],
        ),
      );
}
