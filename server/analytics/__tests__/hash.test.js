import test from "node:test";
import assert from "node:assert/strict";

import {
  _resetPageviewRateLimitForTests,
  analyticsEnabled,
  checkPageviewRateLimit,
  chileDay,
  deviceFromUserAgent,
  isBotUserAgent,
  isDoNotTrack,
  normalizePage,
  referrerHost,
  sessionHash,
  visitorHash,
} from "../hash.js";

const SALT = "s".repeat(48);

test("el visitante diario es estable dentro del día y cambia al siguiente", () => {
  const morning = new Date("2026-12-07T04:00:00Z");
  const evening = new Date("2026-12-08T02:00:00Z");
  const next = new Date("2026-12-08T04:00:00Z");
  const a = visitorHash({ ip: "1.2.3.4", userAgent: "UA", now: morning, salt: SALT });
  const b = visitorHash({ ip: "1.2.3.4", userAgent: "UA", now: evening, salt: SALT });
  const c = visitorHash({ ip: "1.2.3.4", userAgent: "UA", now: next, salt: SALT });
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.length, 16);
  assert.ok(!a.includes("1.2.3.4"));
});

test("sin sal o sin IP no genera visitante", () => {
  assert.equal(visitorHash({ ip: "1.2.3.4", salt: "" }), null);
  assert.equal(visitorHash({ ip: "", salt: SALT }), null);
});

test("chileDay usa la fecha local de Chile", () => {
  assert.equal(chileDay(new Date("2026-12-07T02:00:00Z")), "2026-12-06");
  assert.equal(chileDay(new Date("2026-12-07T04:00:00Z")), "2026-12-07");
});

test("la sesión se hashea y no se guarda en claro", () => {
  const hash = sessionHash({ session: "session-123", salt: SALT });
  assert.equal(hash.length, 16);
  assert.ok(!hash.includes("session-123"));
  assert.equal(sessionHash({ session: "session-123", salt: "" }), null);
});

test("dispositivo y bot se clasifican sin guardar el user-agent", () => {
  assert.equal(deviceFromUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)"), "mobile");
  assert.equal(deviceFromUserAgent("Mozilla/5.0 (iPad; CPU OS 17_0)"), "tablet");
  assert.equal(deviceFromUserAgent("Mozilla/5.0 (X11; Linux x86_64)"), "desktop");
  assert.equal(isBotUserAgent("Googlebot/2.1"), true);
  assert.equal(deviceFromUserAgent("Googlebot/2.1"), "bot");
});

test("referrer devuelve solo el host y página se normaliza", () => {
  assert.equal(referrerHost("https://example.cl/visor?x=1"), "example.cl");
  assert.equal(referrerHost("no-es-url"), null);
  assert.equal(normalizePage("/visor/?x=1"), "/visor");
  assert.equal(normalizePage("/admin.html"), null);
  assert.equal(normalizePage("/api/chat"), null);
  assert.equal(normalizePage("/"), "/");
});

test("flags y DNT", () => {
  assert.equal(analyticsEnabled({ ANALYTICS_ENABLED: "1" }), true);
  assert.equal(analyticsEnabled({ ANALYTICS_ENABLED: "0" }), false);
  assert.equal(isDoNotTrack("1"), true);
  assert.equal(isDoNotTrack("0"), false);
});

test("el rate limit del pageview corta después del máximo", () => {
  _resetPageviewRateLimitForTests();
  const now = 1_760_000_000_000;
  for (let i = 0; i < 120; i += 1) {
    assert.equal(checkPageviewRateLimit("visitor", now + i), true);
  }
  assert.equal(checkPageviewRateLimit("visitor", now + 121), false);
});
