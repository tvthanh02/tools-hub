import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useToasts } from "@/store/toast-store";
import { cn } from "@/lib/utils";

const icons = { success: CheckCircle2, error: XCircle, info: Info };

export function ToastHost() {
  const { toasts, dismiss } = useToasts();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] mx-auto flex w-full max-w-md flex-col gap-2 px-4"
    >
      {toasts.map((t) => {
        const Icon = icons[t.kind];
        return (
          <div
            key={t.id}
            role={t.kind === "error" ? "alert" : "status"}
            className="pointer-events-auto flex animate-[toast-in_0.25s_ease-out] items-center gap-3 rounded-xl border border-line bg-surface p-3.5 pr-3 text-sm text-ink shadow-card"
          >
            <Icon
              className={cn(
                "size-5 shrink-0",
                t.kind === "success" && "text-accent",
                t.kind === "error" && "text-danger",
                t.kind === "info" && "text-muted",
              )}
            />
            <p className="flex-1 leading-snug">{t.message}</p>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.run();
                  dismiss(t.id);
                }}
                className="rounded-md px-2 py-1 text-[13px] font-semibold text-accent hover:bg-accent-soft"
              >
                {t.action.label}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
