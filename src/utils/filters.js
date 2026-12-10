export const DEFAULT_FILTERS = { type: "ALL", from: "", to: "", sortBy: "date", order: "desc" };

export const countActiveFilters = (filters) =>
  Number(filters.type !== "ALL") + Number(Boolean(filters.from)) + Number(Boolean(filters.to));
