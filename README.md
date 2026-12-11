# PAHU Messaging

A responsive dark-green messaging-app front-end prototype.

## Project files
- `index.html` — page structure
- `css/style.css` — responsive design
- `js/app.js` — demo interactions

## Demo features
- Chat list and chat search
- Create local demo chats
- Send text messages
- Reply, copy, forward and delete messages
- Emoji button and file-name attachment demo
- Video-call button with local camera preview
- Mobile-friendly layout

## Run and publish
Open `index.html` in a modern browser. For GitHub Pages, upload the contents of this folder so `index.html` is at the repository root. Then go to **Settings → Pages → Deploy from a branch → main → /(root) → Save**.

## Important limitations
This is a front-end prototype only. Messages are stored in the current browser using local storage and are not delivered to other users. File attachments currently show the selected filename; files are not uploaded. The video-call option currently tests the local camera only.

Real phone-number OTP login, unique usernames, custom profile-photo uploads, contacts, multi-user online messaging, cross-device sync, end-to-end encryption, and real person-to-person voice/video calls require a secure backend, database, authentication, file storage, and WebRTC signaling/relay services. Do not use this demo for private or sensitive conversations.
