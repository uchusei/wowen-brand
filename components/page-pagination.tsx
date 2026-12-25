import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "@wowen/design-system/icons";
import { adjacentPages, type NavigationItem } from "@/lib/navigation";

type PagePaginationProps = {
  current: string;
  action?: ReactNode;
};

function PaginationLink({ direction, page }: { direction: "previous" | "next"; page: NavigationItem }) {
  return (
    <Link className={`pagination-link pagination-${direction}`} href={page.href}>
      <span className="text-label-12 text-color-secondary">{direction === "previous" ? "Previous" : "Next"}</span>
      <span className="pagination-title text-label-20 text-weight-medium">
        {direction === "previous" ? <ArrowRight /> : null}
        <span>{page.label}</span>
        {direction === "next" ? <ArrowRight /> : null}
      </span>
    </Link>
  );
}

export function PagePagination({ current, action }: PagePaginationProps) {
  const { previous, next } = adjacentPages(current);

  return (
    <nav className={`page-pagination${action ? " page-pagination-has-action" : ""}`} aria-label="Previous and next page">
      {previous ? <PaginationLink direction="previous" page={previous} /> : null}
      {action ? <div className="pagination-action">{action}</div> : null}
      {next ? <PaginationLink direction="next" page={next} /> : null}
    </nav>
  );
}
