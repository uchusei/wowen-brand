/** The color of a token in both themes, with its name when the table does not already show it. */
export function ThemeColorValue({ dark, light, token }: { dark: string; light: string; token?: string }) {
  return (
    <span className="theme-color-value text-label-12-mono text-color-secondary">
      {token ? <code className="text-color-primary">{token}</code> : null}
      <span>Light: {light}</span>
      <span>Dark: {dark}</span>
    </span>
  );
}
