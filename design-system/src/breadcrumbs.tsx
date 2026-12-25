import { Fragment, type ComponentPropsWithRef, type ElementType } from "react";
import { ChevronRight, MoreHorizontal } from "./icons/index.js";
import { classNames } from "./polymorphic.js";

export type BreadcrumbsProps = Omit<ComponentPropsWithRef<"nav">, "children"> & {
  /** From the first level to the current page. The last item is the current page and is not a link. */
  items: readonly { label: string; href: string }[];
  /** Shows only the first level and the last two. */
  collapsed?: boolean;
  /** The link component of the framework, such as `Link` in Next.js. */
  linkAs?: ElementType;
};

export function Breadcrumbs({ className, collapsed, items, linkAs: Link = "a", ...props }: BreadcrumbsProps) {
  const hiddenCount = collapsed ? Math.max(0, items.length - 3) : 0;
  const visible = hiddenCount > 0 ? [items[0], ...items.slice(-2)] : items;
  const separator = <li aria-hidden="true"><ChevronRight className="breadcrumb-separator" /></li>;

  return (
    <nav aria-label="Breadcrumb" {...props} className={classNames("breadcrumbs", className)}>
      <ol>
        {visible.map(({ href, label }, index) => {
          const isCurrent = index === visible.length - 1;
          return (
            <Fragment key={href}>
              <li>
                {isCurrent
                  ? <span className="breadcrumb-current text-label-14" aria-current="page">{label}</span>
                  : <Link className="breadcrumb-link text-label-14" href={href}>{label}</Link>}
              </li>
              {isCurrent ? null : separator}
              {index === 0 && hiddenCount > 0 ? (
                <>
                  <li><span className="breadcrumb-more" role="img" aria-label={`${hiddenCount} hidden ${hiddenCount === 1 ? "level" : "levels"}`}><MoreHorizontal /></span></li>
                  {separator}
                </>
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
