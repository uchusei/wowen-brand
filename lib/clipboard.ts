/**
 * The Clipboard API is missing on plain HTTP and can be blocked by policy. The copy command still works there, but
 * only while something is selected.
 */
function copyWithCommand(plain: string, html?: string) {
  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.className = "visually-hidden";
  textarea.readOnly = true;
  textarea.value = plain || " ";
  document.body.append(textarea);
  textarea.select();

  const setContent = (event: ClipboardEvent) => {
    event.preventDefault();
    event.clipboardData?.setData("text/plain", plain);
    if (html) event.clipboardData?.setData("text/html", html);
  };
  document.addEventListener("copy", setContent);
  const copied = document.execCommand("copy");
  document.removeEventListener("copy", setContent);

  textarea.remove();
  if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  return copied;
}

/** Copies plain text and, for programs that can show it, the same content with formatting. */
export async function writeToClipboard(plain: string, html?: string) {
  try {
    if (html) {
      await navigator.clipboard.write([
        new ClipboardItem({
          "text/html": new Blob([html], { type: "text/html" }),
          "text/plain": new Blob([plain], { type: "text/plain" }),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(plain);
    }
    return true;
  } catch {
    return copyWithCommand(plain, html);
  }
}
