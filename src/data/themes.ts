import type { SpreadsheetTheme } from "@/types/spreadsheet";

export interface ThemePreset {
  id: string;
  name: string;
  headerBackground: string;
  headerTextColor: string;
  oddRowColor: string;
  evenRowColor: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  { id: "blue", name: "Xanh doanh nghiệp", headerBackground: "#1D4ED8", headerTextColor: "#FFFFFF", oddRowColor: "#FFFFFF", evenRowColor: "#EFF6FF" },
  { id: "green", name: "Xanh lá", headerBackground: "#15803D", headerTextColor: "#FFFFFF", oddRowColor: "#FFFFFF", evenRowColor: "#F0FDF4" },
  { id: "violet", name: "Tím hiện đại", headerBackground: "#6D28D9", headerTextColor: "#FFFFFF", oddRowColor: "#FFFFFF", evenRowColor: "#F5F3FF" },
  { id: "gray", name: "Xám tối giản", headerBackground: "#E4E4E7", headerTextColor: "#27272A", oddRowColor: "#FFFFFF", evenRowColor: "#F4F4F5" },
  { id: "orange", name: "Cam ấm", headerBackground: "#C2410C", headerTextColor: "#FFFFFF", oddRowColor: "#FFFFFF", evenRowColor: "#FFF7ED" },
  { id: "mono", name: "Đen trắng", headerBackground: "#18181B", headerTextColor: "#FFFFFF", oddRowColor: "#FFFFFF", evenRowColor: "#F4F4F5" },
];

export const FONT_OPTIONS = [
  "Calibri",
  "Arial",
  "Tahoma",
  "Verdana",
  "Segoe UI",
  "Times New Roman",
  "Cambria",
  "Consolas",
];

export const FONT_SIZES = [9, 10, 11, 12, 13, 14, 16, 18];

export function baseTheme(presetId = "blue"): SpreadsheetTheme {
  const p = THEME_PRESETS.find((t) => t.id === presetId) ?? THEME_PRESETS[0];
  return {
    headerBackground: p.headerBackground,
    headerTextColor: p.headerTextColor,
    boldHeader: true,
    alternateRows: true,
    oddRowColor: p.oddRowColor,
    evenRowColor: p.evenRowColor,
    borders: true,
    outerBorder: true,
    fontFamily: "Calibri",
    fontSize: 11,
    defaultRowHeight: 28,
    freezeHeader: true,
    autoFilter: false,
  };
}

export function activePresetId(t: SpreadsheetTheme): string | null {
  const hit = THEME_PRESETS.find(
    (p) =>
      p.headerBackground.toLowerCase() === t.headerBackground.toLowerCase() &&
      p.headerTextColor.toLowerCase() === t.headerTextColor.toLowerCase() &&
      p.oddRowColor.toLowerCase() === t.oddRowColor.toLowerCase() &&
      p.evenRowColor.toLowerCase() === t.evenRowColor.toLowerCase(),
  );
  return hit?.id ?? null;
}
