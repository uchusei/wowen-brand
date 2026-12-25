import type { ReactNode } from "react";

type SpecTableProps = {
  /** Read out by screen readers. */
  label: string;
  columns: readonly string[];
  /** Columns of the same width, for values that are as important as the name. */
  isEven?: boolean;
  rows: readonly { name: string; cells: readonly ReactNode[]; isClass?: boolean }[];
};

/** Names in the first column, then an example and its values. Shared by every page that lists classes or tokens. */
export function SpecTable({ columns, isEven, label, rows }: SpecTableProps) {
  return (
    <div className="spec-table-scroll">
      <table className={isEven ? "spec-table spec-table-even" : "spec-table"} aria-label={label}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th className="text-label-12 text-weight-medium text-color-secondary" key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ cells, isClass, name }) => (
            <tr key={name}>
              {isClass || name.startsWith("--") ? (
                <th className="text-label-12-mono text-color-secondary" scope="row">
                  <code data-class-reference={isClass ? name : undefined}>{name}</code>
                </th>
              ) : <th className="text-label-13 text-weight-medium" scope="row">{name}</th>}
              {cells.map((cell, index) => <td key={columns[index + 1]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
