"use client";

import { useEffect, useState } from "react";
import { Button, Switch } from "@wowen/design-system";
import { Download } from "@wowen/design-system/icons";
import { downloadBlob, imageFileError, readImageFile, releaseUrl } from "@/lib/browser-files";
import { styledPhotoFile, type PhotoStyle } from "@/lib/photo-style";
import { ArtworkTool } from "./artwork-tool";
import { FormSection } from "./form-section";
import { ImageUpload } from "./image-upload";
import { SegmentedControl } from "./segmented-control";

const sizes = {
  square: { width: 1280, height: 1280 },
  widescreen: { width: 1920, height: 1080 },
};

type SizeId = keyof typeof sizes;
type Draft = PhotoStyle & { sizeId: SizeId; source: string };
type Result = Awaited<ReturnType<typeof styledPhotoFile>> & { draft: Draft; url: string };

const sizeOptions = (Object.keys(sizes) as SizeId[]).map((id) => ({ id, label: `${sizes[id].width} × ${sizes[id].height}` }));

/** The Blue Marble by NASA, in the public domain. */
const examplePhoto = "/downloads/imagery/blue-marble.jpg";

const initialDraft: Draft = { source: examplePhoto, sizeId: "square", hasGrain: true, hasContrast: true, isBlackAndWhite: false };

export function PhotoEditor() {
  const [draft, setDraft] = useState(initialDraft);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;
    const { sizeId, source, ...style } = draft;
    styledPhotoFile(source, style, sizes[sizeId]).then(
      (file) => { if (isActive) setResult({ ...file, draft, url: URL.createObjectURL(file.blob) }); },
      () => { if (isActive) setError("The photo could not be edited. Try again."); },
    );
    return () => { isActive = false; };
  }, [draft]);

  useEffect(() => () => { if (result) releaseUrl(result.url); }, [result]);

  const update = (change: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...change }));
    setError("");
  };
  const choosePhoto = async (file: File) => {
    try {
      update({ source: await readImageFile(file) });
    } catch {
      setError(imageFileError);
    }
  };

  const { height, width } = sizes[(result?.draft ?? draft).sizeId];
  // The previous photo stays in view while the next one is made, but it is not the one to download.
  const isReady = result?.draft === draft;

  return (
    <ArtworkTool
      title="Edit photo"
      isEdited={draft !== initialDraft}
      onReset={() => { setDraft(initialDraft); setError(""); }}
      preview={{ alt: "Photo preview", height, src: result?.url ?? "", width }}
      status={error}
      downloads={(
        <Button disabled={!isReady} onClick={() => { if (result) downloadBlob(result.blob, `wowen-photo-${width}x${height}.${result.extension}`); }}>
          <Download />Download photo
        </Button>
      )}
    >
      <FormSection legend="Photo">
        <div className="artwork-uploads"><ImageUpload label="Upload photo" onFile={(file) => void choosePhoto(file)} /></div>
      </FormSection>
      <FormSection legend="Size">
        <SegmentedControl name="photo-size" options={sizeOptions} value={draft.sizeId} onChange={(sizeId) => update({ sizeId })} />
      </FormSection>
      <FormSection legend="Image style">
        <Switch label="Grain" checked={draft.hasGrain} onChange={(event) => update({ hasGrain: event.target.checked })} />
        <Switch label="Contrast" checked={draft.hasContrast} onChange={(event) => update({ hasContrast: event.target.checked })} />
        <Switch label="Black and white" checked={draft.isBlackAndWhite} onChange={(event) => update({ isBlackAndWhite: event.target.checked })} />
      </FormSection>
    </ArtworkTool>
  );
}
