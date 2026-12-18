"use client";

import { Phone, MessageCircle, Navigation } from "lucide-react";
import type { ReactNode } from "react";
import { site, whatsappUrl } from "@/config/site";
import { trackConversion, type ConversionKind } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Kind = Exclude<ConversionKind, "appointment">;

const config: Record<Kind, { href: () => string; label: string; Icon: typeof Phone; external: boolean; style: string }> = {
  call: { href: () => `tel:${site.phone.tel}`, label: "Call Now", Icon: Phone, external: false, style: "btn-primary" },
  whatsapp: { href: () => whatsappUrl(), label: "WhatsApp", Icon: MessageCircle, external: true, style: "btn-whatsapp" },
  directions: {
    href: () => site.maps.directionsUrl,
    label: "Directions",
    Icon: Navigation,
    external: true,
    style: "btn-ghost",
  },
};

type Props = {
  kind: Kind;
  /** Where on the page the button lives — sent as `placement` to GA4. */
  placement: string;
  className?: string;
  /** Override default styling class (btn-primary etc). Pass "" for unstyled. */
  variant?: string;
  children?: ReactNode;
  iconOnly?: boolean;
  message?: string;
};

export function CtaLink({ kind, placement, className, variant, children, iconOnly, message }: Props) {
  const c = config[kind];
  const href = kind === "whatsapp" && message ? whatsappUrl(message) : c.href();
  const Icon = c.Icon;

  return (
    <a
      href={href}
      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={() => trackConversion(kind, { placement, page_path: window.location.pathname })}
      aria-label={iconOnly ? c.label : undefined}
      className={cn(variant === undefined ? `btn ${c.style}` : variant, className)}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {iconOnly ? null : (children ?? c.label)}
    </a>
  );
}

/** Plain text phone link with call tracking (footer, contact page). */
export function PhoneText({ placement, className }: { placement: string; className?: string }) {
  return (
    <a
      href={`tel:${site.phone.tel}`}
      onClick={() => trackConversion("call", { placement, page_path: window.location.pathname })}
      className={cn("inline-flex items-center pointer-coarse:min-h-11", className)}
    >
      {site.phone.display}
    </a>
  );
}
