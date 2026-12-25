"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Button, Select, Switch, TextArea, TextField } from "@wowen/design-system";
import { Download } from "@wowen/design-system/icons";
import { downloadBlob, imageFileError, readImageFile, renderPng, svgBlob } from "@/lib/browser-files";
import { logotypes, type LogotypeId } from "@/lib/logotypes";
import { primaryColors } from "@/lib/palette";
import { slogans, type SloganId } from "@/lib/slogans";
import type {
  SocialPostContent,
  SocialPostLayout,
  SocialPostPhoto,
  SocialPostStyle,
  SocialPostText,
  SocialPostTypeface,
} from "@/lib/social-post";
import type { SocialPostAssets } from "@/lib/social-post-assets";
import { socialPostFormats } from "@/lib/social-post-formats";
import { ArtworkTool, missingCharacters } from "./artwork-tool";
import { FormSection } from "./form-section";
import { ImageUpload } from "./image-upload";
import { SegmentedControl } from "./segmented-control";
import { useSvgPreview } from "./use-svg-preview";

type Template = SocialPostContent["template"];
type WrittenTemplate = Exclude<Template, "slogan">;
type UploadedPhoto = { color: SocialPostPhoto; gray: SocialPostPhoto };

type Draft = {
  template: Template;
  formatId: string;
  backgroundLabel: string;
  logotypeId: LogotypeId;
  /** Every template keeps its own text and style, so that nothing is lost when templates are compared. */
  text: Record<WrittenTemplate, SocialPostText>;
  style: Record<WrittenTemplate, SocialPostStyle>;
  layout: SocialPostLayout;
  /** Without an upload the approved WOWEN portrait is shown. */
  photo: UploadedPhoto | null;
  isBlackAndWhite: boolean;
  sloganId: SloganId;
};

const templates: readonly { id: Template; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "poster", label: "Poster" },
  { id: "photo", label: "Photo" },
  { id: "slogan", label: "Slogan" },
];

const layouts: readonly { id: SocialPostLayout; label: string }[] = [
  { id: "full", label: "Full photo" },
  { id: "split", label: "Split" },
];

const typefaces: readonly { id: SocialPostTypeface; label: string }[] = [
  { id: "geist", label: "Geist" },
  { id: "geist-mono", label: "Geist Mono" },
];

const logotypeIds = Object.keys(logotypes) as LogotypeId[];

const quietStyle: SocialPostStyle = { headlineTypeface: "geist", isHeadlineUppercase: false, detailTypeface: "geist-mono", areLabelsUppercase: true };
const loudStyle: SocialPostStyle = { ...quietStyle, isHeadlineUppercase: true };

/** Neutral Gray is reserved for borders and dividers. */
const backgrounds = primaryColors.filter(({ label }) => label !== "Neutral Gray");

const initialDraft: Draft = {
  template: "text",
  formatId: "square",
  backgroundLabel: "WOWEN Black",
  logotypeId: "w-icon",
  text: {
    text: { label: "WOWEN", headline: "Fully committed to hexing the patriarchy.", detail: "Part tech collective. Part coven." },
    poster: { label: "", headline: "Part tech collective. Part coven.", detail: "" },
    photo: { label: "WOWEN", headline: "Emma Hager", detail: "Product Lead – Developer – UX Designer" },
  },
  style: { text: quietStyle, poster: loudStyle, photo: loudStyle },
  layout: "full",
  photo: null,
  isBlackAndWhite: true,
  sloganId: "weaving-the-web",
};

function findOrThrow<Item>(items: readonly Item[], matches: (item: Item) => boolean) {
  const item = items.find(matches);
  if (!item) throw new Error("The choice is not in the list");
  return item;
}

function postContent(draft: Draft, assets: SocialPostAssets): SocialPostContent {
  if (draft.template === "slogan") {
    return { template: "slogan", artwork: assets.slogans[draft.sloganId], label: findOrThrow(slogans, ({ id }) => id === draft.sloganId).text };
  }
  const background = findOrThrow(backgrounds, ({ label }) => label === draft.backgroundLabel);
  const post = { text: draft.text[draft.template], style: draft.style[draft.template], background, logotype: assets.logotypes[draft.logotypeId] };
  if (draft.template !== "photo") return { ...post, template: draft.template };
  const uploaded = draft.photo && (draft.isBlackAndWhite ? draft.photo.gray : draft.photo.color);
  return { ...post, template: "photo", layout: draft.layout, photo: uploaded ?? { source: assets.portrait, isCutOut: true } };
}

function postFormat(draft: Draft) {
  return findOrThrow(socialPostFormats, ({ id }) => id === draft.formatId);
}

function buildSvg(draft: Draft, assets: SocialPostAssets) {
  return assets.buildSvg(postFormat(draft), postContent(draft, assets), assets.typeface);
}

export function SocialMediaBuilder() {
  const [draft, setDraft] = useState(initialDraft);
  const [assets, setAssets] = useState<SocialPostAssets | null>(null);
  const [error, setError] = useState("");
  const deferredDraft = useDeferredValue(draft);
  const format = postFormat(draft);
  const svg = useMemo(() => (assets ? buildSvg(deferredDraft, assets) : ""), [assets, deferredDraft]);
  const previewUrl = useSvgPreview(svg);

  useEffect(() => {
    let isActive = true;
    // Loaded after the page, so that the form shows at once.
    import("@/lib/social-post-assets").then(({ loadSocialPostAssets }) => loadSocialPostAssets()).then(
      (loaded) => { if (isActive) setAssets(loaded); },
      () => { if (isActive) setError("The templates could not be loaded. Reload the page to try again."); },
    );
    return () => { isActive = false; };
  }, []);

  const update = (change: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...change }));
    setError("");
  };
  const text = draft.template === "slogan" ? null : draft.text[draft.template];
  const style = draft.template === "slogan" ? null : draft.style[draft.template];
  const isPoster = draft.template === "poster";
  const updateStyle = (change: Partial<SocialPostStyle>) => update({ style: { ...draft.style, [draft.template]: { ...style, ...change } } });
  const field = (key: keyof SocialPostText) => ({
    autoComplete: "off",
    value: text?.[key] ?? "",
    onChange: (event: { target: { value: string } }) => update({
      text: { ...draft.text, [draft.template]: { ...text, [key]: event.target.value } },
    }),
  });
  const choosePhoto = async (file: File) => {
    try {
      const [source, { blackAndWhite, isCutOut }] = await Promise.all([readImageFile(file), import("@/lib/portrait-image")]);
      const hasTransparency = await isCutOut(source);
      update({
        photo: {
          color: { source, isCutOut: hasTransparency },
          gray: { source: await blackAndWhite(source, hasTransparency), isCutOut: hasTransparency },
        },
      });
    } catch {
      setError(imageFileError);
    }
  };
  const download = async (type: "png" | "svg") => {
    if (!assets) return;
    try {
      const file = buildSvg(draft, assets);
      const blob = type === "svg" ? svgBlob(file) : await renderPng(file, format.width, format.height);
      downloadBlob(blob, `wowen-${draft.template}-${format.id}.${type}`);
      setError("");
    } catch {
      setError("The post could not be exported. Try again.");
    }
  };

  return (
    <ArtworkTool
      title="Edit post"
      isEdited={draft !== initialDraft}
      onReset={() => { setDraft(initialDraft); setError(""); }}
      preview={{ alt: `${format.label} post preview`, width: format.width, height: format.height, src: previewUrl }}
      status={error || (text ? missingCharacters(assets?.typeface ?? null, text) : "")}
      downloads={(
        <>
          <Button variant="secondary" disabled={!assets} onClick={() => void download("svg")}><Download />Download SVG</Button>
          <Button disabled={!assets} onClick={() => void download("png")}><Download />Download PNG</Button>
        </>
      )}
    >
      <FormSection legend="Template">
        <SegmentedControl name="post-template" options={templates} value={draft.template} onChange={(template) => update({ template })} />
        <Select label="Format" value={draft.formatId} onChange={(event) => update({ formatId: event.target.value })}>
          {socialPostFormats.map(({ height, id, label, width }) => <option key={id} value={id}>{label}, {width} × {height}</option>)}
        </Select>
      </FormSection>

      {text ? (
        <FormSection legend="Content">
          {isPoster ? null : <TextField label="Label" {...field("label")} />}
          <TextArea label="Headline" rows={isPoster ? 6 : 2} {...field("headline")} />
          {isPoster ? null : <TextArea label="Detail" rows={2} {...field("detail")} />}
        </FormSection>
      ) : (
        <FormSection legend="Content">
          <Select label="Slogan" value={draft.sloganId} onChange={(event) => update({ sloganId: event.target.value as SloganId })}>
            {slogans.map(({ id, text: slogan }) => <option key={id} value={id}>{slogan}</option>)}
          </Select>
        </FormSection>
      )}

      {draft.template === "photo" ? (
        <FormSection legend="Photo">
          {format.isCover ? null : (
            <SegmentedControl name="post-layout" options={layouts} value={draft.layout} onChange={(layout) => update({ layout })} />
          )}
          <div className="artwork-uploads"><ImageUpload label="Upload photo" onFile={(file) => void choosePhoto(file)} /></div>
          <Switch
            label="Black and white"
            checked={draft.isBlackAndWhite}
            onChange={(event) => update({ isBlackAndWhite: event.target.checked })}
          />
        </FormSection>
      ) : null}

      {style ? (
        <FormSection legend="Typography">
          <Select
            label="Headline typeface"
            value={style.headlineTypeface}
            onChange={(event) => updateStyle({ headlineTypeface: event.target.value as SocialPostTypeface })}
          >
            {typefaces.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </Select>
          <Switch
            label="Headline in capitals"
            checked={style.isHeadlineUppercase}
            onChange={(event) => updateStyle({ isHeadlineUppercase: event.target.checked })}
          />
          {isPoster ? null : (
            <>
              <Select
                label="Detail typeface"
                value={style.detailTypeface}
                onChange={(event) => updateStyle({ detailTypeface: event.target.value as SocialPostTypeface })}
              >
                {typefaces.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </Select>
              <Switch
                label="Label and detail in capitals"
                checked={style.areLabelsUppercase}
                onChange={(event) => updateStyle({ areLabelsUppercase: event.target.checked })}
              />
            </>
          )}
        </FormSection>
      ) : null}

      {text ? (
        <FormSection legend="Appearance">
          <Select label="Logotype" value={draft.logotypeId} onChange={(event) => update({ logotypeId: event.target.value as LogotypeId })}>
            {logotypeIds.map((id) => <option key={id} value={id}>{logotypes[id].label}</option>)}
          </Select>
          <Select label="Background" value={draft.backgroundLabel} onChange={(event) => update({ backgroundLabel: event.target.value })}>
            {backgrounds.map(({ label }) => <option key={label}>{label}</option>)}
          </Select>
        </FormSection>
      ) : null}
    </ArtworkTool>
  );
}
