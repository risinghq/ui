import {
  matchingRows,
  pageOfRows,
  type TableView,
} from "@risinghq/ui/table-view";
import { useReducer } from "react";

import { DataTable, type Column } from "../../src/data-table.tsx";
import { replace } from "../../src/own.ts";

type Person = { id: string; name: string };

const PEOPLE: Person[] = Array.from({ length: 25 }, (_, i) => ({
  id: String(i + 1),
  name: `Person ${String(i + 1).padStart(2, "0")}`,
}));

const COLUMNS: Column<Person>[] = [{ key: "name", header: "Name", sort: true }];

const isNamed = (person: Person, query: string) =>
  person.name.toLowerCase().includes(query);

/** What a server that holds the people sends for a view. */
function answerTo({ page, query, sort }: TableView) {
  const found = matchingRows({
    rows: PEOPLE,
    columns: COLUMNS,
    search: isNamed,
    query,
    sort,
  });
  return pageOfRows(found, { page, size: 10 });
}

/** The server answers when its button is pressed. */
export function Serving() {
  const [asked, ask] = useReducer(replace<TableView>, { page: 1, query: "" });
  const [answered, reply] = useReducer(
    replace<TableView | undefined>,
    undefined,
  );
  const answer = answered && answerTo(answered);

  return (
    <>
      <DataTable
        label="People"
        columns={COLUMNS}
        rows={answer?.rows ?? []}
        rowKey={(person) => person.id}
        search
        selectable
        pageSize={10}
        total={answer?.total}
        view={asked}
        onViewChange={ask}
        pending={asked !== answered}
      />
      <button type="button" onClick={() => reply(asked)}>
        Answer
      </button>
    </>
  );
}
