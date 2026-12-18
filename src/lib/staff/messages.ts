import { site } from "@/config/site";
import { rupees } from "./money";

type Lang = "EN" | "TE" | "HI";

const HELLO: Record<Lang, string> = { EN: "Hello", TE: "నమస్కారం", HI: "नमस्ते" };
const OPEN: Record<Lang, string> = {
  EN: "Open this link to see it:",
  TE: "ఈ లింక్ తెరిచి చూడండి:",
  HI: "देखने के लिए यह लिंक खोलें:",
};

function wrap(lang: Lang, name: string, body: string, url: string) {
  const first = name.split(" ")[0];
  const lines = [`${HELLO[lang]} ${first},`, body, "", `${OPEN.EN}${lang !== "EN" ? ` / ${OPEN[lang]}` : ""}`, url, "", `— ${site.name}, ${site.phone.display}`];
  return lines.join("\n");
}

export function visitMessage(lang: Lang, name: string, doctor: string, url: string) {
  return wrap(lang, name, `Your prescription from ${doctor} is ready.`, url);
}

export function billMessage(lang: Lang, name: string, number: string, total: number, url: string) {
  return wrap(lang, name, `Your bill ${number} for ${rupees(total)} from ${site.name}.`, url);
}

export function resultMessage(lang: Lang, name: string, test: string, url: string) {
  return wrap(lang, name, `Your ${test} report is ready.`, url);
}

export function dischargeMessage(lang: Lang, name: string, url: string) {
  return wrap(lang, name, "Your discharge summary is ready. Please follow the advice and medicines in it.", url);
}

export function slipMessage(lang: Lang, name: string, token: number, doctor: string, uhid: string, url: string) {
  return wrap(lang, name, `Your token is ${token} for ${doctor}. Hospital ID: ${uhid}. Your prescription will appear at this link after the consultation.`, url);
}
