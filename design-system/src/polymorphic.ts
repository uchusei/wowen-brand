import type { ComponentPropsWithRef, ElementType } from "react";

/** The component's own props together with every prop of the element or component given in `as`. */
export type PolymorphicProps<T extends ElementType, Own> = Own & {
  /** Renders another element with the same look: `as="a"` for a link, or `as={Link}` in Next.js. */
  as?: T;
} & Omit<ComponentPropsWithRef<T>, keyof Own | "as">;

export function classNames(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).join(" ");
}
