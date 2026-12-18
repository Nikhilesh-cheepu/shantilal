import type { VisitStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const STYLE: Record<VisitStatus, [string, string]> = {
  WAITING: ["Waiting", "bg-amber-100 text-amber-800"],
  IN_CONSULT: ["With doctor", "bg-blue-100 text-blue-800"],
  COMPLETED: ["At pharmacy", "bg-violet-100 text-violet-800"],
  DISPENSED: ["Done", "bg-emerald-100 text-emerald-800"],
  CANCELLED: ["Cancelled", "bg-zinc-100 text-zinc-500"],
};

export function StatusBadge({ status }: { status: VisitStatus }) {
  const [label, cls] = STYLE[status];
  return (
    <span
      className={cn(
        "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold",
        cls,
      )}
    >
      {label}
    </span>
  );
}
