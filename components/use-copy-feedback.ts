"use client";

import { useEffect, useRef, useState } from "react";
import { writeToClipboard } from "@/lib/clipboard";

const feedbackDuration = 1600;

/** Confirms at once and takes the confirmation back only if the browser refuses the copy. */
export function useCopyFeedback() {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copy = async (value: string) => {
    window.clearTimeout(resetTimer.current);
    setCopied(true);
    resetTimer.current = window.setTimeout(() => setCopied(false), feedbackDuration);

    if (await writeToClipboard(value)) return;
    window.clearTimeout(resetTimer.current);
    setCopied(false);
  };

  return { copied, copy };
}
