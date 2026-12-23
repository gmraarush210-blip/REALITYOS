# REALITYOS

An AI object-intelligence learning workspace built with React, Vite and an Express backend. Image analysis is routed through the existing Cloudflare Workers AI integration.

## Run locally

1. Keep your own `.env` file in this folder. Never share it or commit it.
2. Install dependencies: `npm install`
3. Start the frontend in Terminal 1: `npm run dev`
4. Start the API in Terminal 2: `node server.js`
5. Open the Vite URL shown in Terminal 1 (normally http://localhost:5173).

The backend expects these environment variables in `.env`:

- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_API_TOKEN`

Do not paste these values into chat or publish them.

## Included experience

- Welcome / landing screen
- Login and sign-up interface
- REALITYOS dashboard and existing learning modules
- World Scanner camera and image upload
- Cloudflare AI image analysis
- Object Passport and browser-local Memory Space

## Authentication notice

The included login/sign-up is a **local UI prototype**. It stores only a display name and email in this browser's local storage. It does not create server accounts, verify passwords, hash credentials, or provide secure sessions. Password fields are checked for basic form completeness and are not saved. Do not use a real or reused password. A production release needs a proper server-side authentication provider and secure session handling.

## Data notice

Saved object passports remain in this browser's local storage on this device. They are not synced to an account or cloud database.
## Deploy on Embarko

The production server serves the built Vite app from `dist` and reads Embarko's assigned `PORT` automatically. Configure `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` as private server-side environment variables in Embarko before using AI image analysis. Never add real credentials to GitHub or browser-side `VITE_*` variables.

For local development, copy `.env.example` to `.env` and add your own Cloudflare credentials.
