import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Columns3, Palette, Plus, Rows3, Table2, type LucideIcon } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { TemplateGallery } from "@/components/template-gallery/TemplateGallery";
import { SpreadsheetToolbar } from "@/components/spreadsheet/SpreadsheetToolbar";
import { SpreadsheetPreview } from "@/components/spreadsheet/SpreadsheetPreview";
import { GlobalStylePanel } from "@/components/customization/GlobalStylePanel";
import { RowStylePanel } from "@/components/customization/RowStylePanel";
import { ColumnStylePanel } from "@/components/customization/ColumnStylePanel";
import { ExportDialog } from "@/components/export/ExportDialog";
import { Button } from "@/components/ui/controls";
import { AddCountButton } from "@/components/ui/AddCountButton";
import { getTemplate } from "@/data/templates";
import { useSpreadsheet, type SidebarTab } from "@/store/spreadsheet-store";
import { cn } from "@/lib/utils";

const TABS: { id: SidebarTab; label: string; icon: LucideIcon }[] = [
  { id: "table", label: "Kiểu bảng", icon: Palette },
  { id: "row", label: "Hàng", icon: Rows3 },
  { id: "col", label: "Cột", icon: Columns3 },
];

export default function ExcelTemplatePage() {
  const view = useSpreadsheet((s) => s.view);
  const openTemplate = useSpreadsheet((s) => s.openTemplate);
  const [params, setParams] = useSearchParams();

  // Cho phép mở thẳng một mẫu bằng /tools/excel-template?mau=<id>
  useEffect(() => {
    const id = params.get("mau");
    if (id && getTemplate(id)) {
      openTemplate(id);
      setParams({}, { replace: true });
    }
  }, [params, openTemplate, setParams]);

  useEffect(() => {
    document.title = view === "editor" ? "Tùy chỉnh mẫu - Tool Hubs" : "Thư viện mẫu - Tool Hubs";
  }, [view]);

  return view === "gallery" ? (
    <div className="min-h-[100dvh]">
      <AppHeader back />
      <main>
        <TemplateGallery onUse={openTemplate} />
      </main>
    </div>
  ) : (
    <Editor />
  );
}

function Editor() {
  const st = useSpreadsheet();
  const { doc, selection, tab } = st;
  const [exportOpen, setExportOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  // Phím tắt hoàn tác / làm lại (không chặn khi đang gõ trong ô nhập).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        useSpreadsheet.getState().undo();
      } else if (k === "y" || (k === "z" && e.shiftKey)) {
        e.preventDefault();
        useSpreadsheet.getState().redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectAndOpen = (sel: Parameters<typeof st.select>[0]) => {
    st.select(sel);
    if (window.matchMedia("(max-width: 1023px)").matches) setPanelOpen(true);
  };

  const vis = doc.columns.filter((c) => !c.hidden);

  return (
    <div className="flex h-[100dvh] flex-col bg-bg">
      <SpreadsheetToolbar onExport={() => setExportOpen(true)} onOpenPanel={() => setPanelOpen(true)} onBack={st.backToGallery} />

      <div className="relative flex min-h-0 flex-1">
        {/* Sidebar (desktop) / bottom sheet (mobile) */}
        {panelOpen && (
          <button
            type="button"
            aria-label="Đóng bảng tùy chỉnh"
            onClick={() => setPanelOpen(false)}
            className="fixed inset-0 z-[50] bg-zinc-950/40 lg:hidden"
          />
        )}
        <aside
          aria-label="Bảng tùy chỉnh"
          className={cn(
            "z-[55] flex flex-col bg-surface lg:static lg:w-[368px] lg:shrink-0 lg:translate-y-0 lg:border-r lg:border-line lg:visible",
            "max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:h-[78dvh] max-lg:rounded-t-2xl max-lg:border-t max-lg:border-line max-lg:shadow-card max-lg:transition-[transform,visibility] max-lg:duration-300",
            panelOpen ? "max-lg:translate-y-0" : "max-lg:invisible max-lg:translate-y-full",
          )}
        >
          <div className="shrink-0 border-b border-line bg-surface p-3">
            <div role="tablist" aria-label="Nhóm tùy chỉnh" className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1 ring-1 ring-line ring-inset">
              {TABS.map((t) => {
                const on = tab === t.id;
                const hasSel = selection?.kind === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => st.setTab(t.id)}
                    className={cn(
                      "relative flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all duration-200",
                      on
                        ? "bg-accent text-accent-fg shadow-md"
                        : "text-muted hover:bg-surface hover:text-ink",
                    )}
                  >
                    <t.icon className="size-4" />
                    {t.label}
                    {hasSel && !on && <span aria-label="Đang chọn" className="absolute top-1.5 right-2 size-2 rounded-full bg-accent" />}
                  </button>
                );
              })}
            </div>
          </div>
          <div role="tabpanel" className="scroll-thin min-h-0 flex-1 overflow-y-auto bg-bg px-3 py-3 pb-10">
            {tab === "table" && <GlobalStylePanel />}
            {tab === "row" && <RowStylePanel />}
            {tab === "col" && <ColumnStylePanel />}
          </div>
          <div className="shrink-0 border-t border-line p-3 lg:hidden">
            <Button variant="primary" className="w-full" onClick={() => setPanelOpen(false)}>
              Xong
            </Button>
          </div>
        </aside>

        {/* Preview */}
        <main className="scroll-thin min-w-0 flex-1 overflow-auto bg-surface-2 p-4 sm:p-8">
          <div className="mx-auto w-fit max-w-full">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[13px] text-muted">
                <Table2 className="size-4" />
                <span className="font-medium text-ink">Xem trước</span>
                <span>
                  {doc.rows.length} hàng, {vis.length} cột
                </span>
              </div>
              <p className="hidden text-xs text-muted sm:block">Nhấn vào hàng hoặc tiêu đề cột để chỉnh riêng.</p>
            </div>

            {vis.length === 0 ? (
              <div className="grid place-items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface px-8 py-16 text-center">
                <p className="text-sm font-semibold text-ink">Tất cả cột đang bị ẩn</p>
                <p className="max-w-sm text-[13px] leading-relaxed text-muted">Mở tab Cột và nhấn biểu tượng con mắt để hiện lại ít nhất một cột.</p>
                <Button size="sm" onClick={() => st.setTab("col")}>
                  Mở danh sách cột
                </Button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-line-strong bg-white shadow-card">
                <SpreadsheetPreview
                  doc={doc}
                  selection={selection}
                  onSelectRow={(id) => selectAndOpen({ kind: "row", id })}
                  onSelectCol={(id) => selectAndOpen({ kind: "col", id })}
                />
                {doc.rows.length === 0 && (
                  <div className="grid place-items-center gap-2 border-t border-zinc-200 px-6 py-10 text-center">
                    <p className="text-sm font-semibold text-zinc-900">Bảng chưa có hàng nào</p>
                    <p className="text-[13px] text-zinc-600">Thêm hàng đầu tiên để xem cấu trúc bảng.</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <AddCountButton kind="row" label="Thêm hàng" icon={<Plus className="size-4" />} position="vào cuối bảng" onAdd={(n) => st.addRow(null, "below", n)} />
              <AddCountButton kind="col" label="Thêm cột" icon={<Plus className="size-4" />} position="vào cuối bảng" onAdd={(n) => st.addColumn(null, "right", n)} />
            </div>
          </div>
        </main>
      </div>

      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
    </div>
  );
}
