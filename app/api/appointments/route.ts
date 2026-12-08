import { NextResponse, after } from "next/server";
import { sendAppointmentAlert } from "@/lib/notify";
import { createServerSupabase, createServiceSupabase } from "@/lib/supabase/server";
import {
  APPOINTMENT_REASONS,
  type AppointmentReason,
  type AppointmentRequest,
} from "@/lib/types/appointments";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Digits plus common phone punctuation; 7–15 digits total (E.164 max is 15).
const phoneCharsRegex = /^\+?[0-9\s\-().]+$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const LIMITS = { name: 120, email: 254, phone: 30, message: 2000 };

function bad(message: string, field?: string) {
  return NextResponse.json({ error: message, field }, { status: 400 });
}

function todayISO() {
  // Clinic is in Nepal; compare against Nepal's calendar day so "today" is accepted there.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
}

export async function POST(request: Request) {
  let payload: AppointmentRequest & { website?: string };

  try {
    payload = (await request.json()) as AppointmentRequest & { website?: string };
  } catch {
    return bad("Invalid request. Please refresh the page and try again.");
  }

  if (!payload || typeof payload !== "object") {
    return bad("Invalid request. Please refresh the page and try again.");
  }

  // Honeypot: real users never see or fill this field. Pretend success for bots.
  if (typeof payload.website === "string" && payload.website.trim() !== "") {
    return NextResponse.json({ success: true }, { status: 200 });
  }

  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const name = str(payload.name);
  const email = str(payload.email);
  const phone = str(payload.phone);
  const preferredDate = str(payload.preferredDate);
  const reason = str(payload.reason);
  const message = str(payload.message);

  if (!name) return bad("Please enter your full name.", "name");
  if (name.length > LIMITS.name) return bad("Name is too long.", "name");

  if (!email) return bad("Please enter your email address.", "email");
  if (email.length > LIMITS.email || !emailRegex.test(email)) {
    return bad("Please enter a valid email address.", "email");
  }

  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone) return bad("Please enter your phone number.", "phone");
  if (
    phone.length > LIMITS.phone ||
    !phoneCharsRegex.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    return bad("Please enter a valid phone number.", "phone");
  }

  if (preferredDate) {
    if (!dateRegex.test(preferredDate) || Number.isNaN(Date.parse(preferredDate))) {
      return bad("Please choose a valid date.", "date");
    }
    if (preferredDate < todayISO()) {
      return bad("Preferred date cannot be in the past.", "date");
    }
  }

  if (!reason) return bad("Please select a reason for your visit.", "reason");
  if (!APPOINTMENT_REASONS.some((r) => r.value === reason)) {
    return bad("Please select a valid reason for your visit.", "reason");
  }

  if (payload.consent !== true) {
    return bad("Please agree to the Privacy Policy so we can process your request.", "consent");
  }

  if (message.length > LIMITS.message) {
    return bad(`Additional details must be under ${LIMITS.message} characters.`, "message");
  }

  const row = {
    full_name: name,
    email: email.toLowerCase(),
    phone,
    preferred_date: preferredDate || null,
    reason: reason as AppointmentReason,
    details: message || null,
  };

  try {
    // Prefer the service-role client (bypasses RLS) when the key is configured;
    // otherwise insert as the public role, which requires the "anyone can insert"
    // RLS policy from supabase/schema.sql.
    const supabase = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createServiceSupabase()
      : await createServerSupabase();

    // Note: no .select() after insert — the public role can insert but not read rows back.
    const { error } = await supabase.from("appointment_requests").insert(row);

    if (error) {
      console.error("[appointments] Supabase insert failed:", error.code, error.message, error.details ?? "");
      return NextResponse.json(
        { error: "We couldn't submit your request right now. Please call us or try again shortly." },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("[appointments] Unexpected error:", err);
    return NextResponse.json(
      { error: "We couldn't submit your request right now. Please call us or try again shortly." },
      { status: 500 }
    );
  }

  // Email the doctor after the response is sent, so the patient never waits on email
  // and an email problem can never make a saved request look like it failed.
  after(() => sendAppointmentAlert(row));

  return NextResponse.json({ success: true }, { status: 201 });
}
