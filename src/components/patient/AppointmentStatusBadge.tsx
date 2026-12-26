import { Badge } from "@/components/ui/badge";
import type { AppointmentStatus } from "@/types/api";

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending_approval: "Pending approval",
  confirmed: "Confirmed",
  declined: "Declined",
  expired: "Expired",
  cancelled_patient: "Cancelled by you",
  cancelled_provider: "Cancelled by provider",
  completed: "Completed",
  no_show: "No-show",
  rescheduled: "Rescheduled"
};

const STATUS_CLASSES: Record<AppointmentStatus, string> = {
  pending_approval: "border-amber-300 bg-amber-50 text-amber-800",
  confirmed: "border-emerald-300 bg-emerald-50 text-emerald-800",
  declined: "border-red-300 bg-red-50 text-red-800",
  expired: "border-neutral-300 bg-neutral-100 text-neutral-700",
  cancelled_patient: "border-neutral-300 bg-neutral-100 text-neutral-700",
  cancelled_provider: "border-neutral-300 bg-neutral-100 text-neutral-700",
  completed: "border-[var(--color-brand-300)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]",
  no_show: "border-red-300 bg-red-50 text-red-800",
  rescheduled: "border-neutral-300 bg-neutral-100 text-neutral-700"
};

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <Badge variant="outline" className={STATUS_CLASSES[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}
