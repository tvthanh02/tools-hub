import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { Tool } from "@/data/tools";

export function ToolCard({ tool }: { tool: Tool }) {
  const { icon: Icon } = tool;
  return (
    <Link
      to={tool.to}
      className="group flex h-full min-h-[14rem] flex-col gap-4 rounded-2xl border border-line-strong bg-surface p-6 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-card"
    >
      <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-fg">
        <Icon className="size-5" />
      </span>
      <div className="grid gap-1.5">
        <h3 className="text-[17px] font-semibold tracking-tight text-ink">{tool.name}</h3>
        <p className="text-sm leading-relaxed text-muted">{tool.description}</p>
      </div>
      <div className="mt-auto flex items-center justify-between pt-2 text-[13px]">
        <span className="text-faint">{tool.category}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-accent">
          Mở công cụ <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
