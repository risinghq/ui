import { createSignal } from "solid-js";

import { DataTable } from "../../src/data-table.tsx";
import { Pagination } from "../../src/pagination.tsx";

/** Ten pages of buttons, then ten of links. */
export function Turning() {
  const [log, setLog] = createSignal("");
  const report = (page: number) => setLog((all) => `${all}${page},`);

  return (
    <>
      <Pagination label="Buttons" pageCount={10} onPageChange={report} />
      <Pagination
        label="Links"
        pageCount={10}
        getHref={(page) => `#page-${page}`}
        onPageChange={report}
      />
      <output>{log()}</output>
    </>
  );
}

const PEOPLE = Array.from({ length: 25 }, (_, i) => ({
  id: String(i + 1),
  name: `Person ${String(i + 1).padStart(2, "0")}`,
}));

/** Twenty-five people, ten to a page. */
export function Listing() {
  return (
    <DataTable
      label="People"
      columns={[{ key: "name", header: "Name" }]}
      rows={PEOPLE}
      rowKey={(person) => person.id}
      search={(person, query) => person.name.toLowerCase().includes(query)}
      pageSize={10}
    />
  );
}
