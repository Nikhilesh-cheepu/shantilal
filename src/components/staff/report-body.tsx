import { Fragment, type ReactNode } from "react";

function inline(text: string): ReactNode {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

/** Renders the small text format used by admin reports: "## Heading", "- bullet", "**bold**", blank-line paragraphs. */
export function ReportBody({ body }: { body: string }) {
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  let para: string[] = [];
  const flush = () => {
    if (bullets.length) {
      blocks.push(
        <ul key={blocks.length} className="my-2 list-disc space-y-1 pl-5">
          {bullets.map((b, i) => (
            <li key={i}>{inline(b)}</li>
          ))}
        </ul>,
      );
      bullets = [];
    }
    if (para.length) {
      blocks.push(
        <p key={blocks.length} className="my-2">
          {inline(para.join(" "))}
        </p>,
      );
      para = [];
    }
  };
  for (const raw of body.split("\n")) {
    const line = raw.trimEnd();
    if (line.startsWith("## ")) {
      flush();
      blocks.push(
        <h3 key={blocks.length} className="mt-5 text-base font-extrabold tracking-tight first:mt-0">
          {inline(line.slice(3))}
        </h3>,
      );
    } else if (/^\s*- /.test(line)) {
      if (para.length) flush();
      bullets.push(line.replace(/^\s*- /, ""));
    } else if (!line.trim()) {
      flush();
    } else {
      if (bullets.length) flush();
      para.push(line.trim());
    }
  }
  flush();
  return <div className="text-sm leading-relaxed">{blocks}</div>;
}
