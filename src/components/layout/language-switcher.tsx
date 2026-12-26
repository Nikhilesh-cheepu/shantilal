"use client";

import { Check, Globe, X } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "en", native: "English", english: "English", short: "EN" },
  { code: "te", native: "తెలుగు", english: "Telugu", short: "తె" },
  { code: "hi", native: "हिन्दी", english: "Hindi", short: "हि" },
] as const;

type Lang = (typeof LANGUAGES)[number]["code"];

const CHOSEN_KEY = "sh-lang-chosen";
const OPEN_EVENT = "sh:open-language";
const CHANGE_EVENT = "sh:language-changed";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: new (options: Record<string, unknown>, elementId: string) => unknown;
      };
    };
  }
}

/** Google's free website translator reads the target language from the `googtrans` cookie (`/en/te`). */
function readLang(): Lang {
  const code = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/;]*\/([^;]+)/)?.[1];
  return code === "te" || code === "hi" ? code : "en";
}

function writeLang(lang: Lang) {
  // Google may also set the cookie on the parent domain, so clear every variant before writing.
  const host = location.hostname;
  for (const domain of ["", `; domain=${host}`, `; domain=.${host.replace(/^www\./, "")}`]) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
  }
  if (lang !== "en") document.cookie = `googtrans=/en/${lang}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * The translator rewrites text nodes behind React's back; without this, React throws when it later
 * removes or moves a node the translator already replaced.
 */
function patchDomForTranslation() {
  const proto = Node.prototype as Node & { __translatePatched?: boolean };
  if (proto.__translatePatched) return;
  proto.__translatePatched = true;

  const removeChild = proto.removeChild;
  proto.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child) as T;
  };
  const insertBefore = proto.insertBefore;
  proto.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return node;
    return insertBefore.call(this, node, ref) as T;
  };
}

function loadTranslator() {
  if (document.getElementById("google-translate-script")) return;
  patchDomForTranslation();

  const holder = document.createElement("div");
  holder.id = "google_translate_element";
  holder.hidden = true;
  document.body.appendChild(holder);

  window.googleTranslateElementInit = () => {
    const TranslateElement = window.google?.translate?.TranslateElement;
    if (TranslateElement) {
      new TranslateElement({ pageLanguage: "en", includedLanguages: "en,te,hi", autoDisplay: false }, holder.id);
    }
  };
  const script = document.createElement("script");
  script.id = "google-translate-script";
  script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  script.async = true;
  document.body.appendChild(script);
}

function applyLang(lang: Lang) {
  const previous = readLang();
  writeLang(lang);
  localStorage.setItem(CHOSEN_KEY, lang);
  window.dispatchEvent(new Event(CHANGE_EVENT));
  trackEvent("language_select", { language: lang });

  if (lang === previous) return;
  if (lang === "en") {
    location.reload();
    return;
  }
  const combo = document.querySelector<HTMLSelectElement>("select.goog-te-combo");
  if (combo) {
    combo.value = lang;
    combo.dispatchEvent(new Event("change"));
  } else {
    loadTranslator();
  }
}

function subscribeLang(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

function useLang(): Lang {
  return useSyncExternalStore(subscribeLang, readLang, () => "en");
}

export function openLanguageSheet() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * Slides up from the bottom on a visitor's first visit with English / Telugu / Hindi.
 * The translator script only loads once a non-English language is picked.
 */
export function LanguageSheet() {
  const lang = useLang();
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  const open = useCallback(() => {
    setMounted(true);
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  }, []);

  const close = useCallback(() => {
    setShown(false);
    setTimeout(() => setMounted(false), 300);
  }, []);

  useEffect(() => {
    if (readLang() !== "en") loadTranslator();

    window.addEventListener(OPEN_EVENT, open);
    const timer = localStorage.getItem(CHOSEN_KEY) ? undefined : window.setTimeout(open, 1500);
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        localStorage.setItem(CHOSEN_KEY, readLang());
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, close]);

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="language-sheet-title"
      translate="no"
      className={cn(
        "notranslate fixed inset-x-0 bottom-0 z-[70] transition-transform duration-300 ease-out motion-reduce:transition-none sm:bottom-6 sm:px-4",
        shown ? "translate-y-0" : "translate-y-[calc(100%+2rem)]",
      )}
    >
      <div className="mx-auto max-w-md rounded-t-3xl border border-line bg-white px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-16px_48px_-16px_rgba(15,23,42,0.45)] sm:rounded-3xl sm:pb-5">
        <span className="mx-auto block h-1 w-10 rounded-full bg-ink/15 sm:hidden" aria-hidden />
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-trust/10 text-trust">
              <Globe className="size-5" aria-hidden />
            </span>
            <div>
              <p id="language-sheet-title" className="font-bold leading-tight">
                Choose your language
              </p>
              <p className="text-sm text-muted">భాషను ఎంచుకోండి · भाषा चुनें</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.setItem(CHOSEN_KEY, lang);
              close();
            }}
            aria-label="Close"
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-ink/5"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {LANGUAGES.map((l) => {
            const active = l.code === lang;
            return (
              <button
                key={l.code}
                type="button"
                lang={l.code}
                aria-pressed={active}
                onClick={() => {
                  close();
                  applyLang(l.code);
                }}
                className={cn(
                  "relative flex min-h-16 flex-col items-center justify-center rounded-2xl border px-2 py-3 transition active:scale-[0.98]",
                  active ? "border-trust bg-trust/5 text-trust" : "border-line bg-alabaster hover:border-ink/25",
                )}
              >
                {active ? <Check className="absolute right-2 top-2 size-3.5" aria-hidden /> : null}
                <span className="text-lg font-bold leading-tight">{l.native}</span>
                {l.code !== "en" ? <span className="mt-0.5 text-xs text-muted">{l.english}</span> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Small button that reopens the language sheet (header and footer). */
export function LanguageButton({ className, withLabel }: { className?: string; withLabel?: boolean }) {
  const lang = useLang();
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  return (
    <button
      type="button"
      translate="no"
      onClick={openLanguageSheet}
      aria-label={`Language: ${current.english}. Change language`}
      className={cn("notranslate inline-flex items-center justify-center gap-1.5 font-semibold", className)}
    >
      <Globe className="size-4 shrink-0" aria-hidden />
      <span>{withLabel ? current.native : current.short}</span>
    </button>
  );
}
