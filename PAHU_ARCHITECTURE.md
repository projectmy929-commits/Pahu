# PAHU — Technical Architecture & Build Roadmap

Last reviewed: 2026-12-17

## Product goal
PAHU is a mobile-first private messaging app, inspired by familiar messaging workflows. It is an independent product and must not claim WhatsApp affiliation or copy WhatsApp branding.

## Current verified state
- Public demo: https://projectmy929-commits.github.io/Pahu/
- Frontend: static HTML, CSS and JavaScript hosted on GitHub Pages.
- Client SDK: Supabase JavaScript v2 loaded from jsDelivr.
- Supabase project: active and healthy; project ref is kept out of this document.
- Existing database tables: `pahu_profiles`, `pahu_conversations`, `pahu_conversation_members`, `pahu_messages`, `pahu_message_receipts`.
- Existing frontend supports email magic-link sign-in, profile creation, username lookup, one-to-one conversation creation, text messages, message history and a Postgres Changes subscription.
- Existing RLS policies restrict conversation and message access to members and bind message sender IDs to the signed-in user.
- Existing frontend does not yet implement media upload, groups management UI, presence, typing indicators, push notifications, voice/video calling, block/report, or a native Android app.
- Email delivery is currently constrained by the Supabase default email sender limit. A custom SMTP sender (Brevo was selected by the project owner) must be configured and verified in Supabase before relying on production email delivery.
- Phone/WhatsApp OTP is not configured. It requires a supported phone-auth/SMS provider and may incur charges. Do not promise free WhatsApp OTP.

## High-level architecture

```text
Mobile browser / PWA / future Android wrapper
                 |
          HTTPS web client
                 |
       Supabase publishable key
                 |
       Supabase Auth (identity)
                 |
        PostgreSQL + RLS
          |       |       |
       Profiles Conversations Messages/Receipts
                 |
       Supabase Realtime
       |        |          |
   New messages Presence  Typing/Broadcast
                 |
        Supabase Storage
          |
    Private media objects
```

The browser may contain only the Supabase publishable key. Never put a Supabase secret/service-role key, SMTP password, Brevo API key, or database password in GitHub Pages JavaScript.

## Data model

### Existing core tables
- `pahu_profiles`: auth user ID, unique username, display name, avatar path, bio and timestamps.
- `pahu_conversations`: direct/group conversation metadata and creator.
- `pahu_conversation_members`: membership, role, join time and last-read time.
- `pahu_messages`: sender, conversation, text body, message type, optional attachment/reply/edit/delete metadata.
- `pahu_message_receipts`: per-user delivered/read timestamps.

### Planned additions
- `pahu_user_settings`: privacy, notification and last-seen preferences.
- `pahu_blocks`: blocker and blocked user, with uniqueness and self-block prevention.
- `pahu_reports`: reporter, reported user/message, category and review state.
- `pahu_devices`: per-device push token and platform.
- `pahu_call_sessions`: call metadata only; media should flow peer-to-peer or through a selected SFU, not through database rows.
- Optional `pahu_message_reactions` and `pahu_group_invites` after core chat is stable.

All exposed tables must have RLS enabled. Policies must enforce membership and ownership, not merely require an authenticated session. Validate indexes and unique constraints before adding features.

## Delivery phases

### Phase 1 — reliable account and text chat
1. Configure and verify custom SMTP in Supabase using Brevo; keep SMTP credentials in Supabase secrets/settings only.
2. Fix sign-in callback handling and provide a clear expired-link/resend state.
3. Add email + password sign-up/sign-in while retaining email magic link as an option. Password reset must use Supabase Auth.
4. Make direct-chat creation idempotent so repeated taps do not create duplicate one-to-one conversations.
5. Add pagination for message history, optimistic send state, retry handling and robust reconnect.
6. Verify two separate test accounts can find each other, start one direct chat, exchange messages and reload without losing history.

### Phase 2 — groups and message quality
1. Group create/rename, member add/remove and admin roles.
2. Reply, edit/delete own message, reactions and read receipts.
3. Typing indicator and online presence using Realtime Presence/Broadcast.
4. Search conversations and message history with bounded queries.

### Phase 3 — media and notifications
1. Private Storage bucket for images, documents and voice notes.
2. Storage RLS: users may upload only into authorized conversation paths; members may read only media belonging to their conversations.
3. File size/type limits, safe filenames, upload progress and signed URLs.
4. Web push notifications with explicit permission and per-device token management.

### Phase 4 — calls and installability
1. WebRTC audio/video calling with signaling via Realtime.
2. TURN service for networks where direct peer connections fail; this may create recurring costs.
3. PWA manifest, service worker and install testing on Android.
4. Only after browser/PWA reliability, package an Android app if needed.

### Phase 5 — production readiness
- Security review of every RLS policy and Storage policy.
- Rate limits and abuse prevention for auth, username search, messages and uploads.
- Backups, monitoring, error reporting, data export and account deletion.
- Privacy policy, terms, reporting/blocking and a moderation process.
- Load tests and cost monitoring before inviting a large user base.

## Known implementation risks to fix
- Current direct-chat creation inserts a new conversation every time; it needs a server-side or database-enforced duplicate check for the same two users.
- Current message UI loads up to 300 messages at once; add cursor pagination.
- Realtime subscription handles new inserts but reconnect/history reconciliation needs testing.
- Current frontend uses email magic links only; password auth and phone OTP are not yet implemented.
- Group schema exists, but the current interface is not a complete group-management experience.
- Current email cooldown is browser-local UI logic; Supabase Auth remains the real rate-limit authority. Do not rely on localStorage as a security control.

## Cost approach
Start on available free tiers and keep usage small. GitHub Pages can host the static frontend. Supabase free-tier capacity and quotas can change and are not a production uptime guarantee. Email sending, SMS/WhatsApp OTP, media storage/bandwidth, TURN relays, push services and higher database capacity may introduce costs. Review current provider pricing before enabling paid services.

## Release acceptance checklist
- Two different accounts can sign in and create profiles.
- Users can search by username without exposing private account data.
- A direct chat is created only once for a given pair.
- Non-members cannot read conversations, messages or attachments.
- A user cannot send a message as another user.
- Messages remain after refresh and arrive live on the second device.
- Expired auth links show a recoverable message.
- No secret/service-role credentials are present in public frontend files.
- Mobile layout works on narrow Android screens.
