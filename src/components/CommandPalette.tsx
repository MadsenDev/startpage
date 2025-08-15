import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiCommand, FiSettings, FiPlus, FiCrosshair, FiZap, FiSearch, FiEye, FiEyeOff, FiGrid, FiToggleLeft, FiSliders, FiAperture, FiSquare } from "react-icons/fi";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

export default function CommandPalette({ isOpen, onClose, onOpenSettings }: Props) {
  const t = useT();
  const {
    quickLinks,
    search,
    updateSearchSettings,
    setLocation,
    showClock, setShowClock,
    showQuickLinks, setShowQuickLinks,
    showWeather, setShowWeather,
    background, updateBackground,
    quickLinksUI, updateQuickLinksUI,
    accessibility, updateAccessibility,
    themes, applyThemeById,
    exportAll,
  } = useSettingsStore();

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key === "ArrowDown") { e.preventDefault(); setSelected((s) => Math.min(s + 1, items.length - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setSelected((s) => Math.max(s - 1, 0)); }
      if (e.key === "Enter") { e.preventDefault(); items[selected]?.action(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, selected]);

  const engineItems = useMemo(() => Object.entries(search.engines).map(([key, eng]) => ({
    id: `engine-${key}`,
    label: `${eng.name}`,
    icon: <FiZap className="w-4 h-4" />, 
    keywords: [`engine`, eng.name.toLowerCase(), key.toLowerCase()],
    action: () => { updateSearchSettings({ defaultEngine: key as any }); onClose(); },
  })), [search.engines, updateSearchSettings, onClose]);

  const commands = useMemo(() => ([
    {
      id: 'add-link',
      label: t.addLink.title,
      icon: <FiPlus className="w-4 h-4" />,
      keywords: ['add', 'link', 'new'],
      action: () => { window.dispatchEvent(new CustomEvent('open-add-link')); onClose(); },
    },
    { id: 'open-theme-editor', label: t.cmd.themeEditor, icon: <FiSliders className="w-4 h-4" />, keywords: ['theme','editor','customize','colors'], action: () => { window.dispatchEvent(new CustomEvent('open-theme-editor')); onClose(); } },
    { id: 'open-theme-library', label: t.cmd.themeLibrary, icon: <FiAperture className="w-4 h-4" />, keywords: ['theme','library','presets'], action: () => { window.dispatchEvent(new CustomEvent('open-theme-library')); onClose(); } },
    {
      id: 'settings',
      label: t.cmd.settings,
      icon: <FiSettings className="w-4 h-4" />,
      keywords: ['settings', 'preferences'],
      action: () => { onOpenSettings(); onClose(); },
    },
    {
      id: 'detect',
      label: t.cmd.detectLocation,
      icon: <FiCrosshair className="w-4 h-4" />,
      keywords: ['location', 'detect', 'geo'],
      action: async () => { await detectLocation(setLocation); onClose(); },
    },
    // visibility toggles
    { id: 'toggle-quicklinks', label: showQuickLinks ? 'Hide quick links' : 'Show quick links', icon: showQuickLinks ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />, keywords: ['quick','links','toggle','show','hide'], action: () => { setShowQuickLinks(!showQuickLinks); onClose(); } },
    { id: 'toggle-clock', label: showClock ? 'Hide clock' : 'Show clock', icon: showClock ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />, keywords: ['clock','time','toggle','show','hide'], action: () => { setShowClock(!showClock); onClose(); } },
    { id: 'toggle-weather', label: showWeather ? 'Hide weather' : 'Show weather', icon: showWeather ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />, keywords: ['weather','toggle','show','hide'], action: () => { setShowWeather(!showWeather); onClose(); } },
    // quick links ui
    { id: 'toggle-icons-only', label: quickLinksUI.iconsOnly ? 'Quick links: show labels' : 'Quick links: icons only', icon: <FiGrid className="w-4 h-4" />, keywords: ['quick','links','icons','labels','density'], action: () => { updateQuickLinksUI({ iconsOnly: !quickLinksUI.iconsOnly }); onClose(); } },
    { id: 'density-comfortable', label: 'Quick links density: comfortable', icon: <FiToggleLeft className="w-4 h-4" />, keywords: ['quick','links','density','comfortable'], action: () => { updateQuickLinksUI({ density: 'comfortable' }); onClose(); } },
    { id: 'density-compact', label: 'Quick links density: compact', icon: <FiToggleLeft className="w-4 h-4 rotate-180" />, keywords: ['quick','links','density','compact'], action: () => { updateQuickLinksUI({ density: 'compact' }); onClose(); } },
    // background
    { id: 'toggle-particles', label: background.particles ? 'Background: disable particles' : 'Background: enable particles', icon: <FiSquare className="w-4 h-4" />, keywords: ['background','particles','toggle'], action: () => { updateBackground({ particles: !background.particles }); onClose(); } },
    { id: 'toggle-noise', label: background.noise ? 'Background: disable noise' : 'Background: enable noise', icon: <FiSquare className="w-4 h-4" />, keywords: ['background','noise','toggle'], action: () => { updateBackground({ noise: !background.noise }); onClose(); } },
    // accessibility
    { id: 'toggle-high-contrast', label: accessibility.highContrast ? 'High contrast: off' : 'High contrast: on', icon: accessibility.highContrast ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />, keywords: ['accessibility','contrast','a11y'], action: () => { updateAccessibility({ highContrast: !accessibility.highContrast }); onClose(); } },
    { id: 'reduced-motion-system', label: 'Reduced motion: system', icon: <FiSliders className="w-4 h-4" />, keywords: ['accessibility','motion','system'], action: () => { updateAccessibility({ reducedMotion: 'system' }); onClose(); } },
    { id: 'reduced-motion-on', label: 'Reduced motion: on', icon: <FiSliders className="w-4 h-4" />, keywords: ['accessibility','motion','on'], action: () => { updateAccessibility({ reducedMotion: 'on' }); onClose(); } },
    { id: 'reduced-motion-off', label: 'Reduced motion: off', icon: <FiSliders className="w-4 h-4" />, keywords: ['accessibility','motion','off'], action: () => { updateAccessibility({ reducedMotion: 'off' }); onClose(); } },
    // quick apply themes
    ...themes.map(t => ({ id: `apply-theme-${t.id}`, label: `Apply theme: ${t.name}`, icon: <FiAperture className="w-4 h-4" />, keywords: ['theme','apply', t.name.toLowerCase()], action: () => { applyThemeById(t.id); onClose(); } })),
    // export
    { id: 'export-settings', label: t.cmd.exportSettings, icon: <FiSearch className="w-4 h-4" />, keywords: ['export','settings','json','backup'], action: () => { const data = exportAll(); const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'startpage-settings.json'; a.click(); URL.revokeObjectURL(url); onClose(); } },
    ...engineItems,
  ]), [engineItems, onOpenSettings, onClose, setLocation, showQuickLinks, setShowQuickLinks, showClock, setShowClock, showWeather, setShowWeather, quickLinksUI, updateQuickLinksUI, background, updateBackground, accessibility, updateAccessibility, themes, applyThemeById, exportAll]);

  const linkItems = useMemo(() => quickLinks.map((l) => ({
    id: `link-${l.id}`,
    label: l.label,
    icon: <img src={faviconFor(l.url) || ''} onError={(e) => ((e.currentTarget as HTMLImageElement).style.display='none')} className="w-4 h-4 rounded-sm"/>,
    keywords: [l.label.toLowerCase(), new URL(l.url).hostname],
    action: () => { window.open(l.url, '_blank'); onClose(); },
  })), [quickLinks, onClose]);

  const all = useMemo(() => [...commands, ...linkItems], [commands, linkItems]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 10);
    return all.filter(i => i.keywords.some(k => k.includes(q)) || i.label.toLowerCase().includes(q)).slice(0, 10);
  }, [query, all]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2200]" aria-modal="true" role="dialog" aria-labelledby="command-palette-heading">
      <div className="modal-overlay" onClick={onClose} />
      <div className="mx-auto mt-24 w-full max-w-xl" onClick={(e) => e.stopPropagation()}>
        <div className="rounded-2xl cyber-modal p-3 shadow-2xl" style={{color: 'var(--color-text)'}}>
          <div className="flex items-center gap-2 px-2 pb-2">
            <FiCommand className="opacity-70" aria-hidden />
            <h2 id="command-palette-heading" className="sr-only">{t.cmd.settings}</h2>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.cmd.placeholder}
              className="w-full bg-transparent py-2 outline-none placeholder:text-white/40"
              aria-label="Command input"
              style={{color: 'var(--color-text)'}}
            />
          </div>
          <div className="max-h-80 overflow-auto" role="listbox" aria-label="Command results">
            {items.length === 0 && (
              <div className="px-3 py-2 text-sm text-white/40">{t.common.noResults}</div>
            )}
            {items.map((it, i) => (
              <button key={it.id} onClick={it.action}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left ${i===selected?'bg-white/10 text-white':'text-white/80 hover:bg-white/10 hover:text-white'}`}
                role="option" aria-selected={i===selected}
              >
                <span aria-hidden>{it.icon}</span>
                <span className="truncate">{it.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// Also provide a named export for environments that prefer named imports
export { CommandPalette };

async function detectLocation(setLocation: (l: { lat: number; lon: number; city: string; country: string }) => void) {
  try {
    const pos = await getPosition();
    const { latitude, longitude } = pos.coords;
    const { city, country } = await reverseLookup(latitude, longitude);
    setLocation({ lat: latitude, lon: longitude, city, country });
  } catch {
    alert('Unable to detect location');
  }
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('no geo'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000 });
  });
}

async function reverseLookup(lat: number, lon: number): Promise<{ city: string; country: string }> {
  const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&addressdetails=1`);
  const json = await res.json();
  const address = json?.address || {};
  return {
    city: address.city || address.town || address.village || json?.name || '',
    country: address.country || address.country_code?.toUpperCase() || '',
  };
}

function faviconFor(url: string): string | null {
  try { const { host } = new URL(url); return `https://icons.duckduckgo.com/ip3/${host}.ico`; } catch { return null; }
}
