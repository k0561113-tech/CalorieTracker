import { createContext, useContext, useEffect, useState } from "react";
const ThemeContext = createContext(undefined);
function getInitialTheme() {
  // 1. Check localStorage
  const stored = localStorage.getItem("nutrilife-theme");
  if (stored === "light" || stored === "dark") return stored;
  // 2. Fall back to system preference
  if (window.matchMedia("(prefers-color-scheme: dark)").matches) return "dark";
  return "light";
}
function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}
export function ThemeProvider({
  children
}) {
  const [theme, setThemeState] = useState(() => {
    // Inline so SSR-safe; on client we derive from DOM/storage
    return "light";
  });
  useEffect(() => {
    const initial = getInitialTheme();
    setThemeState(initial);
    applyTheme(initial);
  }, []);
  const setTheme = newTheme => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    localStorage.setItem("nutrilife-theme", newTheme);
  };
  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };
  return <ThemeContext.Provider value={{
    theme,
    toggleTheme,
    setTheme
  }}>
            {children}
        </ThemeContext.Provider>;
}
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
