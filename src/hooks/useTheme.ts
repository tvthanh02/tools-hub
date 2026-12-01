import { useCallback, useEffect, useState } from "react";

type Mode = "light" | "dark" | "system";
const KEY = "sheetcraft-theme";

function read(): Mode {
  try {
    const v = localStorage.getItem(KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
  } catch {
    /* bỏ qua */
  }
  return "system";
}

function apply(mode: Mode) {
  const dark = mode === "dark" || (mode === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

export function useTheme() {
  const [mode, setMode] = useState<Mode>(read);

  useEffect(() => {
    apply(mode);
    if (mode !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  const toggle = useCallback(() => {
    const isDark = document.documentElement.classList.contains("dark");
    const next: Mode = isDark ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* bỏ qua */
    }
    setMode(next);
  }, []);

  return { mode, toggle };
}
