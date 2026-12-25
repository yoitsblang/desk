// Alerts from the Intel Desk app. The PC sends them already encrypted for this phone; this file only shows them and opens the right page.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const BUZZ = [undefined, [180, 90, 180], [400, 120, 400, 120, 700]], COLORS = ["red", "orange", "yellow", "blue", "green", "purple"];
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch {}
  const c = COLORS.includes(d.c) ? d.c : "purple", s = +d.s || 0, web = x => typeof x === "string" && x.startsWith("https://") ? x : undefined;
  const o = {body: d.b || "Tap to open the desk.", icon: `n/${c}.png`, badge: "n/badge.png", image: web(d.m), tag: d.i || "desk", timestamp: d.ts || Date.now(), silent: s === 0, requireInteraction: s === 2, data: {u: web(d.u), g: d.g || ""}};
  if (s) o.vibrate = BUZZ[s]; if (o.data.u) o.actions = [{action: "read", title: d.l || "Read it"}];
  // the receipt lets the PC know this phone really shows alerts
  const seen = () => /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(d.r || "") && /^[0-9a-f]{16}$/.test(d.i || "") ? fetch(`${d.r}/api/got/${d.i}`, {mode: "no-cors", cache: "no-store", referrerPolicy: "no-referrer"}).catch(() => {}) : null;
  e.waitUntil(self.registration.showNotification(d.t || "Intel Desk", o).then(seen));
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); const {u, g} = e.notification.data || {};
  e.waitUntil((async () => {
    if (e.action === "read" && u) return self.clients.openWindow(u);
    const w = (await self.clients.matchAll({type: "window", includeUncontrolled: true})).find(x => new URL(x.url).pathname.startsWith("/desk/"));
    if (w) { try { await w.focus(); w.postMessage({go: g || ""}); return; } catch {} }
    return self.clients.openWindow("/desk/" + (g ? "#go=" + encodeURIComponent(g) : ""));
  })());
});
