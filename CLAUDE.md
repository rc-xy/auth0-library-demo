# Best City Public Library: Auth0 demo

## Goal
Lean demo site for the fictional "Best City Public Library" that shows how Auth0 protects a business.
Layout is loosely inspired by a big public-library homepage. Never use NYPL's name, logo or text.

## What it does
- Log in and out with the Auth0 SPA SDK.
- Protected "My Borrowed Books" view with mock loans keyed to the user's Auth0 `sub`.
- Mock API rejects any request that has no access token.

## Stack
- Plain HTML/CSS/JS: `index.html`, `style.css`, `app.js`. No build step, hash routes.
- Photos live in `images/` (web-sized, under 1 MB total). Full-size `*-unsplash.jpg` originals are gitignored.
- Keep the code extremely lean. No frameworks or extra dependencies.

## Config and secrets
- Auth0 domain and client ID live in `config.js`, which is gitignored. Never read, print or commit it.
- `config.example.js` is the committed template.
- Never hardcode credentials anywhere.
- GitHub Pages workflow (`.github/workflows/deploy.yml`) writes `config.js` from Actions variables
  `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID` (and optional `AUTH0_AUDIENCE`).

## Run locally
- From this folder: `npx serve -l 8080 .`
- In Auth0, add `http://localhost:8080` to Allowed Callback URLs, Logout URLs and Web Origins.

## Plans
- Publish to Renee's GitHub; README.md holds deployment steps for others.
- Before every commit, check `git status` and make sure `config.js` is not listed.
