export const APPOINTMENT_REASONS = [
  { value: "general", label: "General Consultation" },
  { value: "followup", label: "Follow-up Visit" },
  { value: "acute", label: "Acute Illness" },
  { value: "preventive", label: "Preventive Screening" },
] as const;

export type AppointmentReason = (typeof APPOINTMENT_REASONS)[number]["value"];

export function reasonLabel(value?: string | null) {
  return APPOINTMENT_REASONS.find((r) => r.value === value)?.label ?? value ?? "General";
}

export type AppointmentRequest = {
  name: string;
  email: string;
  phone: string;
  preferredDate?: string;
  reason?: string;
  message?: string;
  consent?: boolean;
};
