import { useEffect, useRef, useState } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { FiX, FiDownload, FiRotateCcw, FiCrosshair, FiMapPin, FiSearch } from "react-icons/fi";
import { useT } from "../i18n";

type EngineKey = "google" | "duckduckgo" | "bing" | "youtube" | "github" | "mdn";

type SearchResult = {
  display: string;
  lat: number;
  lon: number;
  city: string;
  country: string;
};

type TabKey = 'general' | 'background' | 'themes' | 'search' | 'location' | 'data' | 'accessibility' | 'about';

export default function Settings({
  onClose,
}: {
  onClose: () => void;
}) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const {
    search,
    updateSearchSettings,
    weather,
    updateWeatherSettings,
    showClock,
    setShowClock,
    showQuickLinks,
    setShowQuickLinks,
    showWeather,
    setShowWeather,
    clearScratchPad,
    resetToDefaults,
    // Location
    location,
    useGeolocation,
    setUseGeolocation,
    locationPriority,
    setLocationPriority,
    setLocation,
    // Background
    background,
    updateBackground,
    // Quick links UI
    quickLinksUI,
    updateQuickLinksUI,
    // Scheduled Theme
    scheduledTheme,
    updateScheduledTheme,
    captureCurrentAsDay,
    captureCurrentAsNight,
    // Accessibility
    accessibility,
    updateAccessibility,
    // Export/Import
    exportAll,
    importAll,
    profile,
    updateProfile,
    // themes,
    locale,
    setLocale,
    saveCurrentAsTheme,
    // applyThemeById,
    // renameTheme,
    // deleteTheme,
  } = useSettingsStore();

  const [active, setActive] = useState<TabKey>('general');

  // Location search state
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [locLoading, setLocLoading] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [onClose]);



  const handleResetAll = () => {
    if (!confirm(t.settings.data.resetConfirm)) return;
    resetToDefaults();
    clearScratchPad();
    window.location.reload();
  };

  const handleExport = () => {
    const data = exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'startpage-settings.json'; a.click();
    URL.revokeObjectURL(url);
  };
  const onImportFile = async (file: File) => {
    const text = await file.text();
    importAll(text);
    alert(t.settings.data.importDone);
  };

  const detectLocation = async () => {
    setLocLoading(true);
    try {
      const pos = await getPosition();
      const { latitude, longitude } = pos.coords;
      const { city, country } = await reverseLookup(latitude, longitude);
      setLocation({ lat: latitude, lon: longitude, city, country });
    } catch {
      alert("Unable to get device location.");
    } finally {
      setLocLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const id = setTimeout(async () => {
      if (!query.trim()) { setResults([]); return; }
      try {
        setLocLoading(true);
        const r = await searchLocation(query.trim());
        setResults(r);
      } finally {
        setLocLoading(false);
      }
    }, 350);
    return () => clearTimeout(id);
  }, [query]);

  const TabBtn = ({ k, label }: { k: TabKey; label: string }) => (
    <button onClick={() => setActive(k)}
      className={`rounded-lg px-3 py-1.5 text-xs transition border ${
        active===k
          ? 'bg-white/10 border-white/20'
          : 'bg-white/5 border-white/10 hover:border-white/20'
      }`}
      style={{ color: 'var(--color-text)' }}
      role="tab"
      aria-selected={active===k}
      aria-controls={`panel-${k}`}
      id={`tab-${k}`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="modal-overlay" onClick={onClose} />
      <div ref={ref} className="w-full max-w-3xl rounded-2xl cyber-modal text-sm shadow-2xl max-h-[90vh] overflow-hidden">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-3" style={{color: 'var(--color-text)'}}>
          <h3 id="settings-title" className="text-base font-semibold" style={{color: 'var(--color-text)'}}>{t.settings.title}</h3>
          <button onClick={onClose} className="btn-surface rounded-lg px-2 py-1 text-xs" aria-label={t.settings.close}>
            <FiX className="w-4 h-4" />
          </button>
        </header>

        {/* Sidebar tabs + content */}
        <div className="grid grid-cols-[220px_1fr] max-h-[70vh]">
          <aside className="cyber-aside p-3" role="tablist" aria-label={t.settings.sections} aria-orientation="vertical">
            <div className="flex flex-col gap-1">
              <div className="px-2 pb-2 text-xs opacity-80" style={{color: 'var(--color-text)'}}>{t.settings.sections}</div>
              <TabBtn k="general" label={t.settings.tabs.general} />
              <TabBtn k="background" label={t.settings.tabs.background} />
              <TabBtn k="themes" label={t.settings.tabs.themes} />
              <TabBtn k="search" label={t.settings.tabs.search} />
              <TabBtn k="location" label={t.settings.tabs.location} />
              <TabBtn k="data" label={t.settings.tabs.data} />
              <TabBtn k="accessibility" label={t.settings.tabs.accessibility} />
              <TabBtn k="about" label={t.settings.tabs.about} />
            </div>
          </aside>

          <div className="overflow-y-auto p-5 space-y-6">
          {active === 'general' && (
            <section id="panel-general" role="tabpanel" aria-labelledby="tab-general">
              {/* Language */}
              <section className="rounded-lg border border-[var(--color-border)] p-4" style={{ borderColor: 'color-mix(in oklch, var(--color-border) 45%, transparent)' }}>
                <div className="mb-2 font-medium text-white/80">{t.settings.general.language}</div>
                <div className="max-h-48 overflow-y-auto grid grid-cols-1 gap-2">
                  {([
                    { code: 'en', name: 'English', native: 'English' },
                    { code: 'es', name: 'Spanish', native: 'Español' },
                    { code: 'fr', name: 'French', native: 'Français' },
                    { code: 'de', name: 'German', native: 'Deutsch' },
                    { code: 'ja', name: 'Japanese', native: '日本語' },
                    { code: 'no', name: 'Norwegian', native: 'Norsk' },
                  ] as const).map(lang => (
                    <button 
                      key={lang.code} 
                      onClick={() => setLocale(lang.code)} 
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                        locale === lang.code 
                          ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' 
                          : 'border border-white/10 bg-white/5 text-white/80 hover:border-white/20 hover:bg-white/10'
                      }`}
                      aria-pressed={locale === lang.code}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{lang.native}</span>
                        <span className="text-xs opacity-70">{lang.name}</span>
                      </div>
                      {locale === lang.code && (
                        <div className="h-2 w-2 rounded-full bg-black/20" />
                      )}
                    </button>
                  ))}
                </div>
              </section>

              {/* Interface */}
              <section className="mt-6">
                <div className="mb-2 font-medium text-white/80">{t.settings.general.interface}</div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.general.iconsOnly}</span>
                    <button 
                      onClick={() => {
                        if (quickLinksUI.density === 'compact') {
                          // If compact is enabled, switch to comfortable first
                          updateQuickLinksUI({ iconsOnly: !quickLinksUI.iconsOnly, density: 'comfortable' });
                        } else {
                          updateQuickLinksUI({ iconsOnly: !quickLinksUI.iconsOnly });
                        }
                      }} 
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${quickLinksUI.iconsOnly ? 'bg-[var(--accent,oklch(0.75_0.25_250))]' : 'bg-white/20'}`} 
                      aria-pressed={quickLinksUI.iconsOnly} 
                      aria-label="Toggle icons only for quick links"
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${quickLinksUI.iconsOnly ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.general.density}</span>
                    <div className="flex gap-1">
                      {(['comfortable','compact'] as const).map((opt) => (
                        <button 
                          key={opt} 
                          onClick={() => {
                            if (opt === 'compact' && quickLinksUI.iconsOnly) {
                              // If trying to enable compact while icons only is on, disable icons only first
                              updateQuickLinksUI({ density: opt, iconsOnly: false });
                            } else {
                              updateQuickLinksUI({ density: opt });
                            }
                          }} 
                          className={`px-3 py-1 text-xs rounded-lg ${quickLinksUI.density===opt ? 'btn-accent' : 'btn-surface'} ${opt === 'compact' && quickLinksUI.iconsOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                          disabled={opt === 'compact' && quickLinksUI.iconsOnly}
                        >
                          {opt === 'comfortable' ? t.settings.general.densityComfortable : t.settings.general.densityCompact}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.general.showClock}</span>
                    <button onClick={() => setShowClock(!showClock)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showClock ? 'btn-accent' : 'btn-surface'}`} aria-pressed={showClock} aria-label="Toggle clock visibility">
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showClock ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.general.showQuickLinks}</span>
                    <button onClick={() => setShowQuickLinks(!showQuickLinks)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showQuickLinks ? 'btn-accent' : 'btn-surface'}`} aria-pressed={showQuickLinks} aria-label="Toggle quick links visibility">
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showQuickLinks ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.general.showWeather}</span>
                    <button onClick={() => setShowWeather(!showWeather)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showWeather ? 'btn-accent' : 'btn-surface'}`} aria-pressed={showWeather} aria-label="Toggle weather visibility">
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showWeather ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </div>
              </section>
            </section>
          )}

          {active === 'background' && (
            <section id="panel-background" role="tabpanel" aria-labelledby="tab-background">
              <div className="mb-2 font-medium text-white/80">{t.settings.background.title}</div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/70">{t.settings.background.particles}</span>
                  <button onClick={() => updateBackground({ particles: !background.particles })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${background.particles ? 'btn-accent' : 'btn-surface'}`} aria-pressed={background.particles} aria-label="Toggle background particles">
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${background.particles ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">{t.settings.background.noise}</span>
                  <button onClick={() => updateBackground({ noise: !background.noise })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${background.noise ? 'btn-accent' : 'btn-surface'}`} aria-pressed={background.noise} aria-label="Toggle noise overlay">
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${background.noise ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {active === 'themes' && (
            <section id="panel-themes" role="tabpanel" aria-labelledby="tab-themes">
              <div className="mb-2 font-medium text-white/80">{t.settings.themes.scheduled}</div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/70">{t.settings.themes.enableSchedule}</span>
                  <button onClick={() => updateScheduledTheme({ enabled: !scheduledTheme.enabled })} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${scheduledTheme.enabled ? 'btn-accent' : 'btn-surface'}`} aria-pressed={scheduledTheme.enabled} aria-label="Toggle scheduled theme">
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${scheduledTheme.enabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs text-white/60">{t.settings.themes.dayStarts}</label>
                    <input type="time" value={scheduledTheme.dayStart} onChange={(e) => updateScheduledTheme({ dayStart: e.target.value })} className="input-surface w-full rounded-lg px-3 py-2 outline-none" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-white/60">{t.settings.themes.nightStarts}</label>
                    <input type="time" value={scheduledTheme.nightStart} onChange={(e) => updateScheduledTheme({ nightStart: e.target.value })} className="input-surface w-full rounded-lg px-3 py-2 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={captureCurrentAsDay} className="btn-surface rounded-lg px-3 py-2 text-xs" aria-label="Capture current theme as day">{t.settings.themes.captureDay}</button>
                  <button onClick={captureCurrentAsNight} className="btn-surface rounded-lg px-3 py-2 text-xs" aria-label="Capture current theme as night">{t.settings.themes.captureNight}</button>
                </div>
                <div className="pt-2">
                  <button onClick={() => window.dispatchEvent(new CustomEvent('open-theme-editor'))} className="btn-surface rounded-lg px-3 py-2 text-xs" aria-label="Open theme editor">{t.settings.themes.openEditor}</button>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <div className="mb-2 font-medium text-white/80">{t.settings.themes.libraryTitle}</div>
                <div className="mb-3 text-xs text-white/60">{t.settings.themes.libraryDesc}</div>
                <div className="flex flex-wrap items-center gap-2">
                  <button onClick={() => { const name = prompt('Theme name?') || 'My Theme'; saveCurrentAsTheme(name); }} className="btn-surface rounded-lg px-3 py-1.5 text-xs">{t.settings.themes.saveCurrent}</button>
                  <button onClick={() => { window.dispatchEvent(new CustomEvent('open-theme-library')); onClose(); }} className="btn-surface rounded-lg px-3 py-1.5 text-xs">{t.settings.themes.openLibrary}</button>
                </div>
                <div className="mt-3 text-xs opacity-70" style={{color: 'var(--color-text)'}}>{t.settings.themes.libraryHelp}</div>
              </div>
            </section>
          )}

          {active === 'search' && (
            <section id="panel-search" role="tabpanel" aria-labelledby="tab-search">
              <div className="mb-2 font-medium text-white/80">{t.settings.search.title}</div>
              <div className="flex flex-wrap gap-2">
                {(["google","duckduckgo","bing","youtube","github","mdn"] as EngineKey[]).map((k) => (
                  <button key={k} onClick={() => updateSearchSettings({ defaultEngine: k })} className={`rounded-xl border px-3 py-1.5 capitalize ${search.defaultEngine === k ? "border-white/30 bg-white/15" : "border-white/10 bg-white/5 hover:border-white/20"}`} aria-pressed={search.defaultEngine === k} aria-label={`Set search engine ${k}`}>{k}</button>
                ))}
              </div>
            </section>
          )}

          {active === 'location' && (
            <>
              <section id="panel-location" role="tabpanel" aria-labelledby="tab-location">
                <div className="mb-2 font-medium text-white/80">{t.settings.location.title}</div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.location.useGeo}</span>
                    <button onClick={() => setUseGeolocation(!useGeolocation)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${useGeolocation ? 'bg-[var(--accent,oklch(0.75_0.25_250))]' : 'bg-white/20'}`} aria-pressed={useGeolocation} aria-label="Toggle geolocation">
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${useGeolocation ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.location.priority}</span>
                    <div className="flex gap-1">
                      {(['geolocation','manual'] as const).map((opt) => (
                        <button key={opt} onClick={() => setLocationPriority(opt)} className={`rounded-lg px-3 py-1 text-xs capitalize ${locationPriority===opt ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/70 hover:border-white/20'}`}>{opt === 'geolocation' ? t.settings.location.priorityGeolocation : t.settings.location.priorityManual}</button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button onClick={detectLocation} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs hover:border-white/20 disabled:opacity-60" disabled={locLoading} aria-label={t.settings.location.detectNow}>
                      <FiCrosshair className="h-4 w-4" /> {t.settings.location.detectNow}
                    </button>
                    {location && (
                      <div className="text-xs text-white/60 inline-flex items-center gap-1">
                        <FiMapPin className="h-4 w-4" />
                        {location.city}, {location.country}
                      </div>
                    )}
                  </div>

                  {!useGeolocation && (
                    <div className="space-y-2">
                      <div className="relative">
                        <FiSearch className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-white/40" />
                        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.settings.location.searchPlaceholder} className="w-full rounded-lg border border-white/10 bg-white/5 px-8 py-2 text-white outline-none placeholder:text-white/40" aria-label={t.settings.location.searchPlaceholder} />
                      </div>

                      {results.length > 0 && (
                        <div className="max-h-56 overflow-auto rounded-lg border border-white/10 bg-white/5" role="listbox" aria-label={t.settings.location.resultsLabel}>
                          {results.map((r) => (
                            <button key={`${r.lat},${r.lon}-${r.display}`} className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-white/10" onClick={() => { setLocation({ lat: r.lat, lon: r.lon, city: r.city, country: r.country }); setResults([]); setQuery(""); }} role="option" aria-label={`Select ${r.city}${r.country ? ", "+r.country : ""}`}>
                              <FiMapPin className="mt-0.5 h-4 w-4 text-white/60" />
                              <div>
                                <div className="text-sm text-white/90">{r.city}{r.country ? `, ${r.country}` : ""}</div>
                                <div className="text-xs text-white/50">{r.display}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {/* Weather Settings */}
              <section aria-label="Weather settings section">
                <div className="mb-2 font-medium text-white/80">{t.settings.weather.title}</div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.weather.showWidget}</span>
                    <button onClick={() => setShowWeather(!showWeather)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showWeather ? 'bg-[var(--accent,oklch(0.75_0.25_250))]' : 'bg-white/20'}`} aria-pressed={showWeather} aria-label={t.settings.weather.showWidget}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showWeather ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-white/60">{t.settings.weather.provider}</label>
                    <div className="flex flex-wrap gap-2">
                      {(['auto','open-meteo','openweathermap'] as const).map((p) => (
                        <button key={p} onClick={() => updateWeatherSettings({ provider: p })} className={`rounded-lg px-3 py-1 text-xs capitalize ${weather.provider===p ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/70 hover:border-white/20'}`}>{p}</button>
                      ))}
                    </div>
                  </div>
                  {weather.provider === 'openweathermap' && (
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.settings.weather.apiKey}</label>
                      <input type="password" value={weather.openWeatherApiKey || ''} onChange={(e) => updateWeatherSettings({ openWeatherApiKey: e.target.value })} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none" placeholder="sk-..." />
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">{t.settings.weather.unit}</span>
                    <div className="flex gap-1">
                      <button onClick={() => updateWeatherSettings({ unit: 'celsius' })} className={`rounded-lg px-3 py-1 text-xs ${weather.unit === 'celsius' ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/70 hover:border-white/20'}`} aria-pressed={weather.unit === 'celsius'} aria-label={t.settings.weather.celsius}>{t.settings.weather.celsius}</button>
                      <button onClick={() => updateWeatherSettings({ unit: 'fahrenheit' })} className={`rounded-lg px-3 py-1 text-xs ${weather.unit === 'fahrenheit' ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/70 hover:border-white/20'}`} aria-pressed={weather.unit === 'fahrenheit'} aria-label={t.settings.weather.fahrenheit}>{t.settings.weather.fahrenheit}</button>
                    </div>
                  </div>
                </div>
              </section>
            </>
          )}

          {active === 'data' && (
            <section id="panel-data" role="tabpanel" aria-labelledby="tab-data">
              <div className="mb-2 font-medium text-white/80">{t.settings.data.title}</div>
              <div className="flex flex-wrap gap-2">
                <button onClick={handleResetAll} className="btn-surface rounded-xl px-3 py-1.5 flex items-center gap-2" aria-label={t.settings.data.resetAll}>
                  <FiRotateCcw className="w-4 h-4" /> {t.settings.data.resetAll}
                </button>
                <button onClick={handleExport} className="btn-surface rounded-xl px-3 py-1.5 flex items-center gap-2" aria-label={t.settings.data.export}>
                  <FiDownload className="w-4 h-4" /> {t.settings.data.export}
                </button>
                <input id="import-settings" type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImportFile(f); }} />
                <label htmlFor="import-settings" className="cursor-pointer btn-surface rounded-xl px-3 py-1.5">{t.settings.data.import}</label>
              </div>
            </section>
          )}

          {active === 'accessibility' && (
            <section id="panel-accessibility" role="tabpanel" aria-labelledby="tab-accessibility">
              <div className="mb-2 font-medium text-white/80">{t.settings.accessibility.title}</div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/70">{t.settings.accessibility.reduced}</span>
                  <div className="flex gap-1">
                    {(['system','on','off'] as const).map((opt) => (
                      <button key={opt} onClick={() => updateAccessibility({ reducedMotion: opt })}
                        className={`rounded-lg px-3 py-1 text-xs ${accessibility.reducedMotion===opt ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/70 hover:border-white/20'}`}
                        aria-pressed={accessibility.reducedMotion===opt}
                        aria-label={`${t.settings.accessibility.reduced} ${opt}`}>
                        {opt === 'system' ? t.settings.accessibility.reducedSystem : opt === 'on' ? t.settings.accessibility.reducedOn : t.settings.accessibility.reducedOff}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">{t.settings.accessibility.highContrast}</span>
                  <button onClick={() => updateAccessibility({ highContrast: !accessibility.highContrast })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${accessibility.highContrast ? 'bg-[var(--accent,oklch(0.75_0.25_250))]' : 'bg-white/20'}`}
                    aria-pressed={accessibility.highContrast}
                    aria-label={t.settings.accessibility.highContrast}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${accessibility.highContrast ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {active === 'about' && (
            <section id="panel-about" role="tabpanel" aria-labelledby="tab-about">
              <div className="mb-2 font-medium text-white/80">{t.settings.about.title}</div>
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-white/60">{t.settings.about.displayName}</label>
                  <input value={profile.name} onChange={(e) => updateProfile({ name: e.target.value })} placeholder={t.settings.about.displayPlaceholder} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white outline-none" />
                  <div className="mt-1 text-xs text-white/40">{t.settings.about.displayHint}</div>
                </div>
              </div>
            </section>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("no geo"));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 8000 });
  });
}

async function reverseLookup(lat: number, lon: number): Promise<{ city: string; country: string }> {
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&addressdetails=1`);
    const json = await res.json();
    const address = json?.address || {};
    return {
      city: address.city || address.town || address.village || json?.name || "",
      country: address.country || address.country_code?.toUpperCase() || "",
    };
  } catch {
    return { city: "", country: "" };
  }
}

async function searchLocation(q: string): Promise<SearchResult[]> {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(q)}&addressdetails=1&limit=6`;
  const res = await fetch(url);
  const data = await res.json();
  return (data || []).map((item: any) => {
    const address = item.address || {};
    const city = address.city || address.town || address.village || item.display_name?.split(',')[0] || "";
    const country = address.country || address.country_code?.toUpperCase() || "";
    return {
      display: item.display_name,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      city,
      country,
    } as SearchResult;
  });
}