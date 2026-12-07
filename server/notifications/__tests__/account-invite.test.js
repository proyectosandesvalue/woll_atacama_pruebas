import { test } from "node:test";
import assert from "node:assert/strict";

import { accountInviteTemplate } from "../templates/account-invite.js";

test("la invitación incluye el enlace y los minutos", () => {
  const message = accountInviteTemplate({
    link: "https://visor.example.cl/admin.html?reset=abc",
    minutes: 30,
    appName: "WOLL Atacama",
  });
  assert.match(message.subject, /activa tu cuenta/i);
  assert.match(message.text, /https:\/\/visor\.example\.cl\/admin\.html\?reset=abc/);
  assert.match(message.text, /30 minutos/);
  assert.match(message.html, /Definir contraseña/);
});

test("la invitación escapa el enlace en HTML", () => {
  const message = accountInviteTemplate({
    link: 'https://example.cl/?a="b"&c=<d>',
  });
  assert.ok(!message.html.includes('href="https://example.cl/?a="b"'));
  assert.match(message.html, /&quot;b&quot;/);
  assert.match(message.html, /&lt;d&gt;/);
});
