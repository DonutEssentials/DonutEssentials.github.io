/* =====================  EDIT THESE  ===================== */
const GITHUB_REPO = "DonutEssentials/DonutEssentials"; // "owner/repository" that holds your Releases
const DISCORD_URL = "";                                // paste your invite link, or leave empty to hide the button
const BUY_URL     = "";                                // optional checkout link. Leave empty to send buyers to your Discord (DISCORD_URL)
const PRICE_TEXT  = "";                                // e.g. "5M in-game or 10 USDT". Empty = "Pricing to be announced"
/* Macros shown on the Home and Macros pages. Leave the list empty and the page says "No macros yet".
   Add one like:  { name: "Sigma Macro", description: "What it does.", price: "5M in-game or 10 USDT", status: "available" }
   status: "available" or "soon" */
const MACROS = [];

/* Shown on the Downloads page while there is no GitHub release yet (or GitHub can't be reached). */
const FALLBACK_DOWNLOADS = [
    { name: "DonutEssentials app for Windows", description: "The all-in-one app. Add your accounts and run the macros you own.", pending: true }
];
/* ======================================================== */

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);

function fmtSize(bytes) {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? mb.toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";
}
function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }); }
    catch { return ""; }
}
function kindOf(name) {
    const n = name.toLowerCase();
    if (n.endsWith(".exe")) return "Windows app. Double-click to run.";
    if (n.endsWith(".msi")) return "Windows installer.";
    if (n.endsWith(".zip")) return "Zip file. Extract it, then follow the included instructions.";
    return "Download";
}
function row(title, desc, size, href) {
    const action = href
        ? `<a class="btn btn-gold btn-small" href="${esc(href)}" download>Download</a>`
        : `<span class="btn btn-small btn-pending" role="img" aria-label="Download pending, not available yet">Pending</span>`;
    return `<li class="dl-item">
        <div><h3>${esc(title)}</h3><p>${esc(desc)}${size ? " " + esc(size) : ""}</p></div>
        ${action}
    </li>`;
}

/* ---------- macros (home + macros page) ---------- */
function renderMacros() {
    document.querySelectorAll("[data-macros]").forEach((box) => {
        if (!MACROS.length) {
            box.innerHTML = `<div class="empty-state">
                <img src="skull.svg" alt="" width="112" height="112">
                <h3>No macros yet</h3>
                <p>New macros show up here as soon as they&rsquo;re ready.</p>
            </div>`;
            return;
        }
        box.innerHTML = `<ul class="macro-list">` + MACROS.map((m) => `<li class="macro-item">
            <div><h3>${esc(m.name)}</h3><p>${esc(m.description || "")}${m.price ? ` <span class="price">${esc(m.price)}</span>` : ""}</p></div>
            ${m.status === "soon" ? `<span class="btn btn-small btn-pending" role="img" aria-label="Coming soon">Soon</span>` : `<a class="btn btn-gold btn-small" href="access.html">Get access</a>`}
        </li>`).join("") + `</ul>`;
    });
}

/* ---------- downloads page ---------- */
function showRelease(rel) {
    const assets = (rel.assets || []).filter((a) => !/\.(sha256|sha512|blockmap|yml)$/i.test(a.name));
    if (!assets.length) return showPending("", true);
    $("dlHead").innerHTML = `<span class="state"><span class="badge">Latest</span>${esc(rel.name || rel.tag_name)}</span>
        <span class="meta">Published ${esc(fmtDate(rel.published_at))}${rel.html_url ? ` &ndash; <a href="${esc(rel.html_url)}">release notes on GitHub</a>` : ""}</span>`;
    $("dlList").innerHTML = assets.map((a) => row(a.name, kindOf(a.name), fmtSize(a.size), a.browser_download_url)).join("");
    $("dlNote").hidden = true;
}
function showPending(reason, noRelease) {
    $("dlHead").innerHTML = `<span class="state"><span class="badge pending">Pending</span>Downloads are on the way</span>`;
    $("dlList").innerHTML = FALLBACK_DOWNLOADS.length
        ? FALLBACK_DOWNLOADS.map((d) => row(d.name, d.description, "", d.pending ? "" : d.file)).join("")
        : `<li class="dl-empty">No downloads yet. Check back soon.</li>`;
    $("dlNote").hidden = false;
    $("dlNote").textContent = noRelease
        ? "These turn into real download buttons automatically as soon as the first release is published."
        : reason + " Showing the saved list instead.";
}
async function loadRelease() {
    const KEY = "de_latest_release";
    try {                                              // reuse a recent answer so we don't hit GitHub's rate limit
        const c = JSON.parse(localStorage.getItem(KEY) || "null");
        if (c && Date.now() - c.t < 10 * 60 * 1000) return showRelease(c.data);
    } catch { /* storage may be blocked */ }
    try {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } });
        if (res.status === 404) return showPending("", true);
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), data })); } catch { /* ignore */ }
        showRelease(data);
    } catch {
        showPending("Couldn't check GitHub for the newest version.");
    }
}

/* ---------- access page ---------- */
function setupAccess() {
    const btn = $("buyButton"), price = $("priceText");
    if (!btn) return;
    if (PRICE_TEXT) price.textContent = PRICE_TEXT;
    const href = BUY_URL || DISCORD_URL;                 // no card checkout: by default people pay through a Discord ticket
    if (href) {
        btn.href = href; btn.textContent = BUY_URL ? "Get access" : "Pay on Discord";
        btn.classList.remove("btn-pending"); btn.removeAttribute("aria-disabled"); btn.target = "_blank"; btn.rel = "noopener";
    }
}

/* ---------- every page ---------- */
document.querySelectorAll(".discord").forEach((d) => { if (DISCORD_URL) { d.href = DISCORD_URL; d.hidden = false; } });
if ($("dlList")) loadRelease();
setupAccess();
renderMacros();
