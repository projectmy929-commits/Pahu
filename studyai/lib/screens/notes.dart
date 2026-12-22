import 'package:flutter/material.dart';
import '../store.dart';

class Notes extends StatefulWidget {
  const Notes({super.key});
  @override
  State<Notes> createState() => _NotesState();
}

class _NotesState extends State<Notes> {
  final notes = load('notes');
  String q = '';

  Future<void> edit([Map<String, dynamic>? n]) async {
    final t = TextEditingController(text: n?['title']),
        s = TextEditingController(text: n?['subject']),
        b = TextEditingController(text: n?['body']);
    final ok = await showDialog<bool>(
        context: context,
        builder: (c) => AlertDialog(
              content: SingleChildScrollView(
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  TextField(controller: t, decoration: const InputDecoration(labelText: 'Title')),
                  TextField(controller: s, decoration: const InputDecoration(labelText: 'Subject')),
                  TextField(controller: b, maxLines: 6, decoration: const InputDecoration(labelText: 'Note')),
                ]),
              ),
              actions: [
                TextButton(onPressed: () => Navigator.pop(c, false), child: const Text('Cancel')),
                FilledButton(onPressed: () => Navigator.pop(c, true), child: const Text('Save')),
              ],
            ));
    if (ok != true || !mounted) return;
    final m = <String, dynamic>{'title': t.text, 'subject': s.text, 'body': b.text};
    setState(() {
      if (n == null) {
        notes.insert(0, m);
      } else {
        notes[notes.indexOf(n)] = m;
      }
    });
    save('notes', notes);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        floatingActionButton: FloatingActionButton(onPressed: () => edit(), child: const Icon(Icons.add)),
        body: ListView(children: [
          TextField(onChanged: (v) => setState(() => q = v.toLowerCase()), decoration: const InputDecoration(hintText: 'Search notes', prefixIcon: Icon(Icons.search))),
          for (final n in notes.where((n) => '${n['title']} ${n['subject']} ${n['body']}'.toLowerCase().contains(q)))
            ListTile(
              title: Text(n['title']),
              subtitle: Text(n['subject']),
              onTap: () => edit(n),
              trailing: IconButton(
                  icon: const Icon(Icons.delete),
                  onPressed: () {
                    setState(() => notes.remove(n));
                    save('notes', notes);
                  }),
            ),
        ]),
      );
}
