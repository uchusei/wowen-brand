import { useEffect, useState } from "react";
import { releaseUrl, svgBlob } from "@/lib/browser-files";

/**
 * Address of an SVG shown as an image. The previous image stays until the next one is ready, so typing does not
 * make the preview blink. The address is empty until there is an image for the current subject.
 */
export function useSvgPreview(svg: string, subject = "") {
  const [preview, setPreview] = useState({ subject: "", url: "" });

  useEffect(() => {
    if (!svg) return;
    let isCurrent = true;
    const url = URL.createObjectURL(svgBlob(svg));
    const image = new Image();
    image.src = url;
    image.decode().then(
      () => { if (isCurrent) setPreview({ subject, url }); },
      () => undefined,
    );
    return () => {
      isCurrent = false;
      releaseUrl(url);
    };
  }, [subject, svg]);

  // Without this, starting over would show the previous artwork until the new one is ready.
  if (!svg && preview.url) setPreview({ subject: "", url: "" });

  return svg && preview.subject === subject ? preview.url : "";
}
