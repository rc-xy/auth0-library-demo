// Auth0 settings come from config.js (not committed). Copy config.example.js to config.js to set them.
const { domain: AUTH0_DOMAIN = "", clientId: AUTH0_CLIENT_ID = "", audience: AUTH0_AUDIENCE = "" } = window.AUTH0_CONFIG || {};

const $ = (id) => document.getElementById(id);
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
let auth0Client;

// Mock "loans API". A real backend would verify the token's signature, issuer and audience.
const CATALOG = [
  ["The Lantern Keeper", "M. Alder"], ["Rivers of the World", "J. Okafor"],
  ["Small Kitchen, Big Flavor", "R. Duarte"], ["Stars Over Maple Street", "L. Chen"],
  ["A Brief History of Maps", "S. Novak"], ["The Quiet Orchard", "E. Byrne"],
  ["Coding for Curious Kids", "T. Ahmed"], ["Midnight at the Archive", "P. Laurent"],
];
async function fetchLoans(token, userId) {
  if (!token) throw new Error("401 Unauthorized: no access token");
  // Pick 3 books deterministically from the user's ID, so each user sees "their" loans.
  let h = [...userId].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return [0, 1, 2].map((i) => {
    const [title, author] = CATALOG[(h + i * 3) % CATALOG.length];
    const due = new Date(Date.now() + ((h >> i) % 21 - 3) * 864e5);
    return { title, author, due };
  });
}

async function render() {
  const loggedIn = await auth0Client?.isAuthenticated();
  const user = loggedIn ? await auth0Client.getUser() : null;

  $("auth-area").innerHTML = loggedIn
    ? `${esc(user.name || user.email)} <button id="logout" class="btn ghost">Log out</button>`
    : `<button id="login" class="btn">Log in</button>`;
  $("login")?.addEventListener("click", () => login());
  $("logout")?.addEventListener("click", () =>
    auth0Client.logout({ logoutParams: { returnTo: location.origin + location.pathname } }));

  const wantsBooks = location.hash === "#/my-books";
  // Protected route: no session means no page. Send the visitor to Auth0 and come back here.
  if (wantsBooks && !loggedIn) return auth0Client ? login("#/my-books") : (location.hash = "#/");

  $("view-home").hidden = wantsBooks;
  $("view-books").hidden = !wantsBooks;
  if (!wantsBooks) return;

  $("greeting").textContent = `Signed in as ${user.email || user.name}.`;
  try {
    const token = await auth0Client.getTokenSilently();
    const loans = await fetchLoans(token, user.sub);
    $("loans").innerHTML = loans.map((l) => {
      const late = l.due < new Date();
      return `<tr><td>${esc(l.title)}</td><td>${esc(l.author)}</td><td>${l.due.toLocaleDateString()}</td>
        <td class="${late ? "overdue" : ""}">${late ? "Overdue" : "On loan"}</td></tr>`;
    }).join("");
    $("claims").textContent = JSON.stringify({ sub: user.sub, email: user.email, access_token: token.slice(0, 24) + "…" }, null, 2);
    $("loan-error").hidden = true;
    $("loans-table").hidden = false;
  } catch (err) {
    showLoanError(err);
  }
}

// No token means no data. Say why instead of rendering an empty table: that refusal is the demo.
const TOKEN_ERRORS = {
  login_required: "Your Auth0 session has ended. Log out and back in to start a new one.",
  consent_required: "This application still needs your consent before it can read your loans.",
  missing_refresh_token: "No refresh token is cached for this session. Log out and back in.",
  timeout: "Auth0 did not respond in time. Check your connection and try again.",
};
function showLoanError(err) {
  const code = err.error || "";
  $("loans-table").hidden = true;
  $("loan-error").hidden = false;
  $("loan-error").innerHTML = `<b>We could not load your borrowed books.</b>
    <p>${esc(TOKEN_ERRORS[code] || err.error_description || err.message || "Unknown error.")}</p>
    <p class="muted">The loans API rejected the request because <code>getTokenSilently()</code> returned no
      usable access token${code ? ` (<code>${esc(code)}</code>)` : ""}. A real API would reject it the same way.</p>
    <p><button id="retry" class="btn">Try again</button></p>`;
  $("retry").addEventListener("click", () => render());
  $("claims").textContent = JSON.stringify({ error: code || "unknown", description: err.error_description || err.message }, null, 2);
}

function login(returnTo = location.hash || "#/") {
  if (!auth0Client) return $("config-warning").scrollIntoView();
  auth0Client.loginWithRedirect({ appState: { returnTo } });
}

window.addEventListener("hashchange", render);
window.addEventListener("load", async () => {
  if (!AUTH0_DOMAIN || !AUTH0_CLIENT_ID || AUTH0_DOMAIN.startsWith("YOUR_")) {
    $("config-warning").hidden = false;
    return render();
  }
  auth0Client = await auth0.createAuth0Client({
    domain: AUTH0_DOMAIN,
    clientId: AUTH0_CLIENT_ID,
    authorizationParams: { redirect_uri: location.origin + location.pathname, ...(AUTH0_AUDIENCE && { audience: AUTH0_AUDIENCE }) },
    cacheLocation: "localstorage", // keeps the session across reloads in this demo
  });
  // Coming back from Auth0 Universal Login: finish the login, then restore the page the user wanted.
  if (location.search.includes("code=") && location.search.includes("state=")) {
    let returnTo = "#/";
    // A reloaded or bookmarked callback URL has a spent code; drop it instead of breaking the page.
    try { returnTo = (await auth0Client.handleRedirectCallback()).appState?.returnTo || "#/"; }
    catch (e) { console.warn("Auth0 callback could not be completed:", e.message); }
    history.replaceState({}, "", location.pathname + returnTo);
  }
  render();
});
