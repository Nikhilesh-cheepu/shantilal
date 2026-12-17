import Link from "next/link";
import { DeptIcon } from "@/components/ui/dept-icon";
import type { IconName } from "@/data/departments";

export function DoctorCard({
  name,
  qualifications,
  role,
  icon,
  href,
  id,
}: {
  name: string;
  qualifications: string;
  role: string;
  icon: IconName;
  href?: string;
  id?: string;
}) {
  const initials = name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter((p) => /^[A-Za-z]/.test(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const body = (
    <>
      <div className="flex items-start justify-between">
        <span className="grid size-14 place-items-center rounded-2xl bg-obsidian font-mono text-lg font-bold text-white">
          {initials}
        </span>
        <span className="grid size-9 place-items-center rounded-full bg-alabaster text-trust">
          <DeptIcon name={icon} className="size-4" />
        </span>
      </div>
      <h3 className="mt-5 text-lg font-extrabold tracking-tight">{name}</h3>
      <p className="mt-1 font-mono text-xs font-semibold text-muted">{qualifications}</p>
      <p className="mt-4 text-sm font-semibold text-trust">{role}</p>
    </>
  );

  const cls = "block h-full rounded-3xl border border-line bg-paper p-6 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-28px_rgba(10,13,20,0.35)]";
  return href ? (
    <Link href={href} id={id} className={cls}>
      {body}
    </Link>
  ) : (
    <div id={id} className={`${cls} scroll-mt-28`}>
      {body}
    </div>
  );
}
