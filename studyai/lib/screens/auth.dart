import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class Login extends StatefulWidget {
  const Login({super.key});
  @override
  State<Login> createState() => _LoginState();
}

class _LoginState extends State<Login> {
  final email = TextEditingController(), pass = TextEditingController();

  void show(String m) {
    if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(m)));
  }

  Future<void> run(Future Function(GoTrueClient a) f, [String? ok]) async {
    try {
      await f(Supabase.instance.client.auth);
      if (ok != null) show(ok);
    } catch (e) {
      show(e is AuthException ? e.message : 'Connection fail. Dobara try karein.');
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: ListView(shrinkWrap: true, padding: const EdgeInsets.all(24), children: [
            Text('StudyAI', style: Theme.of(context).textTheme.displaySmall),
            TextField(controller: email, keyboardType: TextInputType.emailAddress, decoration: const InputDecoration(labelText: 'Email')),
            TextField(controller: pass, obscureText: true, decoration: const InputDecoration(labelText: 'Password')),
            const SizedBox(height: 16),
            FilledButton(
                onPressed: () => run((a) => a.signInWithPassword(email: email.text.trim(), password: pass.text)),
                child: const Text('Login')),
            OutlinedButton(
                onPressed: () => run((a) => a.signUp(email: email.text.trim(), password: pass.text), 'Account ban gaya. Email check karein.'),
                child: const Text('Signup')),
            TextButton(
                onPressed: () => run((a) => a.resetPasswordForEmail(email.text.trim()), 'Reset email bhej diya.'),
                child: const Text('Forgot password')),
          ]),
        ),
      );
}
