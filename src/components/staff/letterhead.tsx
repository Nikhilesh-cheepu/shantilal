import type { ReactNode } from "react";
import Image from "next/image";
import { FACILITIES, SPECIALITIES, printBrand } from "@/config/print";
import { site } from "@/config/site";
import logo from "../../../public/brand/shantilal-hospital-logo.png";

const address = `${site.address.line1}, ${site.address.area}, ${site.address.city} – ${site.address.postalCode}`;

/** Logo on the left, the document's own details (token, doctor, bill no.) on the right, contact strip underneath. */
export function Letterhead({ aside }: { aside?: ReactNode }) {
  return (
    <header>
      <div className="flex items-center justify-between gap-4">
        <Image src={logo} alt={printBrand.legalName} loading="eager" className="h-[16mm] w-auto shrink-0" />
        {aside ? <div className="min-w-0 text-right">{aside}</div> : null}
      </div>
      <div className="mt-2 h-[2.5px] rounded-full bg-gradient-to-r from-[#b5222b] via-[#f2b632] to-[#6f9a3a]" />
      <div className="mt-1.5 flex items-start justify-between gap-3 text-[9.5px] leading-snug text-black/75">
        <p className="min-w-0">
          {address}
          <br />
          For appointments <span className="font-semibold text-black">{printBrand.phones}</span> · {printBrand.website}
        </p>
        <p className="shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: printBrand.red }}>
          24 Hours Emergency
        </p>
      </div>
    </header>
  );
}

export function ServicesFooter() {
  return (
    <footer className="mt-4 border-t border-black/15 pt-2 text-[7.5px] leading-[1.45] text-black/65">
      <p>
        <span className="font-bold uppercase tracking-wider" style={{ color: printBrand.red }}>
          Services offered ·{" "}
        </span>
        {SPECIALITIES.join(" | ")}
      </p>
      <p className="mt-0.5">
        {FACILITIES.join(" | ")} · <span className="font-semibold text-black/80">All Health Checkups available</span>
      </p>
    </footer>
  );
}
