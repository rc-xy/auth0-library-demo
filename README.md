# Best City Public Library — an Auth0 demo

A tiny static site that shows, in about 100 lines of JavaScript, what Auth0 does for a business: a public
library homepage anyone can read, and a **My Borrowed Books** page that only a logged-in patron can reach.

The library is fictional. There is no backend, no framework and no build step — just `index.html`,
`style.css` and `app.js` plus the [Auth0 SPA SDK](https://github.com/auth0/auth0-spa-js) from a CDN.

**No Auth0 account details are in this repository.** Everyone who runs the demo supplies their own
domain and client ID in `config.js`, which is gitignored. See [Credentials](#credentials).

---

## What it demonstrates

| Concept | Where to look |
|---|---|
| **Public vs. protected routes** | The homepage is open. `#/my-books` redirects to Auth0 Universal Login and returns you to the page you asked for. |
| **No passwords in the app's code** | MFA, social login, passwordless and breached-password detection are all Auth0 settings. None of them change a line of this site. |
| **Token-gated data** | Loans come from `fetchLoans(token)`, a mock API that throws `401` without an access token from `getTokenSilently()`. |
| **Data scoped to the user** | Loans are keyed to the Auth0 user ID (`sub`), so each patron sees only their own. |
| **Honest failure** | If the token request fails, the page explains why instead of rendering an empty table. |
| **Clean logout** | Clears the Auth0 session and returns to the public homepage. |

---

## 1. Create an Auth0 application

1. Sign up or log in at [auth0.com](https://auth0.com) and open the dashboard.
2. Go to **Applications → Applications → Create Application**.
3. Name it anything, choose **Single Page Web Applications**, and click **Create**.
4. Open the **Settings** tab and copy the **Domain** and **Client ID**. You will need both in step 2.
   - The domain looks like `your-tenant.us.auth0.com` — no `https://`, no trailing slash.
   - A SPA has **no client secret**. If you see one, ignore it; it is not used here.
5. Find the three URL fields and add every address the site will run on, comma-separated:

   | Field | Value for local development |
   |---|---|
   | Allowed Callback URLs | `http://localhost:8080` |
   | Allowed Logout URLs | `http://localhost:8080` |
   | Allowed Web Origins | `http://localhost:8080` |

   > Depending on your tenant, these live either at the bottom of the **Settings** tab under
   > *Application URIs*, or on a separate **URLs** tab. Both are the same fields.

6. Click **Save Changes**. Unsaved values are the usual cause of a `Callback URL mismatch` error.
7. Create a user to log in as: **User Management → Users → Create User**, or click **Sign up** on the
   login screen the first time you use it. A brand-new tenant has no users yet.

---

## 2. Run it on your computer

```bash
git clone https://github.com/rc-xy/auth0-library-demo.git
cd auth0-library-demo

cp config.example.js config.js   # then edit config.js with your Domain and Client ID
python3 -m http.server 8080      # or: npx serve -l 8080 .
```

Open **http://localhost:8080**.

`config.js` should end up looking like this — and it stays on your machine:

```js
window.AUTH0_CONFIG = {
  domain: "your-tenant.us.auth0.com",
  clientId: "your32characterclientidgoeshere",
  audience: "",   // optional: an Auth0 API identifier
};
```

> **Opening `index.html` by double-clicking it will not work.** Auth0 requires an `http(s)` origin, so
> the page must be served. If you skip `config.js` entirely the site still runs — it shows a yellow
> banner and only the public homepage, which is a useful thing to show on its own.

### Port notes

Any port works, as long as the Auth0 URL fields in step 1.5 match it exactly. `8080` is used throughout
these instructions. `http://localhost:8080` and `http://127.0.0.1:8080` are *different* origins to Auth0;
pick one and stay with it.

---

## 3. Deploy to GitHub Pages

`.github/workflows/deploy.yml` writes `config.js` at build time from repository variables, so your
Auth0 values are never committed.

1. Push this repo to GitHub on the `main` branch.
2. **Settings → Pages → Source**: choose **GitHub Actions**.
3. **Settings → Secrets and variables → Actions → Variables** → **New repository variable**, and add:
   - `AUTH0_DOMAIN` — e.g. `your-tenant.us.auth0.com`
   - `AUTH0_CLIENT_ID`
   - `AUTH0_AUDIENCE` — optional, leave unset if you are not calling a custom API
4. Push to `main`, or run the workflow by hand from the **Actions** tab. The site URL appears in the
   run summary, e.g. `https://rc-xy.github.io/auth0-library-demo/`.
5. **Add that URL to your Auth0 application** (step 1.5), alongside the localhost entries. For a project
   site, include the full path with its trailing slash:
   `http://localhost:8080, https://rc-xy.github.io/auth0-library-demo/`

> GitHub Pages on a **private** repository requires a paid GitHub plan. On a free plan, make the repo
> public before enabling Pages.

Any other static host works too — upload the files plus a `config.js` you write for that host.

---

## Credentials

**Where your Auth0 values live, and where they do not.**

| Location | Contents | In the repo? |
|---|---|---|
| `config.js` (your machine) | Your domain and client ID | **No** — first line of `.gitignore` |
| Browser `localStorage` | Your session and tokens | **No** — never leaves your browser |
| GitHub Actions repository *variables* | Domain and client ID for the deployed site | **No** — injected at build time |
| Auth0 dashboard | The source of truth | n/a |

A few things worth being precise about, because they come up in customer conversations:

- **A SPA has no client secret.** There is nothing confidential to put in `config.js`, so don't add one.
- **The domain and client ID are identifiers, not passwords.** On any deployed Auth0 SPA they are sent to
  every visitor's browser by design. Keeping them out of git is good hygiene — it stops *your* tenant
  from being baked into a template other people clone — not secret protection.
- **What actually protects your tenant is the allowed-URL list** in step 1.5. Auth0 will only send tokens
  back to an origin you have listed, so keep that list limited to sites you control.
- **Before your first commit, run `git status` and confirm `config.js` is not listed.** If you ever commit
  one by accident: `git rm --cached config.js`, commit, and treat the values as public.

---

## Making it yours

- **Branding** — the library name appears in `index.html` and the footer. The green is `#1f5c4a` in
  `style.css`; change it in one place and the buttons, nav and hero follow.
- **Photos** — five web-sized images in `images/`, from [Unsplash](https://unsplash.com) (Centre for
  Ageing Better, Max Muselmann, Josh Applegate, Patrick Robert Doyle, Guzel Maksutova). Drop in
  replacements at the same paths and the layout handles the rest; `object-fit: cover` crops them for you.
  Keep them web-sized — the originals were 22 MB, the copies here total under 1 MB.
- **Events** — plain markup in the `#events` section of `index.html`.
- **Loans** — `CATALOG` at the top of `app.js`.

---

## Demo shortcuts

Deliberate simplifications, so nobody is surprised:

- **Loan data is generated in the browser** from a hash of the user ID. There is no real backend. In
  production, `fetchLoans()` would be an API call and the server would validate the token's signature,
  issuer, audience and expiry.
- **Event dates are hardcoded** and will go stale.
- **The session is cached in `localStorage`** so a reload keeps you signed in. It makes for a smoother
  demo, but it exposes tokens to XSS. For production, prefer the SDK's in-memory default plus refresh
  token rotation.
- **The Events nav link is decoration.** Only *My Borrowed Books* is wired up.

---

## Project structure

```
index.html                  markup for both views (public homepage + protected loans)
style.css                   all styling, no preprocessor
app.js                      Auth0 client, hash router, mock loans API
config.example.js           template — copy to config.js
config.js                   your Auth0 values (gitignored, never committed)
images/                     web-sized photos
.github/workflows/deploy.yml  builds config.js from repo variables, deploys to Pages
```

## Running the demo

1. Open the homepage signed out — everything is public, and *My Borrowed Books* carries a 🔒.
2. Click **My Borrowed Books**. You are sent to Auth0, and after logging in you land on that page, not
   the homepage. That is `appState.returnTo` doing its job.
3. Open the **What Auth0 is doing here** panel to show the `sub` and the truncated access token.
4. Log out, then log in as a **second user** — different `sub`, different loans, same code.
