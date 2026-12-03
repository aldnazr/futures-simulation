const BOOT_SCRIPT = `(() => {
  try {
    const key = "futures-sim-theme";
    const stored = localStorage.getItem(key);
    const pref = stored === "light" || stored === "dark" ? stored : "system";
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const resolved = pref === "system" ? (dark ? "dark" : "light") : pref;
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.themePreference = pref;
  } catch {}
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />;
}
