"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Paperclip } from "lucide-react";

export function UploadButton({
  patientId,
  visitId,
  labOrderId,
  admissionId,
  label = "Attach report or take photo",
}: {
  patientId: string;
  visitId?: string;
  labOrderId?: string;
  admissionId?: string;
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.set("file", file);
      fd.set("patientId", patientId);
      if (visitId) fd.set("visitId", visitId);
      if (labOrderId) fd.set("labOrderId", labOrderId);
      if (admissionId) fd.set("admissionId", admissionId);
      const res = await fetch("/staff/api/documents", {
        method: "POST",
        body: fd,
      });
      if (!res.ok)
        setError(
          (await res.json().catch(() => null))?.error ?? "Upload failed",
        );
    }
    setBusy(false);
    router.refresh();
  }

  return (
    <div>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white py-4 font-semibold text-muted hover:border-trust hover:text-trust">
        {busy ? (
          <Loader2 className="size-5 animate-spin" />
        ) : (
          <Paperclip className="size-5" />
        )}
        {busy ? "Uploading…" : label}
        <input
          type="file"
          accept="image/*,application/pdf"
          multiple
          className="sr-only"
          onChange={(e) => upload(e.target.files)}
        />
      </label>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
