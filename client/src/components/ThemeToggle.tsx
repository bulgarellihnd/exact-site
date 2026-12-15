import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export default function ThemeToggle({ onImage = false, className = "" }: { onImage?: boolean; className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro";
  return <button type="button" onClick={toggleTheme} aria-label={label} title={label}
    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${onImage
      ? "border-white/25 bg-black/20 text-white hover:border-white/55 hover:bg-black/40 focus-visible:outline-white"
      : "border-border text-foreground hover:border-foreground/50 hover:bg-muted focus-visible:outline-foreground"} ${className}`}>
    {theme === "dark" ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
  </button>;
}
