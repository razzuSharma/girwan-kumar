import { reasonLabel } from "./types/appointments";
import { absoluteUrl, site } from "./site";

// Sends the doctor an email for each new appointment request, using Resend (https://resend.com).
//
// Environment variables:
//   RESEND_API_KEY          required to send anything (without it, alerts are skipped quietly)
//   APPOINTMENT_ALERT_EMAIL who receives alerts; comma-separate several (defaults to the doctor's email)
//   RESEND_FROM             sender, e.g. "Clinic Website <appointments@yourdomain.com>".
//                           Defaults to Resend's test sender, which can only deliver to the
//                           email address that owns the Resend account.

type AppointmentAlert = {
  full_name: string;
  email: string;
  phone: string;
  preferred_date: string | null;
  reason: string;
  details: string | null;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(value: string | null) {
  if (!value) return "No preference";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function buildEmail(a: AppointmentAlert) {
  const rows: [string, string][] = [
    ["Patient", a.full_name],
    ["Phone", a.phone],
    ["Email", a.email],
    ["Preferred date", formatDate(a.preferred_date)],
    ["Reason", reasonLabel(a.reason)],
  ];
  const adminUrl = absoluteUrl("/admin/appointments");
  const telHref = `tel:${a.phone.replace(/[^\d+]/g, "")}`;

  const html = `<!doctype html>
<html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0">
        <tr><td style="background:#0f9b8e;padding:20px 24px;color:#ffffff">
          <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.85">New appointment request</div>
          <div style="font-size:22px;font-weight:bold;margin-top:4px">${escapeHtml(a.full_name)}</div>
        </td></tr>
        <tr><td style="padding:20px 24px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
            ${rows
              .map(
                ([label, value]) => `<tr>
              <td style="padding:8px 0;color:#64748b;width:140px;vertical-align:top">${label}</td>
              <td style="padding:8px 0;font-weight:bold">${escapeHtml(value)}</td>
            </tr>`
              )
              .join("")}
          </table>
          ${
            a.details
              ? `<div style="margin-top:16px;padding:14px 16px;background:#f0fdfa;border-left:4px solid #0f9b8e;border-radius:8px;font-size:14px;line-height:1.5;white-space:pre-wrap">${escapeHtml(a.details)}</div>`
              : ""
          }
          <div style="margin-top:24px">
            <a href="${telHref}" style="display:inline-block;background:#0f9b8e;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:bold;font-size:14px;margin:0 8px 8px 0">Call patient</a>
            <a href="${adminUrl}" style="display:inline-block;border:1px solid #0f9b8e;color:#0f9b8e;text-decoration:none;padding:11px 20px;border-radius:999px;font-weight:bold;font-size:14px">Open Doctor Portal</a>
          </div>
          <p style="margin-top:20px;font-size:12px;color:#94a3b8">Reply to this email to answer the patient directly. Sent by ${escapeHtml(site.name)}'s website.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = [
    `New appointment request from ${a.full_name}`,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    a.details ? `\nDetails:\n${a.details}` : "",
    "",
    `Doctor Portal: ${adminUrl}`,
  ].join("\n");

  return { html, text };
}

export async function sendAppointmentAlert(appointment: AppointmentAlert) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[appointments] RESEND_API_KEY not set; skipping email alert.");
    return;
  }

  const to = (process.env.APPOINTMENT_ALERT_EMAIL || site.email)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const from = process.env.RESEND_FROM || "Clinic Website <onboarding@resend.dev>";
  const { html, text } = buildEmail(appointment);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        reply_to: appointment.email,
        subject: `New appointment request: ${appointment.full_name} (${reasonLabel(appointment.reason)})`,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error(`[appointments] Email alert failed (${response.status}): ${body.slice(0, 300)}`);
    }
  } catch (err) {
    console.error("[appointments] Email alert error:", err);
  }
}
