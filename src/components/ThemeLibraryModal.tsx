import { createPortal } from "react-dom";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";

export default function ThemeLibraryModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { themes, applyThemeById, renameTheme, deleteTheme } = useSettingsStore();
  const t = useT();

  if (!isOpen) return null;

  const swatchKeys: string[] = [
    "--color-primary",
    "--color-secondary",
    "--color-accent",
    "--color-surface",
    "--color-surface-light",
    "--color-text",
    "--color-border",
  ];

  return createPortal(
    <div className="fixed inset-0 pointer-events-none z-[2350]" role="dialog" aria-modal="true" aria-label={t.themeLibrary.title}>
      <div className="absolute right-0 top-0 h-full w-full max-w-xl translate-x-0 transform cyber-modal shadow-2xl transition-transform duration-300 pointer-events-auto">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3" style={{ color: "var(--color-text)" }}>
          <div className="text-sm font-semibold">{t.themeLibrary.title}</div>
          <button onClick={onClose} className="btn-surface rounded-md px-2 py-1 text-xs" aria-label={t.themeLibrary.close}>{t.themeLibrary.close}</button>
        </div>
        <div className="h-[calc(100%-48px)] overflow-auto p-4">
          {themes.length === 0 ? (
            <div className="text-sm opacity-75" style={{ color: "var(--color-text)" }}>{t.themeLibrary.empty}</div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {themes.map((t) => (
                <div key={t.id} className="cyber-card rounded-xl p-3">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm" style={{ color: "var(--color-text)" }}>{t.name}</div>
                      <div className="text-xs opacity-70" style={{ color: "var(--color-text)" }}>{t.themeLibrary.vars(Object.keys(t.vars).length)}</div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => applyThemeById(t.id)} className="btn-surface rounded-md px-2 py-1 text-xs" aria-label={`Apply theme ${t.name}`}>{t.themeLibrary.apply}</button>
                      <button onClick={() => { const name = prompt("Rename theme", t.name); if (name != null) renameTheme(t.id, name); }} className="btn-surface rounded-md px-2 py-1 text-xs" aria-label={`Rename theme ${t.name}`}>{t.themeLibrary.rename}</button>
                      <button onClick={() => deleteTheme(t.id)} className="rounded-md border border-red-400/30 bg-red-500/10 px-2 py-1 text-xs text-red-300 hover:border-red-400/60" aria-label={`Delete theme ${t.name}`}>{t.themeLibrary.delete}</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1" aria-label={t.themeLibrary.ariaPreview}>
                    {swatchKeys.map((k) => (
                      <div key={k} className="h-6 rounded-md border" title={k}
                        style={{
                          background: t.vars[k] || getComputedStyle(document.documentElement).getPropertyValue(k).trim(),
                          borderColor: "color-mix(in oklch, var(--color-border) 85%, transparent)"
                        }}
                        aria-hidden
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}


