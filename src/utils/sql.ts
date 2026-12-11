// Helpers to build safe SQL with $1, $2 params

export interface ISqlFragment {
  text: string;
  values: unknown[];
}

// { status: "open" } -> "WHERE status = $1"
export const buildWhere = (filters: Record<string, unknown>, startAt = 1): ISqlFragment => {
  const entries = Object.entries(filters).filter(([, value]) => value !== undefined);
  return {
    text: entries.length
      ? "WHERE " + entries.map(([column], i) => `${column} = $${startAt + i}`).join(" AND ")
      : "",
    values: entries.map(([, value]) => value),
  };
};

// { title: "x" } -> "title = $1"
export const buildSet = (fields: Record<string, unknown>, startAt = 1): ISqlFragment => {
  const entries = Object.entries(fields).filter(([, value]) => value !== undefined);
  return {
    text: entries.map(([column], i) => `${column} = $${startAt + i}`).join(", "),
    values: entries.map(([, value]) => value),
  };
};
