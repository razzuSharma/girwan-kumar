"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { AccentThemeProvider } from "@razzusharma/accent-theme";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function InnerThemeProvider({ children }: { children: ReactNode }) {
  // Safe to read localStorage here: the only theme-dependent UI (ThemeToggle)
  // renders after mount, so there's no hydration mismatch.
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}


export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    // Accent colour is written to --accent-primary / --accent-accent / --accent-ring
    // (bare HSL triplets) and consumed in globals.css. The prefix keeps it from
    // overwriting the theme tokens; its own base CSS is not needed. Its dark-mode
    // shade swap is off: it also follows the OS setting, and the lighter shade
    // made white-on-teal text unreadable. Dark tweaks live in globals.css instead.
    <AccentThemeProvider
      defaultColor="teal"
      cssVariablePrefix="accent"
      injectCSS={false}
      enableDarkMode={false}
    >
      <InnerThemeProvider>
        {children}
      </InnerThemeProvider>
    </AccentThemeProvider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
