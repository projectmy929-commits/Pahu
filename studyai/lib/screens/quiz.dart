import 'dart:async';
import 'package:flutter/material.dart';
import '../store.dart';

// (sawal, options, sahi index, explanation) - naye sawal yahan jodein
const bank = {
  'FEEE': [
    ('Ohm ka niyam?', ['V = I/R', 'V = IR', 'I = VR', 'R = VI'], 1, 'Constant temperature par V, I ke samanupati hota hai.'),
    ('Capacitance ki unit?', ['Henry', 'Ohm', 'Farad', 'Tesla'], 2, 'Capacitance Farad me napi jaati hai.'),
    ('Sine wave ki RMS value (peak Vm)?', ['Vm/√2', 'Vm/2', '2Vm/π', 'Vm√2'], 0, 'RMS = Vm/√2, lagbhag 0.707 Vm.'),
    ('Transformer kis principle par chalta hai?', ['Self induction', 'Electrostatics', 'Photoelectric effect', 'Mutual induction'], 3, 'Primary ka badalta flux secondary me EMF banata hai.'),
  ],
  'Maths': [
    ('x² ka derivative?', ['x', '2x', 'x³/3', '2'], 1, 'Power rule: n·xⁿ⁻¹.'),
    ('∫cos x dx?', ['-sin x + C', 'cos x + C', 'sin x + C', 'tan x + C'], 2, 'sin x ka derivative cos x hai.'),
  ],
};

class Quiz extends StatefulWidget {
  const Quiz({super.key});
  @override
  State<Quiz> createState() => _QuizState();
}

class _QuizState extends State<Quiz> {
  String? sub;
  int i = 0, left = 0;
  bool done = false;
  final picks = <int>[];
  Timer? timer;

  void start(String s) {
    setState(() {
      sub = s;
      i = 0;
      done = false;
      picks.clear();
      left = bank[s]!.length * 30;
    });
    timer?.cancel();
    timer = Timer.periodic(const Duration(seconds: 1), (_) {
      setState(() => left--);
      if (left <= 0) finish();
    });
  }

  void pick(int p) {
    picks.add(p);
    if (picks.length == bank[sub]!.length) {
      finish();
    } else {
      setState(() => i++);
    }
  }

  void finish() {
    timer?.cancel();
    final qs = bank[sub]!;
    var score = 0;
    for (var k = 0; k < picks.length; k++) {
      if (picks[k] == qs[k].$3) score++;
    }
    save('scores', load('scores')..add({'subject': sub, 'pct': score * 100 ~/ qs.length}));
    if (mounted) setState(() => done = true);
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (sub == null) {
      return ListView(children: [
        for (final s in bank.keys) ListTile(title: Text('$s quiz'), trailing: const Icon(Icons.play_arrow), onTap: () => start(s)),
        const Divider(),
        for (final h in load('scores').reversed) ListTile(title: Text(h['subject']), trailing: Text('${h['pct']}%')),
      ]);
    }
    final qs = bank[sub]!;
    if (done) {
      return ListView(children: [
        for (var k = 0; k < qs.length; k++)
          ListTile(
            leading: Icon(k < picks.length && picks[k] == qs[k].$3 ? Icons.check_circle : Icons.cancel),
            title: Text(qs[k].$1),
            subtitle: Text('Sahi jawab: ${qs[k].$2[qs[k].$3]}\n${qs[k].$4}'),
          ),
        FilledButton(onPressed: () => setState(() => sub = null), child: const Text('Done')),
      ]);
    }
    return ListView(padding: const EdgeInsets.all(16), children: [
      Text('Time: $left s   Sawal ${i + 1}/${qs.length}'),
      Text(qs[i].$1, style: Theme.of(context).textTheme.titleLarge),
      for (var o = 0; o < qs[i].$2.length; o++) OutlinedButton(onPressed: () => pick(o), child: Text(qs[i].$2[o])),
    ]);
  }
}
