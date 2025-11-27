import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"
import { cn } from "../utils"

export function ThemeToggle({ className, showLabel = true }: { className?: string, showLabel?: boolean }) {
  const [theme, setTheme] = useState<"light" | "dark">("dark")

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(theme)
  }, [theme])

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
        className
      )}
    >
      {theme === "dark" ? (
        <>
          <Sun className="h-5 w-5 shrink-0" />
          {showLabel && <span>Light Mode</span>}
        </>
      ) : (
        <>
          <Moon className="h-5 w-5 shrink-0" />
          {showLabel && <span>Dark Mode</span>}
        </>
      )}
    </button>
  )
}
