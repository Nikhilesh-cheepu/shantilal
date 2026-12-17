import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DeptIcon } from "@/components/ui/dept-icon";
import type { IconName } from "@/data/departments";

type Props = {
  href: string;
  title: string;
  blurb: string;
  icon: IconName;
  meta?: string;
};

export function DepartmentCard({ href, title, blurb, icon, meta }: Props) {
  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col rounded-3xl border border-line bg-paper p-7 transition duration-300 [transform-style:preserve-3d] hover:-translate-y-1.5 hover:border-ink/25 hover:shadow-[0_28px_60px_-28px_rgba(10,13,20,0.35)]"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-alabaster text-trust transition group-hover:bg-trust group-hover:text-white">
        <DeptIcon name={icon} className="size-6" />
      </span>
      <h3 className="mt-6 text-xl font-extrabold tracking-tight">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{blurb}</p>
      <div className="mt-6 flex items-center justify-between">
        <span className="font-mono text-[0.68rem] font-bold uppercase tracking-widest text-muted">{meta}</span>
        <ArrowUpRight className="size-5 text-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" aria-hidden />
      </div>
    </Link>
  );
}
