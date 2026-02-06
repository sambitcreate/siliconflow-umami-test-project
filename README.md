# Umami iOS App Store Review Test Project

This repository is an open-source test project used for App Store review preparation and validation for the Umami iOS app.

## Purpose

- Provide a reproducible test project for review and QA flows.
- Validate behavior in a clean, shareable environment.
- Keep review-related test assets and app code in one place.

## Tech Stack

- React 19
- TypeScript
- Vite
- Three.js / React Three Fiber

## Local Development

Prerequisites:

- Node.js 20+

Steps:

1. Install dependencies:
   `npm install`
2. Configure environment variables:
   - Create or edit `.env.local`
   - Set `GEMINI_API_KEY=your_key_here` if required for your test flow
3. Start development server:
   `npm run dev`

## Build

```bash
npm run build
```

## License

MIT. See `LICENSE`.
