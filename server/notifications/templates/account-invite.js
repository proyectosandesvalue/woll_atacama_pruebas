import { escapeHtml, layout } from "../render.js";

/**
 * Invitación para que un usuario nuevo defina su contraseña.
 *
 * @param {{ link: string, minutes?: number, appName?: string }} data
 * @returns {{ subject: string, text: string, html: string }}
 */
export function accountInviteTemplate({
  link,
  minutes = 30,
  appName = "WOLL Atacama",
}) {
  const subject = `${appName}: activa tu cuenta del panel`;
  const text = [
    `Se creó tu acceso al panel de ${appName}.`,
    `Abre este enlace para definir tu contraseña (vence en ${minutes} minutos y se usa una sola vez):`,
    link,
    "Si no esperabas este correo, ignóralo y avisa al owner del panel.",
  ].join("\n");

  const html = layout({
    appName,
    title: subject,
    bodyHtml: [
      `<p>Se creó tu acceso al panel de ${escapeHtml(appName)}.</p>`,
      `<p><a href="${escapeHtml(link)}" style="display:inline-block;background:#1f4e79;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Definir contraseña</a></p>`,
      `<p style="color:#52606d">El enlace vence en ${minutes} minutos y se usa una sola vez.</p>`,
      `<p>Si no esperabas este correo, ignóralo y avisa al owner del panel.</p>`,
    ].join(""),
  });

  return { subject, text, html };
}
