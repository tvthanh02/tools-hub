const KEY = "tool-hubs-recent";
const MAX = 4;

export function getRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function recordRecent(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([id, ...getRecent().filter((x) => x !== id)].slice(0, MAX)));
  } catch {
    /* localStorage bị chặn: bỏ qua, tính năng này chỉ là tiện ích */
  }
}
