import * as Popover from "@radix-ui/react-popover";
import { CircleHelp } from "lucide-react";
import type { ExcelHelp } from "@/data/excel-help";

/** Biểu tượng hướng dẫn: cách làm cùng việc đó trong Excel thật. */
export function HelpTip({ help }: { help: ExcelHelp }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={`Hướng dẫn: ${help.title}`}
          className="inline-grid size-6 shrink-0 place-items-center rounded-full text-faint transition-colors hover:bg-surface-2 hover:text-accent data-[state=open]:bg-accent-soft data-[state=open]:text-accent"
        >
          <CircleHelp className="size-4" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-[85] w-[min(20rem,calc(100vw-1.5rem))] rounded-xl border border-line bg-surface p-4 shadow-card"
        >
          <p className="text-sm font-semibold text-ink">{help.title}</p>
          <ol className="mt-2.5 grid list-decimal gap-1.5 pl-4 text-[13px] leading-relaxed text-muted marker:text-faint">
            {help.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          {help.shortcut && (
            <p className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3 text-xs text-muted">
              Phím tắt:
              <kbd className="rounded-md border border-line-strong bg-surface-2 px-1.5 py-0.5 font-sans text-[11.5px] font-medium text-ink">
                {help.shortcut}
              </kbd>
            </p>
          )}
          <Popover.Arrow className="fill-surface stroke-line" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
