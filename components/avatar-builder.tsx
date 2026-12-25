"use client";

import { useState } from "react";
import { Pill } from "@wowen/design-system";
import { Download } from "@wowen/design-system/icons";
import { avatarSize, buildAvatarSvg } from "@/lib/avatar-svg";
import { downloadBlob, imageFileError, readImageFile, renderPng, svgBlob } from "@/lib/browser-files";
import { greenScale, neutralScale } from "@/lib/palette";
import { avatarFit, defaultAvatarFit, defaultPortrait, extendPastCircle, flattenPortrait, type AvatarFit } from "@/lib/portrait-image";
import { imageDropTarget, ImageUpload } from "./image-upload";

const paletteGroups = [
  { label: "Signal Green", colors: greenScale },
  { label: "Neutral", colors: neutralScale },
];

type Portrait = { source: string; fit: AvatarFit };

export function AvatarBuilder() {
  const [portrait, setPortrait] = useState<Portrait | null>(null);
  const [background, setBackground] = useState(greenScale[0]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState("");
  const fit = portrait?.fit ?? defaultAvatarFit;

  const choosePhoto = async (file: File) => {
    try {
      const source = await readImageFile(file);
      const chosenFit = await avatarFit(source);
      setPortrait({ source: await extendPastCircle(source, chosenFit, avatarSize), fit: chosenFit });
      setError("");
    } catch {
      setError(imageFileError);
    }
  };

  const exportAvatar = async (format: "svg" | "png") => {
    try {
      const svg = buildAvatarSvg(await flattenPortrait(portrait?.source ?? defaultPortrait, background.value, fit, avatarSize));
      downloadBlob(format === "svg" ? svgBlob(svg) : await renderPng(svg, avatarSize, avatarSize), `wowen-avatar.${format}`);
      setError("");
    } catch {
      setError("The avatar could not be exported. Try again.");
    }
  };

  return (
    <div className="avatar-builder" data-dragging={isDragging} {...imageDropTarget((file) => void choosePhoto(file), setIsDragging)}>
      <div className="avatar-controls">
        <div>
          <h3 className="text-heading-16">Photo</h3>
          <p className="text-copy-14">Choose a photo or drop it here. Cut-out portraits show the color. Other photos fill the circle.</p>
        </div>
        <ImageUpload label="Upload photo" pill onFile={(file) => void choosePhoto(file)} />

        <fieldset className="avatar-color-fieldset">
          <legend className="text-label-14 text-weight-medium">Background</legend>
          <div className="avatar-palette-groups">
            {paletteGroups.map((group) => (
              <div className="avatar-palette-group" key={group.label}>
                <p className="text-label-13 text-weight-medium">{group.label}</p>
                <div className="avatar-color-options">
                  {group.colors.map((color) => (
                    <label className="avatar-color-option" key={color.label} title={`${color.label} — ${color.value}`}>
                      <input
                        className="visually-hidden"
                        type="radio"
                        name="avatar-background"
                        value={color.label}
                        checked={background.label === color.label}
                        aria-label={`${color.label}, ${color.value}`}
                        data-avatar-color={color.label}
                        onChange={() => setBackground(color)}
                      />
                      <span className={`avatar-color-swatch ${color.className}`} />
                      <span className="avatar-color-token text-label-12-mono">{color.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="avatar-result">
        <div className="avatar-preview">
          <div className={`avatar-circle ${background.className}`}>
            <img src={portrait?.source ?? defaultPortrait} data-fit={fit} alt="WOWEN avatar preview" />
          </div>
        </div>
        <div className="avatar-downloads">
          <Pill onClick={() => void exportAvatar("svg")}>
            <Download />Download SVG
          </Pill>
          <Pill onClick={() => void exportAvatar("png")}>
            <Download />Download PNG
          </Pill>
        </div>
        <p className="tool-status text-label-13" role="status">{error}</p>
      </div>
    </div>
  );
}
