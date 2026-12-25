import type { CodeExample } from "@/lib/component-examples";
import { CodeSnippet } from "./code-snippet";
import { ComponentSection } from "./component-section";

/** The code that uses the component in an application. */
export function ComponentImplementation({ examples }: { examples: readonly CodeExample[] }) {
  return (
    <ComponentSection id="implementation" title="Implementation">
      <div className="stacked-code">
        {examples.map(({ code, label }) => <CodeSnippet code={code} label={label} key={label} />)}
      </div>
    </ComponentSection>
  );
}
