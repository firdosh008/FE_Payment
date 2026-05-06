"use client";

import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggle, mounted } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      aria-pressed={isDark}
      // Hide the button's icon until we've read the persisted theme so we
      // don't flash the wrong icon — the visible chrome stays so layout
      // doesn't shift.
      className="focus-ring relative h-9 w-[68px] rounded-full border border-line/70 bg-surface/40 backdrop-blur-sm transition-colors hover:border-line-strong"
    >
      <span className="sr-only">Theme: {isDark ? "dark" : "light"}</span>
      <span
        aria-hidden="true"
        className={[
          "absolute top-1 h-7 w-7 rounded-full bg-amber transition-transform duration-300",
          "shadow-[0_2px_8px_-2px_rgb(var(--amber)/0.6)]",
          isDark ? "translate-x-1" : "translate-x-[-30px]",
          mounted ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-between px-2.5"
      >
        <SunIcon
          active={!isDark}
          className={mounted ? "opacity-100" : "opacity-0"}
        />
        <MoonIcon
          active={isDark}
          className={mounted ? "opacity-100" : "opacity-0"}
        />
      </span>
    </button>
  );
}

function SunIcon({
  active,
  className = "",
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      className={`transition-colors ${className} ${
        active ? "text-on-accent" : "text-ink-faint"
      }`}
    >
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4m0-12.8l-1.4 1.4m-10 10l-1.4 1.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon({
  active,
  className = "",
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      className={`transition-colors ${className} ${
        active ? "text-on-accent" : "text-ink-faint"
      }`}
    >
      <path
        d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"
        fill="currentColor"
      />
    </svg>
  );
}
