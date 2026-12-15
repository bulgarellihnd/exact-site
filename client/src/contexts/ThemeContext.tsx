import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";

type Theme = "light" | "dark";
const storageKey = "exact-theme-v2";
const isTheme = (value: string | null): value is Theme => value === "light" || value === "dark";
function readTheme(fallback: Theme): Theme {
  try {
    const saved = localStorage.getItem(storageKey);
    return isTheme(saved) ? saved : fallback;
  } catch { return fallback; }
}
interface ThemeContextType { theme: Theme; toggleTheme: () => void; switchable: boolean; }
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children, defaultTheme = "dark", switchable = true }: {
  children: ReactNode; defaultTheme?: Theme; switchable?: boolean;
}) {
  const [theme, setTheme] = useState<Theme>(() => readTheme(defaultTheme));
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try { localStorage.setItem(storageKey, theme); } catch { /* Theme still works when storage is unavailable. */ }
  }, [theme]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey && isTheme(event.newValue)) setTheme(event.newValue);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const toggleTheme = () => {
    if (switchable) setTheme(current => current === "dark" ? "light" : "dark");
  };
  return <ThemeContext.Provider value={{ theme, toggleTheme, switchable }}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
