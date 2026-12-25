"use client";

import type { ChangeEvent, DragEvent } from "react";
import { Button, Pill } from "@wowen/design-system";
import { CloudUpload } from "@wowen/design-system/icons";
import { imageFileTypes } from "@/lib/browser-files";

type ImageUploadProps = {
  label: string;
  onFile: (file: File) => void;
  /** A pill beside other pills, otherwise a secondary button. */
  pill?: boolean;
};

/** File picker that looks and behaves like a Button or Pill. Files can also be dropped on it. */
export function ImageUpload({ label, onFile, pill }: ImageUploadProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (file) onFile(file);
    // Lets the same file be chosen again after it has been edited.
    input.value = "";
  };

  const content = (
    <>
      <CloudUpload />
      {label}
      <input className="visually-hidden" type="file" accept={imageFileTypes} onChange={handleChange} />
    </>
  );

  return pill
    ? <Pill as="label" {...imageDropTarget(onFile)}>{content}</Pill>
    : <Button as="label" variant="secondary" {...imageDropTarget(onFile)}>{content}</Button>;
}

/** Accepts a dropped file. Without this the browser leaves the page and opens the file instead. */
export function imageDropTarget(onFile: (file: File) => void, onDragging?: (isDragging: boolean) => void) {
  return {
    onDragOver: (event: DragEvent<HTMLElement>) => {
      event.preventDefault();
      onDragging?.(true);
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onDragging?.(false);
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      onDragging?.(false);
      // An upload button inside a larger drop area has already taken the file.
      if (event.defaultPrevented) return;
      event.preventDefault();
      const file = event.dataTransfer.files[0];
      if (file) onFile(file);
    },
  };
}
