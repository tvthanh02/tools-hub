import { Link } from "react-router-dom";
import { LayoutGrid } from "lucide-react";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 rounded-lg" aria-label="Tool Hubs, về trang chủ">
      <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-fg">
        <LayoutGrid className="size-4.5" strokeWidth={2} />
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-ink">Tool Hubs</span>
    </Link>
  );
}
