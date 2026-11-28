import { LogIn, Moon, PlayCircle, Sun } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export default function Nav({ theme, onToggleTheme, onTutorial, busy = false }) {
  const dark = theme === "dark";
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  return (
    <header className="sticky top-0 z-30">
      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="air-glass flex items-center justify-between gap-3 rounded-full px-4 py-2 sm:px-5">
          <a href="#top" className="air-focus flex items-center gap-2 rounded-full py-1">
            <span className="font-display text-[1.35rem] font-semibold tracking-tight text-[var(--ink)]">
              AirWise
            </span>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />
          </a>

          <p className="hidden text-[13px] font-medium text-[var(--ink-mute)] md:block">
            Breathe smarter through smog season
          </p>

          <div className="flex items-center gap-2">
            {!isLoadingAuth && !user ? (
              <button
                type="button"
                onClick={navigateToLogin}
                className="air-focus flex h-11 items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-[var(--chip-bg)] px-3.5 text-[13px] font-semibold text-[var(--ink)] transition-transform duration-300 hover:scale-105"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in
              </button>
            ) : null}

            <button
              type="button"
              onClick={onTutorial}
              aria-label="Watch the AirWise tutorial"
              className="air-focus flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--chip-bg)] text-[var(--ink)] transition-transform duration-300 hover:scale-105"
            >
              <PlayCircle className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              disabled={busy}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              aria-pressed={dark}
              className="air-focus flex h-11 w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--chip-bg)] text-[var(--ink)] transition-transform duration-300 hover:scale-105 disabled:opacity-50"
            >
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}