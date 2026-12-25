"use client";

import { useDeferredValue, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Button, TextField } from "@wowen/design-system";
import { Download } from "@wowen/design-system/icons";
import { downloadBlob, fetchText, imageFileError, readImageFile, svgBlob } from "@/lib/browser-files";
import { greenScale } from "@/lib/palette";
import {
  buildRepositoryGraphicSvg,
  type RepositoryGraphicImages,
  type RepositoryGraphicTemplate,
  type RepositoryGraphicText,
} from "@/lib/repository-graphic";
import { loadTypeface, type Typeface } from "@/lib/typeface";
import { ArtworkTool, missingCharacters } from "./artwork-tool";
import { FormSection } from "./form-section";
import { ImageUpload } from "./image-upload";
import { SegmentedControl } from "./segmented-control";
import { useSvgPreview } from "./use-svg-preview";

type TemplateOption = {
  id: RepositoryGraphicTemplate;
  label: string;
  source: string;
  width: number;
  height: number;
  /** Mirrors the outlined text in the source artwork. */
  text: Partial<RepositoryGraphicText>;
};

const templateOptions: readonly TemplateOption[] = [
  {
    id: "default",
    label: "Default",
    source: "/downloads/repo-images/repo-image-default.svg",
    width: 1512,
    height: 982,
    text: {
      category: "Prototype",
      title: "Now / Next / Later",
      description: "A focus-first task app.",
      ownerName: "Emma Hager",
      ownerRole: "Product Lead – Developer – UX Designer",
    },
  },
  {
    id: "two-authors",
    label: "Two authors",
    source: "/downloads/repo-images/repo-image-default-two-authors.svg",
    width: 1512,
    height: 982,
    text: {
      category: "Application",
      title: "Guardess",
      description: "Digital risk assessment.",
      ownerName: "Emma Hager",
      ownerRole: "Product Lead – Developer – UX Designer",
      secondOwnerName: "Maria Jansson",
      secondOwnerRole: "Lead Backend Developer",
    },
  },
  {
    id: "double",
    label: "Double",
    source: "/downloads/repo-images/repo-image-double.svg",
    width: 1512,
    height: 1964,
    text: {
      ownerName: "Emma Hager",
      ownerRole: "Product Lead – Developer – UX Designer",
      headline: "One thing at a time.",
      subline: "Three steps forward.",
    },
  },
];

const emptyText: RepositoryGraphicText = {
  category: "",
  title: "",
  description: "",
  ownerName: "",
  ownerRole: "",
  secondOwnerName: "",
  secondOwnerRole: "",
  headline: "",
  subline: "",
};

/** Fills the circle around a cut-out author with Signal Green, as in the original artwork. */
const [{ value: portraitBackground }] = greenScale;
const portraitSize = 400;

async function authorPhoto(source: string) {
  const { extendPastCircle, flattenPortrait } = await import("@/lib/portrait-image");
  return flattenPortrait(await extendPastCircle(source, "cover", portraitSize), portraitBackground, "cover", portraitSize);
}

const noImages: RepositoryGraphicImages = {
  ownerPhoto: "",
  secondOwnerPhoto: "",
  primaryVisual: "",
  secondaryVisual: "",
};

type Draft = {
  template: RepositoryGraphicTemplate;
  text: RepositoryGraphicText;
  images: RepositoryGraphicImages;
  edited: boolean;
};

type Artwork = { template: RepositoryGraphicTemplate; svg: string; typeface: Typeface };

function templateOption(id: RepositoryGraphicTemplate) {
  const option = templateOptions.find((item) => item.id === id);
  if (!option) throw new Error(`Unknown repository template: ${id}`);
  return option;
}

function createDraft(template: RepositoryGraphicTemplate): Draft {
  return { template, text: { ...emptyText, ...templateOption(template).text }, images: noImages, edited: false };
}

async function loadArtwork({ id, source }: TemplateOption): Promise<Artwork> {
  const [svg, typeface] = await Promise.all([fetchText(source), loadTypeface()]);
  return { template: id, svg, typeface };
}

function buildSvg({ template, text, images }: Draft, { svg, typeface }: Artwork) {
  return buildRepositoryGraphicSvg({ template, sourceSvg: svg, text, images, typeface });
}

export function RepositoryGraphicsBuilder() {
  const [draft, setDraft] = useState(() => createDraft("default"));
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [error, setError] = useState("");
  const deferredDraft = useDeferredValue(draft);
  const option = templateOption(draft.template);

  useEffect(() => {
    let active = true;
    loadArtwork(option)
      .then((loaded) => { if (active) setArtwork(loaded); })
      .catch(() => { if (active) setError("The template could not be loaded. Reload the page to edit it."); });
    return () => { active = false; };
  }, [option]);

  const editedSvg = useMemo(() => (
    deferredDraft.edited && artwork?.template === deferredDraft.template ? buildSvg(deferredDraft, artwork) : ""
  ), [artwork, deferredDraft]);
  const editedUrl = useSvgPreview(editedSvg, deferredDraft.template);

  const chooseTemplate = (template: RepositoryGraphicTemplate) => {
    setDraft(createDraft(template));
    setError("");
  };
  const updateText = (key: keyof RepositoryGraphicText) => (value: string) => {
    setDraft((current) => ({ ...current, text: { ...current.text, [key]: value }, edited: true }));
  };
  const field = (key: keyof RepositoryGraphicText) => ({
    autoComplete: "off",
    value: draft.text[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) => updateText(key)(event.target.value),
  });
  const upload = (key: keyof RepositoryGraphicImages) => async (file: File) => {
    const { template } = draft;
    try {
      const image = await readImageFile(file);
      const isPortrait = key === "ownerPhoto" || key === "secondOwnerPhoto";
      const source = isPortrait ? await authorPhoto(image) : image;
      setError("");
      setDraft((current) => (current.template === template
        ? { ...current, images: { ...current.images, [key]: source }, edited: true }
        : current));
    } catch {
      setError(imageFileError);
    }
  };

  const isReady = artwork?.template === draft.template;
  const download = () => {
    if (!isReady) return;
    downloadBlob(svgBlob(draft.edited ? buildSvg(draft, artwork) : artwork.svg), `wowen-repository-${draft.template}.svg`);
  };

  return (
    <ArtworkTool
      title="Edit graphic"
      isEdited={draft.edited}
      onReset={() => chooseTemplate(draft.template)}
      preview={{
        alt: `${option.label} repository graphic preview`,
        width: option.width,
        height: option.height,
        src: (draft.edited && deferredDraft.template === draft.template && editedUrl) || option.source,
      }}
      status={error || (draft.edited ? missingCharacters(artwork?.typeface ?? null, draft.text) : "")}
      downloads={(
        <>
          <Button as="a" variant="secondary" download href={option.source}>Original SVG</Button>
          <Button disabled={!isReady} onClick={download}><Download />Download SVG</Button>
        </>
      )}
    >
      <FormSection legend="Template">
        <SegmentedControl name="repository-template" options={templateOptions} value={draft.template} onChange={chooseTemplate} />
      </FormSection>

      {draft.template === "double" ? (
        <FormSection legend="Message">
          <TextField label="Headline" {...field("headline")} />
          <TextField label="Supporting line" {...field("subline")} />
        </FormSection>
      ) : (
        <FormSection legend="Project">
          <TextField label="Category" {...field("category")} />
          <TextField label="Project name" {...field("title")} />
          <TextField label="Description" {...field("description")} />
        </FormSection>
      )}

      <FormSection legend={draft.template === "two-authors" ? "Authors" : "Author"}>
        <TextField label="Name" {...field("ownerName")} />
        <TextField label="Role" {...field("ownerRole")} />
        {draft.template === "two-authors" ? (
          <>
            <TextField label="Second name" {...field("secondOwnerName")} />
            <TextField label="Second role" {...field("secondOwnerRole")} />
          </>
        ) : null}
      </FormSection>

      <FormSection legend="Artwork">
        <div className="artwork-uploads">
          <ImageUpload label="Author photo" onFile={upload("ownerPhoto")} />
          {draft.template === "two-authors" ? <ImageUpload label="Second author" onFile={upload("secondOwnerPhoto")} /> : null}
          <ImageUpload label="Primary artwork" onFile={upload("primaryVisual")} />
          {draft.template === "double" ? <ImageUpload label="Lower artwork" onFile={upload("secondaryVisual")} /> : null}
        </div>
      </FormSection>
    </ArtworkTool>
  );
}
