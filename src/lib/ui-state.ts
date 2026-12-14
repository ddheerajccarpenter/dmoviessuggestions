type List = { id: string; is_default?: boolean };

export function resolveListId(lists: List[], requested?: string) {
  return (
    lists.find((list) => list.id === requested) ??
    lists.find((list) => list.is_default) ??
    lists[0]
  )?.id ?? "";
}

export const LIST_NAME_LIMIT = 80;

export function listNameError(name: string, lists: { name: string }[]) {
  const normalized = name.trim().normalize();
  if (!normalized) return "Enter a list name.";
  if (normalized.length > LIST_NAME_LIMIT) return "Use up to 80 characters.";
  if (
    lists.some(
      (list) =>
        list.name.trim().normalize().toLowerCase() === normalized.toLowerCase()
    )
  ) {
    return "You already have a list with this name.";
  }
  return "";
}

const plurals = new Intl.PluralRules("en");
export function countLabel(n: number, unit: string) {
  return (
    n.toLocaleString("en") +
    "\u00a0" +
    unit +
    (plurals.select(n) === "one" ? "" : "s")
  );
}

// Replace only the current entry. Keep router metadata and unrelated query parameters.
export function setPageOption(
  name: string,
  value: string,
  extraState?: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  const url = new URL(location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  history.replaceState(
    extraState ? { ...(history.state || {}), ...extraState } : history.state,
    "",
    url
  );
}
