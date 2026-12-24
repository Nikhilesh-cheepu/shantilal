import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { DEPT, openAccess, type AreaKey } from "@/lib/staff/departments";
import { cn } from "@/lib/utils";
import { PeoplePicker } from "./people-picker";

export const metadata = { title: "Who are you?" };

type Props = { params: Promise<{ role: string }> };

async function Enter({ params }: Props) {
  const { role: slug } = await params;
  const area = slug.toUpperCase() as AreaKey;
  if (!(area in DEPT)) notFound();
  const d = DEPT[area];
  const role = d.role;
  if (!openAccess() && role !== "ADMIN") redirect("/staff");
  const open = openAccess() && role !== "ADMIN";
  const people = await db.staff.findMany({
    where: { role, active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, department: true, credential: true },
  });

  return (
    <main className="min-h-dvh bg-[#F7F5EF]" style={{ ["--dept" as string]: d.color, ["--dept-deep" as string]: d.deep }}>
      <div className={cn("pt-safe bg-gradient-to-br text-white", d.gradient)}>
        <div className="px-safe mx-auto max-w-6xl pb-8 pt-4 short:pb-4">
          <Link
            href="/staff"
            className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold text-white/85 hover:text-white"
          >
            <ArrowLeft className="size-4" /> All counters
          </Link>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl short:mt-0 short:text-2xl">
            {role === "DOCTOR" ? "Which doctor are you?" : `${d.label} — who's on duty?`}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-white/80">
            {open ? (
              <>
                <Sparkles className="size-4" /> Test mode — tap your name to enter.
              </>
            ) : (
              "Tap your name, then enter your PIN."
            )}
          </p>
        </div>
      </div>
      <div className="px-safe mx-auto max-w-6xl py-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
        {people.length ? (
          <PeoplePicker area={area} people={people} open={open} searchable={people.length > 8} />
        ) : (
          <p className="rounded-3xl border border-dashed border-line bg-white p-10 text-center text-muted">
            No active {d.label.toLowerCase()} accounts. Ask the admin to add one.
          </p>
        )}
      </div>
    </main>
  );
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F7F5EF]" />}>
      <Enter {...props} />
    </Suspense>
  );
}
