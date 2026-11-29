/* =====================  EDIT THESE  ===================== */
const DISCORD_URL = "";   // your Discord invite link. Every Download / Buy / Support button uses it.
                          // Leave empty and those buttons show "Discord link pending" instead of a broken link.

/* The free dashboard app. Fill these in when it is released; empty fields show "Pending". */
const APP = {
    name: "DonutEssentials dashboard",
    description: "The free dashboard. Add your Minecraft accounts and run the macros you own.",
    version: "",        // e.g. "1.0.0"
    released: "",       // e.g. "2026-12-01"
    size: "",           // e.g. "48 MB"
    notes: [],          // changelog lines for this version, e.g. ["First release"]
    previous: []        // older versions, newest first: [{ version: "0.9.0", released: "2026-11-20", notes: ["..."] }]
};

/* Macros. status: "available" | "development" | "soon" | "updating".
   Leave any field empty ("" or []) and the card shows "To be announced". Nothing is invented for you. */
const MACROS = [
    { name: "Skeleton Farm", icon: "icon-skeleton.svg", status: "soon",
      description: "Automated skeleton farming macro.", edition: "", version: "", features: [], price: "" },
    { name: "Base Hunter", icon: "icon-base.svg", status: "soon",
      description: "A macro for automated exploration and base discovery.", edition: "", version: "", features: [], price: "" }
];
/* ======================================================== */

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
const STATUS = { available: "Available", development: "In development", soon: "Coming soon", updating: "Updating" };
const TBA = "To be announced";

/* ---------- Discord buttons: link when set, honest "pending" when not ---------- */
function setupDiscord() {
    document.querySelectorAll("[data-discord]").forEach((el) => {
        if (el.dataset.done) return; el.dataset.done = "1";        // safe to call more than once
        // data-discord="hide": hidden until a link exists. Otherwise it becomes a disabled "pending" button.
        if (DISCORD_URL) { el.href = DISCORD_URL; el.target = "_blank"; el.rel = "noopener"; el.hidden = false; return; }
        if (el.dataset.discord === "hide") { el.hidden = true; return; }
        el.removeAttribute("href"); el.setAttribute("aria-disabled", "true"); el.classList.add("btn-pending");
        el.dataset.label = el.textContent; el.textContent = "Discord link pending";
        el.addEventListener("click", (e) => e.preventDefault());
    });
}

/* ---------- macro cards (Home = featured, Macros page = all) ---------- */
function macroCard(m) {
    const facts = [
        ["Edition", m.edition || TBA],
        ["Version", m.version || TBA],
        ["Access", "Paid macro. Needs a license key"]
    ].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    const feats = (m.features && m.features.length)
        ? `<ul class="mc-features">${m.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`
        : `<p class="mc-note">Feature list to be announced.</p>`;
    const action = m.status === "available"
        ? `<a class="btn btn-gold btn-small" data-discord href="#">Buy on Discord</a>`
        : `<span class="btn btn-small btn-pending" role="img" aria-label="${esc(STATUS[m.status] || "Not available")}, not available yet">Not available yet</span>`;
    return `<article class="sticker card macro-card">
        <div class="mc-top">
            <img class="mc-icon" src="${esc(m.icon || "skull.svg")}" alt="" width="64" height="64">
            <div><h3>${esc(m.name)}</h3><span class="status st-${esc(m.status)}">${esc(STATUS[m.status] || "Coming soon")}</span></div>
        </div>
        <p class="mc-desc">${esc(m.description || "")}</p>
        <dl class="mc-facts">${facts}</dl>
        ${feats}
        <div class="mc-action">${m.price ? `<strong class="mc-price">${esc(m.price)}</strong>` : `<span class="mc-price tba">Price ${TBA.toLowerCase()}</span>`}${action}</div>
    </article>`;
}
function renderMacros() {
    document.querySelectorAll("[data-macros]").forEach((box) => {
        const featured = box.dataset.macros === "featured";
        const released = MACROS.filter((m) => m.status === "available").length;
        const list = featured ? MACROS.slice(0, 2) : MACROS;
        let html = "";
        if (!featured && !released) {
            html += `<div class="sticker empty-state">
                <img src="skull.svg" alt="" width="128" height="128">
                <h3>No macros yet</h3>
                <p>Nothing is released right now. The macros below are planned, and none of them can be bought yet.</p>
            </div>`;
        }
        if (list.length) html += `<div class="macro-grid">${list.map(macroCard).join("")}</div>`;
        if (featured && !released) html += `<p class="mc-foot">None of these are released yet.</p>`;
        box.innerHTML = html;
    });
    setupDiscord();
}

/* ---------- downloads page: free dashboard release center ---------- */
function fmtDate(iso) {
    const d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}
function notesHtml(notes) {
    return notes && notes.length ? `<ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : `<p class="mc-note">No notes for this version.</p>`;
}
function renderRelease() {
    const box = $("release");
    if (!box) return;
    const ready = !!APP.version;
    const facts = [["Version", APP.version || "Pending"], ["Released", APP.released ? fmtDate(APP.released) : "Pending"], ["File size", APP.size || "Pending"]]
        .map(([k, v]) => `<div><span>${k}</span><strong>${esc(v)}</strong></div>`).join("");
    box.innerHTML = `<div class="rel-top">
            <div>
                <h3>${esc(APP.name)}</h3>
                <p>${esc(APP.description)}</p>
                <span class="status ${ready ? "st-available" : "st-soon"}">${ready ? "Free" : "Free, release pending"}</span>
            </div>
            <a class="btn btn-gold dl-btn" data-discord href="#" data-pending-text="Download on Discord">Download on Discord</a>
        </div>
        <div class="rel-facts">${facts}</div>
        <p class="dl-note">Downloads are shared in our Discord, so you can ask for help the moment something goes wrong. ${ready ? "" : "The first release isn&rsquo;t published yet."}</p>`;
    const log = $("changelog");
    if (log) log.innerHTML = ready ? notesHtml(APP.notes) : `<p class="mc-note">The changelog appears here once the first version is released.</p>`;
    const prev = $("previous");
    if (prev) prev.innerHTML = APP.previous && APP.previous.length
        ? APP.previous.map((p) => `<li><div><h4>Version ${esc(p.version)}</h4><span>${p.released ? esc(fmtDate(p.released)) : ""}</span></div>${notesHtml(p.notes)}</li>`).join("")
        : `<li class="empty-line">No previous versions yet.</li>`;
}

/* ---------- small interactions ---------- */
function setupFeedback() {
    document.addEventListener("click", (e) => {
        const b = e.target.closest("a.dl-btn[href]:not([aria-disabled])");
        if (!b || b.dataset.busy) return;
        const old = b.textContent; b.dataset.busy = "1"; b.textContent = "Opening Discord…";
        setTimeout(() => { b.textContent = old; delete b.dataset.busy; }, 2500);
    });
}
function setupReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
    setTimeout(() => els.forEach((e) => e.classList.add("in")), 2500);   // never leave content hidden
}

/* ---------- logo floats toward the mouse ---------- */
let floatOn = false;
function setupFloat() {
    if (floatOn || matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    floatOn = true;
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const step = () => {
        const art = document.querySelector(".hero-art");   // looked up each frame, so it survives page swaps
        x += (tx - x) * 0.07; y += (ty - y) * 0.07;           // eased, so it drifts instead of snapping
        if (art) art.style.transform = `translate3d(${(x * 9).toFixed(1)}px, ${(y * 7).toFixed(1)}px, 0) rotate(${(x * 1.5).toFixed(2)}deg)`;
        if (Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002) requestAnimationFrame(step); else running = false;
    };
    const go = () => { if (!running) { running = true; requestAnimationFrame(step); } };
    addEventListener("pointermove", (e) => {
        tx = Math.max(-1, Math.min(1, (e.clientX - innerWidth / 2) / (innerWidth / 2)));
        ty = Math.max(-1, Math.min(1, (e.clientY - innerHeight / 2) / (innerHeight / 2)));
        go();
    }, { passive: true });
    document.addEventListener("mouseleave", () => { tx = 0; ty = 0; go(); });
}

/* ---------- background music (YouTube, audio only) ----------
   Browsers block sound until the visitor interacts, so it starts on their first click or key press.
   The mute choice and playback position are remembered between pages. */
const MUSIC_ID = "624MNs8Bqy8";
function setupMusic() {
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    };
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "music-btn";
    const ICON_ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
    const ICON_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>';
    let muted = store.get("de_muted") === "1";
    let player = null, ready = false, started = false, failed = false;

    function paint() {
        btn.innerHTML = muted ? ICON_OFF : ICON_ON;
        btn.setAttribute("aria-label", muted ? "Unmute music" : "Mute music");
        btn.title = muted ? "Unmute music" : "Mute music";
        btn.classList.toggle("is-muted", muted);
    }
    paint();
    document.body.appendChild(btn);

    const holder = document.createElement("div");
    holder.className = "music-holder"; holder.setAttribute("aria-hidden", "true");
    holder.innerHTML = '<div id="music-player"></div>';
    document.body.appendChild(holder);

    function apply() {
        if (!ready || !player) return;
        try {
            if (muted) player.pauseVideo(); else { player.setVolume(35); player.playVideo(); }
        } catch (e) {}
    }
    function load() {
        if (started) return;
        started = true;
        window.onYouTubeIframeAPIReady = () => {
            const t = parseFloat(store.get("de_music_t") || "0") || 0;
            player = new YT.Player("music-player", {
                width: "200", height: "200", videoId: MUSIC_ID,
                playerVars: { controls: 0, loop: 1, playlist: MUSIC_ID, playsinline: 1, rel: 0, start: Math.floor(t) },
                events: {
                    onReady() { ready = true; apply(); },
                    onError() { failed = true; btn.hidden = true; },
                    onStateChange(e) {
                        if (e.data === 1) {
                            clearInterval(setupMusic.timer);
                            setupMusic.timer = setInterval(() => {
                                try { store.set("de_music_t", String(Math.floor(player.getCurrentTime()))); } catch (er) {}
                            }, 1000);
                        }
                    }
                }
            });
        };
        const s = document.createElement("script");
        s.src = "https://www.youtube.com/iframe_api";
        s.onerror = () => { failed = true; btn.hidden = true; };
        document.head.appendChild(s);
    }

    btn.addEventListener("click", () => {
        if (!started && !muted) { load(); return; }   // first press just starts the music
        muted = !muted; store.set("de_muted", muted ? "1" : "0"); paint();
        if (!started) { if (!muted) load(); } else apply();
    });
    // first click, tap or key press anywhere starts the music (unless it was muted before)
    const first = (e) => {
        if (btn.contains(e.target)) return;
        removeEventListener("pointerdown", first, true);
        removeEventListener("keydown", first, true);
        if (!muted) load();
    };
    addEventListener("pointerdown", first, true);
    addEventListener("keydown", first, true);
}

/* ---------- page swaps: links load the next page in place, so the music never restarts ---------- */
function initPage() {
    renderMacros(); renderRelease(); setupFloat(); setupDiscord(); setupReveal();
}
function setupNav() {
    const cache = {};
    const sameSite = (a) => a.origin === location.origin && /(^\/$|\.html$|\/$)/.test(a.pathname);
    async function swap(url, push) {
        try {
            let html = cache[url.pathname];
            if (!html) {
                const r = await fetch(url.pathname, { credentials: "same-origin" });
                if (!r.ok) throw new Error(r.status);
                html = cache[url.pathname] = await r.text();
            }
            const doc = new DOMParser().parseFromString(html, "text/html");
            const nextMain = doc.querySelector("main"), main = document.querySelector("main");
            if (!nextMain || !main) throw new Error("no main");
            const apply = () => {
                main.innerHTML = nextMain.innerHTML;
                document.title = doc.title;
                document.querySelectorAll(".top nav a").forEach((a) => {
                    const here = new URL(a.href, location.href).pathname.replace(/\/$/, "/index.html") === url.pathname.replace(/\/$/, "/index.html");
                    if (here) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
                });
                if (push) history.pushState({}, "", url.pathname + url.hash);
                initPage();
                const t = url.hash && document.querySelector(url.hash);
                if (t) t.scrollIntoView(); else scrollTo(0, 0);
            };
            if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply); else apply();
        } catch (err) { location.href = url.href; }   // anything odd: fall back to a normal page load
    }
    document.addEventListener("click", (e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest("a[href]");
        if (!a || a.target || a.hasAttribute("download") || !sameSite(a)) return;
        const url = new URL(a.href);
        if (url.pathname === location.pathname && url.hash) return;   // in-page anchor: let the browser scroll
        e.preventDefault();
        swap(url, true);
    });
    addEventListener("popstate", () => swap(new URL(location.href), false));
}

initPage();
setupFeedback();
setupNav();
setupMusic();
