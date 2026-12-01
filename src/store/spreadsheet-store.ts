import { create } from "zustand";
import { getTemplate, templateToDoc } from "@/data/templates";
import { uid } from "@/data/templates/helpers";
import { THEME_PRESETS } from "@/data/themes";
import { ROW_TYPE_DEFAULTS, visibleColumns } from "@/lib/spreadsheet-styles";
import type {
  CellValue,
  ColumnDefinition,
  ColumnStyle,
  RowStyle,
  RowType,
  Selection,
  SpreadsheetDoc,
  SpreadsheetRow,
  SpreadsheetTheme,
} from "@/types/spreadsheet";

export type SidebarTab = "table" | "row" | "col";
const HISTORY_LIMIT = 100;
const COALESCE_MS = 700;

interface State {
  view: "gallery" | "editor";
  templateId: string | null;
  doc: SpreadsheetDoc;
  past: SpreadsheetDoc[];
  future: SpreadsheetDoc[];
  selection: Selection;
  tab: SidebarTab;
  lastKey: string | null;
  lastTime: number;

  openTemplate: (id: string) => void;
  backToGallery: () => void;
  resetToDefault: () => void;
  setTab: (tab: SidebarTab) => void;
  select: (sel: Selection) => void;
  undo: () => void;
  redo: () => void;

  setFileName: (name: string) => void;
  setSheetName: (name: string) => void;
  patchTheme: (patch: Partial<SpreadsheetTheme>) => void;
  applyThemePreset: (id: string) => void;

  addRow: (refId: string | null, where: "above" | "below", count?: number) => void;
  duplicateRow: (id: string) => void;
  deleteRow: (id: string) => void;
  moveRow: (id: string, dir: -1 | 1) => void;
  setRowType: (id: string, type: RowType, opts?: { allowMerge?: boolean }) => void;
  patchRowStyle: (id: string, patch: Partial<RowStyle>, key?: string) => void;
  setRowCell: (id: string, colId: string, value: CellValue) => void;

  addColumn: (refId: string | null, side: "left" | "right", count?: number) => void;
  deleteColumn: (id: string) => void;
  moveColumn: (id: string, dir: -1 | 1) => void;
  patchColumn: (id: string, patch: Partial<Omit<ColumnDefinition, "id" | "style">>, key?: string) => void;
  patchColumnStyle: (id: string, patch: Partial<ColumnStyle>, key?: string) => void;
}

const emptyDoc: SpreadsheetDoc = templateToDoc(getTemplate("custom")!);

/** Bỏ các khóa có giá trị undefined để "xóa" một thuộc tính style. */
function cleanStyle<T extends object>(style: T): T | undefined {
  const entries = Object.entries(style).filter(([, v]) => v !== undefined);
  return entries.length ? (Object.fromEntries(entries) as T) : undefined;
}

export const useSpreadsheet = create<State>((set, get) => {
  /** Áp một thay đổi lên bản sao của doc, ghi lịch sử (gộp các thay đổi liên tiếp cùng key). */
  const mutate = (recipe: (d: SpreadsheetDoc) => void, key?: string, nextSelection?: Selection) => {
    const s = get();
    const next = structuredClone(s.doc);
    recipe(next);
    const now = Date.now();
    const coalesce = key !== undefined && key === s.lastKey && now - s.lastTime < COALESCE_MS;
    const past = coalesce ? s.past : [...s.past, s.doc].slice(-HISTORY_LIMIT);
    set({
      doc: next,
      past,
      future: [],
      lastKey: key ?? null,
      lastTime: now,
      ...(nextSelection !== undefined ? { selection: nextSelection } : {}),
    });
  };

  const patchRow = (id: string, fn: (r: SpreadsheetRow) => void, key?: string) =>
    mutate((d) => {
      const r = d.rows.find((x) => x.id === id);
      if (r) fn(r);
    }, key);

  return {
    view: "gallery",
    templateId: null,
    doc: emptyDoc,
    past: [],
    future: [],
    selection: null,
    tab: "table",
    lastKey: null,
    lastTime: 0,

    openTemplate: (id) => {
      const t = getTemplate(id);
      if (!t) return;
      set({
        view: "editor",
        templateId: id,
        doc: templateToDoc(t),
        past: [],
        future: [],
        selection: null,
        tab: "table",
        lastKey: null,
      });
    },
    backToGallery: () => set({ view: "gallery", selection: null }),
    resetToDefault: () => {
      const t = getTemplate(get().templateId);
      if (!t) return;
      const s = get();
      set({
        doc: templateToDoc(t),
        past: [...s.past, s.doc].slice(-HISTORY_LIMIT),
        future: [],
        selection: null,
        tab: "table",
        lastKey: null,
      });
    },
    setTab: (tab) => set({ tab }),
    select: (selection) =>
      set({ selection, ...(selection ? { tab: selection.kind === "row" ? "row" : "col" } : {}) }),
    undo: () => {
      const s = get();
      if (!s.past.length) return;
      const prev = s.past[s.past.length - 1];
      set({ doc: prev, past: s.past.slice(0, -1), future: [s.doc, ...s.future], lastKey: null, selection: validSelection(s.selection, prev) });
    },
    redo: () => {
      const s = get();
      if (!s.future.length) return;
      const [next, ...rest] = s.future;
      set({ doc: next, past: [...s.past, s.doc], future: rest, lastKey: null, selection: validSelection(s.selection, next) });
    },

    setFileName: (name) => mutate((d) => void (d.fileName = name), "fileName"),
    setSheetName: (name) => mutate((d) => void (d.sheetName = name), "sheetName"),
    patchTheme: (patch) =>
      mutate((d) => void Object.assign(d.theme, patch), `theme:${Object.keys(patch).join(",")}`),
    applyThemePreset: (id) => {
      const p = THEME_PRESETS.find((x) => x.id === id);
      if (!p) return;
      mutate((d) => {
        d.theme.headerBackground = p.headerBackground;
        d.theme.headerTextColor = p.headerTextColor;
        d.theme.oddRowColor = p.oddRowColor;
        d.theme.evenRowColor = p.evenRowColor;
      });
    },

    addRow: (refId, where, count = 1) => {
      const n = Math.max(1, Math.min(200, Math.floor(count)));
      const fresh: SpreadsheetRow[] = Array.from({ length: n }, () => ({ id: uid("r"), type: "normal" as const, cells: {} }));
      mutate((d) => {
        const i = refId ? d.rows.findIndex((r) => r.id === refId) : d.rows.length - 1;
        const at = i < 0 ? d.rows.length : where === "above" ? i : i + 1;
        d.rows.splice(at, 0, ...fresh);
      }, undefined, { kind: "row", id: fresh[0].id });
      set({ tab: "row" });
    },
    duplicateRow: (id) => {
      const copyId = uid("r");
      mutate((d) => {
        const i = d.rows.findIndex((r) => r.id === id);
        if (i < 0) return;
        const copy = structuredClone(d.rows[i]);
        copy.id = copyId;
        d.rows.splice(i + 1, 0, copy);
      }, undefined, { kind: "row", id: copyId });
    },
    deleteRow: (id) => mutate((d) => void (d.rows = d.rows.filter((r) => r.id !== id)), undefined, null),
    moveRow: (id, dir) =>
      mutate((d) => {
        const i = d.rows.findIndex((r) => r.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= d.rows.length) return;
        [d.rows[i], d.rows[j]] = [d.rows[j], d.rows[i]];
      }),
    setRowType: (id, type, opts) =>
      patchRow(id, (r) => {
        const def = ROW_TYPE_DEFAULTS[type];
        r.type = type;
        r.style = def.style ? { ...def.style } : undefined;
        if (r.style && opts?.allowMerge === false) r.style.mergeAcross = false;
        if (def.text) {
          const cols = visibleColumns(get().doc);
          const first = cols[0];
          const empty = cols.every((c) => !r.cells[c.id] && r.cells[c.id] !== 0);
          if (first && empty) r.cells[first.id] = def.text;
        }
      }),
    patchRowStyle: (id, patch, key) =>
      patchRow(id, (r) => {
        r.style = cleanStyle({ ...(r.style ?? {}), ...patch });
      }, key ? `row:${id}:${key}` : undefined),
    setRowCell: (id, colId, value) =>
      patchRow(id, (r) => void (r.cells[colId] = value), `cell:${id}:${colId}`),

    addColumn: (refId, side, count = 1) => {
      const n = Math.max(1, Math.min(50, Math.floor(count)));
      const existing = get().doc.columns.filter((c) => c.header.startsWith("Cột mới")).length;
      const fresh: ColumnDefinition[] = Array.from({ length: n }, (_, k) => ({
        id: uid("c"),
        header: existing + k === 0 ? "Cột mới" : `Cột mới ${existing + k + 1}`,
        dataType: "text" as const,
        width: 18,
      }));
      mutate((d) => {
        const i = refId ? d.columns.findIndex((c) => c.id === refId) : d.columns.length - 1;
        const at = i < 0 ? d.columns.length : side === "left" ? i : i + 1;
        d.columns.splice(at, 0, ...fresh);
      }, undefined, { kind: "col", id: fresh[0].id });
      set({ tab: "col" });
    },
    deleteColumn: (id) =>
      mutate((d) => {
        if (d.columns.length <= 1) return;
        d.columns = d.columns.filter((c) => c.id !== id);
        for (const r of d.rows) delete r.cells[id];
      }, undefined, null),
    moveColumn: (id, dir) =>
      mutate((d) => {
        const i = d.columns.findIndex((c) => c.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= d.columns.length) return;
        [d.columns[i], d.columns[j]] = [d.columns[j], d.columns[i]];
      }),
    patchColumn: (id, patch, key) =>
      mutate((d) => {
        const c = d.columns.find((x) => x.id === id);
        if (c) Object.assign(c, patch);
      }, key ? `col:${id}:${key}` : undefined),
    patchColumnStyle: (id, patch, key) =>
      mutate((d) => {
        const c = d.columns.find((x) => x.id === id);
        if (c) c.style = cleanStyle({ ...(c.style ?? {}), ...patch });
      }, key ? `colstyle:${id}:${key}` : undefined),
  };
});

function validSelection(sel: Selection, doc: SpreadsheetDoc): Selection {
  if (!sel) return null;
  if (sel.kind === "row") return doc.rows.some((r) => r.id === sel.id) ? sel : null;
  return doc.columns.some((c) => c.id === sel.id) ? sel : null;
}
