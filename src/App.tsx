import { useEffect, useMemo, useState } from "react";
import SearchBar from "./components/SearchBar";
import QuickLinks from "./components/QuickLinks";
import Clock from "./components/Clock";
import Weather from "./components/Weather";
import Settings from "./components/Settings";
import { useSettingsStore } from "./stores/settingsStore";
import { CommandPalette } from "./components/CommandPalette";
import ThemeEditorModal from "./components/ThemeEditorModal";
import Background from "./components/Background";
import ThemeLibraryModal from "./components/ThemeLibraryModal";
import Onboarding from "./components/Onboarding";
import { I18nProvider, useT } from "./i18n";

function applyCssVars(vars: Record<string, string>) {
  const root = document.documentElement as HTMLElement;
  for (const [k, v] of Object.entries(vars || {})) {
    if (k && typeof v === 'string' && v.trim()) {
      const key = k.startsWith('--') ? k : `--${k}`;
      root.style.setProperty(key, v);
    }
  }
}

function prefixVars(vars: Record<string, string>): Record<string,string> {
  const out: Record<string,string> = {};
  for (const [k,v] of Object.entries(vars)) out[k.startsWith('--') ? k : `--${k}`] = v;
  return out;
}

function parseTimeToMinutes(t: string): number {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(t || '');
  if (!m) return 0;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function determineIsDay(nowMin: number, dayStartMin: number, nightStartMin: number): boolean {
  if (dayStartMin === nightStartMin) return true;
  if (dayStartMin < nightStartMin) {
    return nowMin >= dayStartMin && nowMin < nightStartMin;
  }
  return nowMin >= dayStartMin || nowMin < nightStartMin;
}

function App() {
  const t = useT();
  const [openSettings, setOpenSettings] = useState(false);
  const [openPalette, setOpenPalette] = useState(false);
  const [openThemeEditor, setOpenThemeEditor] = useState(false);
  const [openThemeLibrary, setOpenThemeLibrary] = useState(false);
  
  const {
    accent,
    search,
    showClock,
    showQuickLinks,
    showWeather,
    scratchPad,
    setScratchPad,
    themeVars,
    scheduledTheme,
    accessibility,
    profile,
    onboarded,
    setOnboarded,
    locale,
  } = useSettingsStore();

  // Accent color var + apply themeVars instantly on change
  useEffect(() => {
    const root = document.documentElement;
    if (accent) root.style.setProperty("--accent", accent);
    // also reflect current themeVars immediately
    applyCssVars(prefixVars(themeVars || {}));
  }, [accent, themeVars]);

  // Accessibility data attributes (reduced motion, high contrast)
  useEffect(() => {
    const root = document.documentElement;

    const applyReduced = () => {
      if (accessibility.reducedMotion === 'on') {
        root.setAttribute('data-reduced-motion', 'on');
      } else if (accessibility.reducedMotion === 'off') {
        root.setAttribute('data-reduced-motion', 'off');
      } else {
        const prefers = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        root.setAttribute('data-reduced-motion', prefers ? 'on' : 'off');
      }
    };

    root.setAttribute('data-high-contrast', accessibility.highContrast ? 'true' : 'false');
    applyReduced();

    let media: MediaQueryList | undefined;
    const listener = () => applyReduced();
    if (accessibility.reducedMotion === 'system') {
      media = window.matchMedia('(prefers-reduced-motion: reduce)');
      media.addEventListener?.('change', listener);
    }
    return () => {
      media?.removeEventListener?.('change', listener);
    };
  }, [accessibility.reducedMotion, accessibility.highContrast]);

  // Apply theme variables (scheduled day/night or custom)
  useEffect(() => {
    let timer: number | undefined;

    const run = () => {
      const enabled = scheduledTheme?.enabled;
      if (enabled) {
        const now = new Date();
        const nowMin = now.getHours() * 60 + now.getMinutes();
        const dayStart = parseTimeToMinutes(scheduledTheme.dayStart || '07:00');
        const nightStart = parseTimeToMinutes(scheduledTheme.nightStart || '19:00');
        const isDay = determineIsDay(nowMin, dayStart, nightStart);
        const vars = isDay && Object.keys(scheduledTheme.day || {}).length > 0
          ? scheduledTheme.day
          : (!isDay && Object.keys(scheduledTheme.night || {}).length > 0
              ? scheduledTheme.night
              : themeVars);
        applyCssVars(vars || {});
      } else {
        applyCssVars(prefixVars(themeVars || {}));
      }
    };

    run();
    timer = window.setInterval(run, 60 * 1000);
    return () => { if (timer) window.clearInterval(timer); };
  }, [themeVars, scheduledTheme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isCmdK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (isCmdK) { e.preventDefault(); setOpenPalette((v) => !v); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const onOpenAdd = () => {
      const ev = new CustomEvent('open-add-link-ui');
      window.dispatchEvent(ev);
    };
    const onOpenTheme = () => { setOpenSettings(false); setOpenThemeEditor(true); };
    const onOpenThemeLibrary = () => { setOpenSettings(false); setOpenThemeLibrary(true); };
    window.addEventListener('open-add-link', onOpenAdd as any);
    window.addEventListener('open-theme-editor', onOpenTheme as any);
    window.addEventListener('open-theme-library', onOpenThemeLibrary as any);
    return () => {
      window.removeEventListener('open-add-link', onOpenAdd as any);
      window.removeEventListener('open-theme-editor', onOpenTheme as any);
      window.removeEventListener('open-theme-library', onOpenThemeLibrary as any);
    };
  }, []);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 5) return "Up late?";
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <I18nProvider locale={locale as any}>
    <div className="h-screen w-screen overflow-hidden">
      <Background />

      {/* Page */}
      <div className="relative mx-auto flex h-full max-w-[90rem] flex-col px-6">
        {/* Top bar */}
        <header className="flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <Logo />
            <h1 className="text-lg tracking-wide text-white/80">{greeting}{profile.name ? `, ${profile.name}` : ''}</h1>
          </div>

          <div className="flex items-center gap-3">
            {showWeather && <Weather compact />}
            <button
              onClick={() => setOpenPalette(true)}
              className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white/80 backdrop-blur hover:border-white/20 hover:text-white"
              aria-label={t.app.paletteTitle}
              title={t.app.paletteTitle}
            >
              ⌘K
            </button>
            <button
              onClick={() => { setOpenSettings(false); setOpenThemeEditor(true); }}
              className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white/80 backdrop-blur hover:border-white/20 hover:text-white"
              aria-label={t.app.themeTitle}
              title={t.app.themeTitle}
            >
              {t.app.themeBtn}
            </button>
            <button
              onClick={() => setOpenSettings(true)}
              className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white/80 backdrop-blur hover:border-white/20 hover:text-white"
              aria-label={t.settings.title}
              title={t.settings.tabs.general}
            >
              {t.app.settingsBtn}
            </button>
          </div>
        </header>

        {/* Center content */}
        <main className="grid flex-1 grid-rows-[auto_1fr] gap-6 pb-10">
          <section className="mx-auto w-full max-w-3xl">
            <SearchBar
              defaultEngine={search.defaultEngine}
              onEngineChange={(engine) => {
                useSettingsStore.getState().updateSearchSettings({ defaultEngine: engine });
              }}
            />
            <div className="mt-3 text-center text-xs text-white/50" aria-live="polite">
              {t.app.tips.focus} <kbd className="rounded-md bg-white/10 px-1.5 py-0.5">/</kbd> {t.app.tips.slashFocus} •
              <span className="mx-1"> </span>
              <kbd className="rounded-md bg-white/10 px-1.5 py-0.5">Tab</kbd> {t.app.tips.tabSwitch} •
              <kbd className="rounded-md bg-white/10 px-1.5 py-0.5">⌘/Ctrl+K</kbd> {t.app.tips.commands}
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_2fr_1fr]">
            {/* Left: Time */}
            {showClock && (
              <div className="rounded-2xl cyber-glass p-5 backdrop-blur-xl md:col-span-1">
                <Clock />
              </div>
            )}

            {/* Middle: Quick links */}
            {showQuickLinks && (
              <div className="rounded-2xl cyber-glass p-5 backdrop-blur-xl md:col-span-1">
                <QuickLinks />
              </div>
            )}

                {/* Right: Notes */}
                <div className="rounded-2xl cyber-glass p-0 backdrop-blur-xl md:col-span-1">
                  <ScratchPad value={scratchPad} onChange={setScratchPad} />
                </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="flex items-center justify-between py-4 text-xs text-white/40">
          <span>Startpage v2</span>
              <span className="inline-flex items-center gap-2" aria-live="polite">
            <Dot />
            {t.app.footer.holdS} <kbd className="rounded bg-white/10 px-1.5 py-0.5">S</kbd> {t.app.footer.forSettings} • <kbd className="rounded bg-white/10 px-1.5 py-0.5">⌘/Ctrl+K</kbd> {t.app.footer.forCommands}
          </span>
        </footer>
      </div>

      {openSettings && (
        <Settings onClose={() => setOpenSettings(false)} />
      )}

      <CommandPalette isOpen={openPalette} onClose={() => setOpenPalette(false)} onOpenSettings={() => setOpenSettings(true)} />

      <ThemeEditorModal isOpen={openThemeEditor} onClose={() => setOpenThemeEditor(false)} />
      <ThemeLibraryModal isOpen={openThemeLibrary} onClose={() => setOpenThemeLibrary(false)} />

      {/* Keyboard shortcut for settings (legacy) */}
      <KeyListener onKey={(k) => k === "s" && setOpenSettings((v) => !v)} />

      {!onboarded && (
        <Onboarding onDone={() => setOnboarded(true)} />
      )}
    </div>
    </I18nProvider>
  );
}

export default App;
function Logo() {
  return (
    <div className="relative">
      <div className="absolute -inset-2 -z-10 rounded-xl bg-[var(--accent,oklch(0.75_0.25_250))] opacity-20 blur-md" />
      <div className="flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 backdrop-blur">
        <svg width="18" height="18" viewBox="0 0 24 24" className="opacity-90" aria-hidden>
          <path d="M12 2l8 4v6c0 5.55-3.84 10.74-9 12-5.16-1.26-9-6.45-9-12V6l10-4z" fill="currentColor" />
        </svg>
        <span className="text-sm font-semibold tracking-wide">Start</span>
      </div>
    </div>
  );
}


function Dot() {
  return <span className="inline-block h-1.5 w-1.5 rounded-full bg-white/40" />;
}

function KeyListener({ onKey }: { onKey: (k: string) => void }) {
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.target && (e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        onKey("s");
      }
    };
    window.addEventListener("keydown", onDown);
    return () => window.removeEventListener("keydown", onDown);
  }, [onKey]);
  return null;
}

function ScratchPad({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { clearScratchPad } = useSettingsStore();
  const t = useT();

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-2 text-sm font-medium text-white/80">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M4 4h16v16H4z" fill="currentColor" opacity=".4"/><path d="M7 7h10v2H7zm0 4h10v2H7zm0 4h6v2H7z" fill="currentColor"/></svg>
          {t.scratchPad.title}
        </div>
        <button
          onClick={clearScratchPad}
          className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white"
        >
          {t.scratchPad.clear}
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.scratchPad.placeholder}
        className="h-full resize-none bg-transparent p-5 text-sm text-white/90 outline-none placeholder:text-white/30"
      />
    </div>
  );
}