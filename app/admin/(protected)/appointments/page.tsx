import { requireUser } from "@/lib/supabase/auth";
import AppointmentList from "./AppointmentList";
import { PageHeader } from "../_ui";

export const metadata = { title: "Appointments" };

type Appointment = {
  id: number;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  preferred_date: string | null;
  reason: string | null;
  details: string | null;
  created_at: string;
};

export default async function AppointmentsPage() {
  const { supabase } = await requireUser();

  let appointments: Appointment[] = [];
  let hasError = false;

  try {
    const { data, error } = await supabase
      .from("appointment_requests")
      .select("id, full_name, email, phone, preferred_date, reason, details, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      hasError = true;
    } else {
      appointments = (data ?? []) as Appointment[];
    }
  } catch {
    hasError = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointment Requests"
        description="Patients who filled in the form on your website. Click a request to see full details, then call or email the patient to confirm a time."
      />
      <AppointmentList initialAppointments={appointments} hasError={hasError} />
    </div>
  );
}
