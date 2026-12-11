// Helpers to build safe SQL with $1, $2 params

export interface ISqlFragment {
  text: string;
  values: unknown[];
}

// Drop fields that were not sent
const definedEntries = (fields: Record<string, unknown>) =>
  Object.entries(fields).filter(([, value]) => value !== undefined);

// { status: "open" } -> "WHERE status = $1"
export const buildWhere = (filters: Record<string, unknown>): ISqlFragment => {
  const entries = definedEntries(filters);
  return {
    text: entries.length
      ? "WHERE " + entries.map(([column], i) => `${column} = $${i + 1}`).join(" AND ")
      : "",
    values: entries.map(([, value]) => value),
  };
};

// { title: "x" } -> "title = $1"
export const buildSet = (fields: Record<string, unknown>): ISqlFragment => {
  const entries = definedEntries(fields);
  return {
    text: entries.map(([column], i) => `${column} = $${i + 1}`).join(", "),
    values: entries.map(([, value]) => value),
  };
};
