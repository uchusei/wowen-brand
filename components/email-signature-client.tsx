"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pill, TextField } from "@wowen/design-system";
import { Check, Copy } from "@wowen/design-system/icons";
import { writeToClipboard } from "@/lib/clipboard";
import { signatureHtml, signatureText, type SignatureDetails } from "@/lib/email-signature";
import { emailSignatureImagePath, emailSignatureImageUrl } from "@/lib/site";
import { DownloadButton } from "./download-button";

const defaultDetails: SignatureDetails = {
  name: "Emma Hager",
  role: "WOWEN",
  email: "emma@wowen.se",
  phone: "",
  website: "wowen.se",
};

/** Recipients load the logo from the public site, so a copied signature only works while that file is online. */
function isPublicImageAvailable() {
  return new Promise<boolean>((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = emailSignatureImageUrl;
  });
}

export function EmailSignatureClient() {
  const [details, setDetails] = useState(defaultDetails);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const [isLogoMissing, setIsLogoMissing] = useState(false);
  const resetTimer = useRef<number | null>(null);
  const previewHtml = useMemo(() => signatureHtml(details, emailSignatureImagePath), [details]);
  const hasName = details.name.trim() !== "";

  useEffect(() => () => {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
  }, []);

  const update = (field: keyof SignatureDetails, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    setStatus("idle");
  };

  const copySignature = async () => {
    const copied = await writeToClipboard(signatureText(details), signatureHtml(details, emailSignatureImageUrl));
    setStatus(copied ? "copied" : "failed");
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setStatus("idle"), 2400);
    if (copied) setIsLogoMissing(!(await isPublicImageAvailable()));
  };

  return (
    <div className="email-signature-builder">
      <form className="signature-fields" onSubmit={(event) => event.preventDefault()}>
        {([
          ["name", "Name"],
          ["role", "Role or company"],
          ["email", "Email"],
          ["phone", "Phone – optional"],
          ["website", "Website"],
        ] as const).map(([field, label]) => (
          <TextField
            key={field}
            label={label}
            type={field === "email" ? "email" : field === "phone" ? "tel" : "text"}
            inputMode={field === "website" ? "url" : undefined}
            value={details[field]}
            onChange={(event) => update(field, event.target.value)}
            autoComplete={field === "name" ? "name" : field === "email" ? "email" : field === "phone" ? "tel" : field === "website" ? "url" : "off"}
            spellCheck={false}
          />
        ))}
      </form>

      <div className="signature-preview-stage surface" data-theme="light">
        <div className="signature-preview" dangerouslySetInnerHTML={{ __html: previewHtml }} />
        <div className="signature-actions">
          <Pill disabled={!hasName} onClick={copySignature} data-state={status}>
            {status === "copied" ? <Check /> : <Copy />}
            {status === "copied" ? "Signature copied" : status === "failed" ? "Copy failed — try again" : "Copy email signature"}
          </Pill>
          <DownloadButton href={emailSignatureImagePath} download="wowen-email-signature.png" label="Download image" />
        </div>
        <p className="signature-copy-status text-label-13" role="status">
          {!hasName ? "Enter a name to copy the signature." : status === "copied" ? "Copied." : status === "failed" ? "Copy failed. Try again." : ""}
        </p>
        {isLogoMissing ? (
          <p className="signature-notice text-label-13" role="alert">
            The logo is not online at {emailSignatureImageUrl} yet. Recipients will see a missing image until the site is published there.
          </p>
        ) : null}
      </div>
    </div>
  );
}
