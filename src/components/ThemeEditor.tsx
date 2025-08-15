import { useEffect, useMemo, useState } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";
import { HexColorPicker } from "react-colorful";
import * as culori from "culori";

type ThemeVars = Record<string, string>;

const DEFAULT_KEYS = [
  '--color-primary',
  '--color-secondary',
  '--color-accent',
  '--color-success',
  '--color-warning',
  '--color-error',
  '--color-cyber',
  '--color-neon',
  '--color-surface',
  '--color-surface-light',
  '--color-text',
  '--color-text-muted',
  '--color-border',
  '--color-border-glow',
];

export default function ThemeEditor() {
  const t = useT();
  const { themeVars, setThemeVars, resetThemeVars } = useSettingsStore();
  const [vars, setVars] = useState<ThemeVars>(() => Object.keys(themeVars).length ? themeVars : readVars());
  const [openPicker, setOpenPicker] = useState<string | null>(null);

  useEffect(() => {
    applyVars(vars);
    setThemeVars(vars);
  }, [vars, setThemeVars]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(vars, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'theme.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (file: File) => {
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      if (data && typeof data === 'object') setVars(data as ThemeVars);
    } catch {}
  };

  const toHex = (value: string): string => {
    // Try to parse any CSS color; fall back to current hex if invalid
    try {
      const c = culori.parse(value as any);
      if (!c) return normalizeHex(value) || '#ffffff';
      const hex = culori.formatHex(culori.rgb(c));
      return normalizeHex(hex) || '#ffffff';
    } catch {
      return normalizeHex(value) || '#ffffff';
    }
  };

  const fromHex = (hex: string): string => {
    const c = culori.parse(hex);
    if (!c) return hex;
    // Keep as hex; user can still type OKLCH in the text field
    return culori.formatHex(culori.rgb(c));
  };

  return (
    <div className="space-y-4" aria-label={t.themeEditor.title}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold" id="theme-editor-heading" style={{color: 'var(--color-text)'}}>{t.themeEditor.title}</h3>
        <div className="flex items-center gap-2">
          <button onClick={() => { setVars(readVars()); resetThemeVars(); }} className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white" aria-label="Reset theme variables">{t.settings.data.resetAll}</button>
          <input type="file" accept="application/json" className="hidden" id="theme-import" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); }} aria-label="Import theme JSON" />
          <label htmlFor="theme-import" className="cursor-pointer rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white" aria-label="Import theme from file">{t.settings.data.import}</label>
          <button onClick={exportJson} className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white" aria-label="Export theme JSON">{t.settings.data.export}</button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {DEFAULT_KEYS.map((key) => {
          const current = vars[key] ?? getComputedStyle(document.documentElement).getPropertyValue(key).trim();
          const hex = toHex(current);
          return (
            <div key={key} className="space-y-1">
              <label className="text-xs" style={{color: 'var(--color-text)'}} htmlFor={`var-${key.replace(/[^a-z0-9-]/gi,'')}`}>{key}</label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOpenPicker(openPicker === key ? null : key)}
                  className="h-8 w-8 rounded-md border border-white/10"
                  style={{ background: hex }}
                  title="Pick color"
                  aria-label={`Pick color for ${key}`}
                />
                <input
                  value={current}
                  onChange={(e) => setVars((v) => ({ ...v, [key]: e.target.value }))}
                  className="w-full rounded-lg border border-white/10 px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'color-mix(in oklch, var(--color-surface-light) 40%, transparent)',
                    color: 'var(--color-text)'
                  }}
                  id={`var-${key.replace(/[^a-z0-9-]/gi,'')}`}
                  placeholder="oklch(...) or #hex or color()"
                />
              </div>
              {openPicker === key && (
                <div className="rounded-lg border border-white/10 p-2" style={{background: 'color-mix(in oklch, var(--color-surface-light) 30%, transparent)'}}>
                  <HexColorPicker color={hex} onChange={(h) => setVars((v) => ({ ...v, [key]: fromHex(h) }))} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function readVars(): ThemeVars {
  const styles = getComputedStyle(document.documentElement);
  const out: ThemeVars = {};
  for (const key of DEFAULT_KEYS) {
    out[key] = styles.getPropertyValue(key).trim();
  }
  return out;
}

function applyVars(vars: ThemeVars) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
}

function normalizeHex(v: string): string | null {
  const m = v.trim().match(/^#?([0-9a-fA-F]{6})$/);
  return m ? `#${m[1]}` : null;
}
