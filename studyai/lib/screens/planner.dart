import 'package:flutter/material.dart';
import '../store.dart';

class Planner extends StatefulWidget {
  const Planner({super.key});
  @override
  State<Planner> createState() => _PlannerState();
}

class _PlannerState extends State<Planner> {
  final tasks = load('tasks');
  final input = TextEditingController();

  void change(VoidCallback f) {
    setState(f);
    save('tasks', tasks);
  }

  void add() {
    if (input.text.trim().isEmpty) return;
    change(() => tasks.add({'title': input.text.trim(), 'done': false}));
    input.clear();
  }

  @override
  Widget build(BuildContext context) => ListView(padding: const EdgeInsets.all(12), children: [
        TextField(controller: input, onSubmitted: (_) => add(), decoration: InputDecoration(hintText: 'Jaise: 6 PM - Network theorems', suffixIcon: IconButton(icon: const Icon(Icons.add), onPressed: add))),
        for (final t in tasks)
          CheckboxListTile(
            value: t['done'],
            title: Text(t['title']),
            onChanged: (v) => change(() => t['done'] = v),
            secondary: IconButton(icon: const Icon(Icons.delete), onPressed: () => change(() => tasks.remove(t))),
          ),
      ]);
}
