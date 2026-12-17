import { Plus } from "lucide-react";
import type { Faq } from "@/data/departments";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-paper">
      {faqs.map((f) => (
        <details key={f.q} className="group p-6 sm:p-7">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left text-lg font-bold tracking-tight [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="mt-1 size-5 shrink-0 text-muted transition group-open:rotate-45" aria-hidden />
          </summary>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
