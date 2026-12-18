import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/staff/share";
import { cn } from "@/lib/utils";

/** Opens WhatsApp with the message typed in; staff just press send. */
export function WhatsAppLink({
  phone,
  text,
  label = "WhatsApp",
  className,
}: {
  phone: string;
  text: string;
  label?: string;
  className?: string;
}) {
  return (
    <a
      href={whatsappUrl(phone, text)}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1ebe5b]",
        className,
      )}
    >
      <MessageCircle className="size-4" /> {label}
    </a>
  );
}
