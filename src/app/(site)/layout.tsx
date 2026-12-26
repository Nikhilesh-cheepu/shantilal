import { JsonLd } from "@/components/ui/json-ld";
import { LanguageSheet } from "@/components/layout/language-switcher";
import { MobileActionBar } from "@/components/layout/mobile-action-bar";
import { Motion } from "@/components/layout/motion";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { hospitalSchema, websiteSchema } from "@/lib/schema";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-obsidian px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <MobileActionBar />
      <LanguageSheet />
      <Motion />
      <JsonLd data={[hospitalSchema(), websiteSchema()]} />
    </>
  );
}
