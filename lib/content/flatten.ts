export function flattenStrings(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") {
    return prefix ? { [prefix]: value } : {};
  }
  if (Array.isArray(value)) {
    return value.reduce<Record<string, string>>((acc, item, index) => {
      Object.assign(acc, flattenStrings(item, prefix ? `${prefix}.${index}` : String(index)));
      return acc;
    }, {});
  }
  if (value && typeof value === "object") {
    return Object.entries(value).reduce<Record<string, string>>((acc, [key, item]) => {
      Object.assign(acc, flattenStrings(item, prefix ? `${prefix}.${key}` : key));
      return acc;
    }, {});
  }
  return {};
}

export function applyOverrides<T>(base: T, overrides: Record<string, string>): T {
  const copy = structuredClone(base);
  for (const [path, value] of Object.entries(overrides)) {
    if (typeof value !== "string") continue;
    setString(copy, path, value);
  }
  return copy;
}

function setString(root: unknown, path: string, value: string) {
  const parts = path.split(".");
  let cursor: unknown = root;
  for (let index = 0; index < parts.length - 1; index += 1) {
    if (!cursor || typeof cursor !== "object") return;
    cursor = (cursor as Record<string, unknown>)[parts[index]];
  }
  if (!cursor || typeof cursor !== "object") return;
  const last = parts[parts.length - 1];
  const record = cursor as Record<string, unknown>;
  if (typeof record[last] === "string") record[last] = value;
}
