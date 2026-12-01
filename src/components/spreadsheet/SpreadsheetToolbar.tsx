import { ArrowLeft, Download, Redo2, SlidersHorizontal, Undo2 } from "lucide-react";
import { Button, IconButton } from "@/components/ui/controls";
import { useSpreadsheet } from "@/store/spreadsheet-store";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function SpreadsheetToolbar({
  onExport,
  onOpenPanel,
  onBack,
}: {
  onExport: () => void;
  onOpenPanel: () => void;
  onBack: () => void;
}) {
  const fileName = useSpreadsheet((s) => s.doc.fileName);
  const setFileName = useSpreadsheet((s) => s.setFileName);
  const canUndo = useSpreadsheet((s) => s.past.length > 0);
  const canRedo = useSpreadsheet((s) => s.future.length > 0);
  const undo = useSpreadsheet((s) => s.undo);
  const redo = useSpreadsheet((s) => s.redo);

  return (
    <div className="flex h-16 shrink-0 items-center gap-2 border-b border-line bg-surface px-3 sm:gap-3 sm:px-4">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-1">
        <ArrowLeft className="size-4" />
        <span className="hidden sm:inline">Thư viện mẫu</span>
      </Button>
      <div className="h-6 w-px bg-line" aria-hidden />
      <div className="min-w-0 flex-1">
        <label htmlFor="file-name" className="sr-only">
          Tên file
        </label>
        <input
          id="file-name"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          spellCheck={false}
          className="h-9 w-full max-w-xs rounded-lg border border-transparent bg-transparent px-2.5 text-sm font-semibold text-ink transition-colors hover:border-line-strong focus-visible:border-accent focus-visible:outline-none"
        />
      </div>
      <div className="flex items-center gap-0.5">
        <IconButton label="Hoàn tác (Ctrl+Z)" onClick={undo} disabled={!canUndo}>
          <Undo2 className="size-[18px]" />
        </IconButton>
        <IconButton label="Làm lại (Ctrl+Y)" onClick={redo} disabled={!canRedo}>
          <Redo2 className="size-[18px]" />
        </IconButton>
        <span className="hidden sm:block">
          <ThemeToggle />
        </span>
      </div>
      <Button size="sm" onClick={onOpenPanel} className="lg:hidden">
        <SlidersHorizontal className="size-4" aria-hidden /> <span className="max-sm:sr-only">Tùy chỉnh</span>
      </Button>
      <Button variant="primary" size="sm" onClick={onExport}>
        <Download className="size-4" /> Xuất file
      </Button>
    </div>
  );
}
