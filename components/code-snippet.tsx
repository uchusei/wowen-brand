"use client";

import { Check, Copy } from "@wowen/design-system/icons";
import { useCopyFeedback } from "./use-copy-feedback";

const tokenPattern = /("[^"]*"|'[^']*'|<\/?[a-z][\w-]*|\/?>|[\w-]+(?==))/gi;

function highlightedCode(code: string) {
  return code.split(tokenPattern).map((token, index) => {
    let className = "syntax-plain";
    if (token.startsWith("\"") || token.startsWith("'")) className = "syntax-string";
    else if (token.startsWith("<")) className = "syntax-tag";
    else if (token === ">" || token === "/>") className = "syntax-punctuation";
    else if (/^[\w-]+$/.test(token)) className = "syntax-attribute";
    return <span className={className} key={`${index}-${token}`}>{token}</span>;
  });
}

function codeLines(code: string) {
  return code.split("\n").map((line, index) => (
    <span className="code-line" key={`${index}-${line}`}>
      <span className="code-line-number" aria-hidden="true">{index + 1}</span>
      <span className="code-line-content">{line ? highlightedCode(line) : "\u00a0"}</span>
    </span>
  ));
}

export function CodeSnippet({ code, label }: { code: string; label: string }) {
  const { copied, copy } = useCopyFeedback();

  return (
    <div className="code-snippet">
      <button
        className="code-copy-button"
        type="button"
        aria-label={`Copy ${label} code`}
        data-copied={copied ? "true" : "false"}
        onClick={() => void copy(code)}
      >
        <span aria-live="assertive" className="visually-hidden" role="status">
          {copied ? "Copied!" : ""}
        </span>
        {copied ? <Check /> : <Copy />}
      </button>
      <pre aria-label={`${label} code example`}><code className="text-label-12-mono">{codeLines(code)}</code></pre>
    </div>
  );
}
