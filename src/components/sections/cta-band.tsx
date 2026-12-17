import { CtaLink } from "@/components/ui/cta";

export function CtaBand({ title = "Need a doctor now?", text }: { title?: string; text?: string }) {
  return (
    <section className="bg-obsidian text-white">
      <div className="container-page flex flex-col gap-8 py-16 md:flex-row md:items-center md:justify-between">
        <div data-reveal>
          <h2 className="display text-3xl text-white sm:text-4xl">{title}</h2>
          <p className="mt-3 max-w-xl text-white/65">
            {text ?? "Call or message us — a real person answers, any hour. Walk-ins are always welcome."}
          </p>
        </div>
        <div data-reveal className="flex flex-col gap-3 sm:flex-row">
          <CtaLink kind="call" placement="cta_band" />
          <CtaLink kind="whatsapp" placement="cta_band" />
          <CtaLink kind="directions" placement="cta_band" variant="btn btn-ghost-light" />
        </div>
      </div>
    </section>
  );
}
