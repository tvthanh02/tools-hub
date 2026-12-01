import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { IconButton } from "@/components/ui/controls";

export function ThemeToggle() {
  const { toggle } = useTheme();
  return (
    <IconButton label="Đổi giao diện sáng hoặc tối" onClick={toggle}>
      <Sun className="hidden size-[18px] dark:block" />
      <Moon className="size-[18px] dark:hidden" />
    </IconButton>
  );
}
