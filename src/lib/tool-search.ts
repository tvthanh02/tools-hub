import type { Tool } from "@/data/tools";

export function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase();
}

/**
 * Tìm công cụ theo ý định: không phân biệt dấu/hoa thường, mọi từ gõ vào phải khớp.
 * Khớp ở tên được xếp trên khớp ở mô tả hoặc từ khóa.
 */
export function searchTools(tools: Tool[], query: string): Tool[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return tools;
  return tools
    .map((t) => {
      const name = normalize(t.name);
      const rest = normalize(`${t.description} ${t.category} ${t.keywords.join(" ")}`);
      let score = 0;
      for (const tok of tokens) {
        if (name.includes(tok)) score += 3;
        else if (rest.includes(tok)) score += 1;
        else return { t, score: -1 };
      }
      return { t, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.t);
}
