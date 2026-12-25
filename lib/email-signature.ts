import { primaryColors } from "./palette";

const textColor = primaryColors[0].value;

export type SignatureDetails = {
  email: string;
  name: string;
  phone: string;
  role: string;
  website: string;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function websiteHref(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** "+46 (0)70 123 45 67" dials +46701234567: the bracketed trunk zero is only for domestic calls. */
function telephoneHref(value: string) {
  const digits = value.replace(/\(0\)/g, "").replace(/\D/g, "");
  return value.trim().startsWith("+") ? `+${digits}` : digits;
}

/** Email clients ignore stylesheets and custom properties, so every style has to be written on its element. */
export function signatureHtml(details: SignatureDetails, imageSource: string) {
  const name = escapeHtml(details.name.trim());
  const role = escapeHtml(details.role.trim());
  const email = escapeHtml(details.email.trim());
  const phone = escapeHtml(details.phone.trim());
  const phoneHref = telephoneHref(details.phone);
  const website = escapeHtml(details.website.trim());
  const siteHref = escapeHtml(websiteHref(details.website));
  const contactStyle = `padding:0 0 3px 0;color:${textColor};font-size:12px;font-weight:400;letter-spacing:0;line-height:18px;`;
  const linkStyle = `color:${textColor};text-decoration:none;`;
  const contactRows = [
    email ? `<tr><td data-signature-field="email" style="${contactStyle}"><a href="mailto:${email}" style="${linkStyle}">${email}</a></td></tr>` : "",
    phone ? `<tr><td data-signature-field="phone" style="${contactStyle}"><a href="tel:${phoneHref}" style="${linkStyle}">${phone}</a></td></tr>` : "",
    website ? `<tr><td data-signature-field="website" style="padding:0;color:${textColor};font-size:12px;font-weight:400;letter-spacing:0;line-height:18px;"><a href="${siteHref}" style="${linkStyle}">${website}</a></td></tr>` : "",
  ].filter(Boolean).join("");

  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;color:${textColor};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <tr>
    <td style="padding:0 0 18px 0;">
      <img src="${imageSource}" alt="WOWEN" width="144" style="display:block;width:144px;height:auto;border:0;outline:none;text-decoration:none;" />
    </td>
  </tr>
  <tr>
    <td data-signature-field="name" style="padding:0;color:${textColor};font-size:12px;font-weight:600;letter-spacing:0;line-height:18px;">${name || "Your name"}</td>
  </tr>
  ${role ? `<tr><td data-signature-field="role" style="padding:2px 0 0 0;color:${textColor};font-size:12px;font-weight:500;letter-spacing:0;line-height:18px;">${role}</td></tr>` : ""}
  <tr><td height="16" style="height:16px;font-size:0;line-height:0;">&nbsp;</td></tr>
  ${contactRows}
</table>`;
}

export function signatureText(details: SignatureDetails) {
  return [details.name, details.role, details.email, details.phone, details.website]
    .map((value) => value.trim())
    .filter(Boolean)
    .join("\n");
}
