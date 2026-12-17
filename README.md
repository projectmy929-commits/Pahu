# PAHU Messaging

PAHU is a mobile-friendly messaging web app hosted on GitHub Pages and connected to its own Supabase project. PAHU's backend is separate from NEXORA.

## Current frontend implementation

- Email magic-link sign-in through Supabase Auth.
- Profile creation and username lookup.
- One-to-one conversation creation.
- Conversation membership and text-message persistence in Supabase.
- Realtime message subscription for the active conversation.
- Mobile-responsive chat interface.

## Backend tables used by the frontend

The current client expects these public-schema tables:
- `pahu_profiles`
- `pahu_conversations`
- `pahu_conversation_members`
- `pahu_messages`

Configure appropriate Row Level Security policies before using real accounts. Users should only be able to read conversations they belong to, and only send messages as themselves. Do not disable RLS to make the app appear to work.

## Not yet implemented / not verified

- SMS/phone-number OTP login.
- Group creation and group administration.
- Image, video and document uploads or media storage.
- Voice/video calling between users.
- End-to-end encryption.
- Full account/profile management and cross-device media handling.

A successful Pages deployment does not prove Supabase authentication, RLS policies or Realtime delivery are configured correctly. Test with two separate test accounts before treating messaging as production-ready. Do not use the current project for sensitive conversations until its access controls have been reviewed.

## Project files

- `index.html` — page structure and authentication screen.
- `app.js` — Supabase Auth, profile, conversation and realtime-message logic.
- `style.css` — responsive interface styles.

## Run and publish

Open the GitHub Pages site or serve the repository root with a static web server. The app requires internet access and a configured Supabase project.

## Security

The browser uses a Supabase publishable key. This key is intended for client use; database security must be enforced with RLS. Never place a Supabase service-role key or other private credential in frontend files.
