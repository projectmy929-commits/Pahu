# PAHU StudyAI

StudyAI is the learning and revision module being added to the PAHU project. It is a Flutter Android app with local notes, quizzes, a study planner, a student dashboard, and optional Supabase authentication + AI tutor API.

## Included
- Dashboard and study progress overview
- Local Notes: create, edit, search and delete
- Quiz: starter FEEE and Maths questions, timer, explanations and score history
- Study Planner: add, complete and delete tasks
- Optional Supabase Email/Password authentication
- Optional AI doubt-solving backend (AI key stays server-side)
- GitHub Actions workflow to build a release APK

## Build APK
In the PAHU repository, open **Actions → PAHU StudyAI Android APK → Run workflow**. When the workflow completes, download the `pahu-studyai-apk` artifact.

## Optional backend configuration
Add repository Actions variables `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `API_URL`. Deploy `backend/` separately and set server-side `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `AI_URL`, `AI_KEY`, and `AI_MODEL`. Never put `AI_KEY` in Flutter/client code.

## Limitations
This is a starter module, not a production-verified release. The quiz bank is small, local notes/planner do not sync, and the Android build must pass in GitHub Actions before the APK can be considered build-verified. Review auth redirects, database RLS, privacy policy and app signing before public distribution.
