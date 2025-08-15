import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiCheck, FiCheckCircle } from 'react-icons/fi';
import { useSettingsStore } from '../stores/settingsStore';
import { useT } from '../i18n';

interface Props {
  onDone: () => void;
}

export default function Onboarding({ onDone }: Props) {
  const t = useT();
  const {
    updateProfile,
    updateWeatherSettings,
    setUseGeolocation,
    setLocationPriority,
    setLocation,
    search,
    updateSearchSettings,
    setOnboarded,
    themes,
    applyThemeById,
    // addQuickLink, // unused after overhaul
    // quickLinks,   // unused after overhaul
    linkGroups,
    // addQuickLinkToGroup, // unused after overhaul
    initializeGroupsFromQuickLinks,
  } = useSettingsStore();

  // Steps definition
  const steps = useMemo(() => [
    { id: 'welcome', title: t.onboarding.steps.welcome, description: t.onboarding.welcomeBody },
    { id: 'theme', title: t.onboarding.steps.theme, description: ' ' },
    { id: 'name', title: t.onboarding.steps.name, description: ' ' },
    { id: 'location', title: t.onboarding.steps.location, description: ' ' },
    { id: 'weather', title: t.onboarding.steps.weather, description: ' ' },
    { id: 'search', title: t.onboarding.steps.search, description: ' ' },
    { id: 'links', title: t.onboarding.steps.links, description: ' ' },
    { id: 'finish', title: t.onboarding.steps.finish, description: ' ' },
  ] as const, [t]);

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [name, setName] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [results, setResults] = useState<Array<{ display: string; lat: number; lon: number; city: string; country: string }>>([]);
  const [provider, setProvider] = useState<'auto'|'open-meteo'|'openweathermap'>('auto');
  const [apiKey, setApiKey] = useState('');
  const [unit, setUnit] = useState<'celsius'|'fahrenheit'>('celsius');
  const [defaultEngine, setDefaultEngine] = useState(search.defaultEngine);
  const [loading, setLoading] = useState(false);
  const totalSteps = steps.length;

  const goNext = () => setCurrentStepIndex((i) => Math.min(i + 1, totalSteps - 1));
  const goPrev = () => setCurrentStepIndex((i) => Math.max(i - 1, 0));

  // Focus management: focus first input/button in step
  const stepRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = stepRef.current;
    if (!node) return;
    const focusable = node.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }, [currentStepIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setOnboarded(true); onDone(); }
      if ((e.key === 'Enter' || e.key === 'ArrowRight') && currentStepIndex < totalSteps - 1) { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowLeft' && currentStepIndex > 0) { e.preventDefault(); goPrev(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [currentStepIndex, totalSteps, onDone, setOnboarded]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!cityQuery.trim()) { setResults([]); return; }
      setLoading(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(cityQuery)}&addressdetails=1&limit=6`;
        const res = await fetch(url);
        const data = await res.json();
        if (cancelled) return;
        const mapped = (data || []).map((item: any) => {
          const address = item.address || {};
          const city = address.city || address.town || address.village || item.display_name?.split(',')[0] || '';
          const country = address.country || address.country_code?.toUpperCase() || '';
          return { display: item.display_name, lat: parseFloat(item.lat), lon: parseFloat(item.lon), city, country };
        });
        setResults(mapped);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    const id = window.setTimeout(run, 300);
    return () => { cancelled = true; window.clearTimeout(id); };
  }, [cityQuery]);

  // Theme selection
  const [selectedThemeId, setSelectedThemeId] = useState<string | undefined>(undefined);

  // Quick links suggestions
  const linkSuggestions: Array<{ group: string; items: Array<{ label: string; url: string; emoji: string }> }> = [
    {
      group: 'Communication',
      items: [
        { label: 'Gmail', url: 'https://mail.google.com', emoji: '📧' },
        { label: 'Outlook', url: 'https://outlook.office.com', emoji: '📨' },
        { label: 'Slack', url: 'https://slack.com', emoji: '💬' },
      ],
    },
    {
      group: 'Development',
      items: [
        { label: 'GitHub', url: 'https://github.com', emoji: '🐙' },
        { label: 'Stack Overflow', url: 'https://stackoverflow.com', emoji: '🧠' },
        { label: 'npm', url: 'https://www.npmjs.com', emoji: '📦' },
      ],
    },
    {
      group: 'Media',
      items: [
        { label: 'YouTube', url: 'https://youtube.com', emoji: '▶️' },
        { label: 'Spotify', url: 'https://open.spotify.com', emoji: '🎧' },
        { label: 'Netflix', url: 'https://www.netflix.com', emoji: '🎬' },
      ],
    },
    {
      group: 'Social',
      items: [
        { label: 'Reddit', url: 'https://www.reddit.com', emoji: '👽' },
        { label: 'Twitter', url: 'https://twitter.com', emoji: '🐦' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com', emoji: '💼' },
      ],
    },
  ];
  const [selectedLinkUrls, setSelectedLinkUrls] = useState<Set<string>>(new Set());
  const toggleLinkSelection = (url: string) => {
    setSelectedLinkUrls((prev) => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url); else next.add(url);
      return next;
    });
  };
  const selectAllLinks = () => {
    const all = new Set<string>();
    for (const group of linkSuggestions) for (const item of group.items) all.add(item.url);
    setSelectedLinkUrls(all);
  };
  const clearAllLinks = () => setSelectedLinkUrls(new Set());

  const finish = () => {
    if (name.trim()) updateProfile({ name: name.trim() });
    updateWeatherSettings({ provider, unit, openWeatherApiKey: provider==='openweathermap' && apiKey.trim() ? apiKey.trim() : undefined });
    if (defaultEngine && defaultEngine !== search.defaultEngine) updateSearchSettings({ defaultEngine });
    // Replace default quick links with selected ones (if any were chosen)
    try {
      const selectedItems: Array<{ label: string; url: string; emoji: string }> = [];
      for (const group of linkSuggestions) {
        for (const item of group.items) {
          if (selectedLinkUrls.has(item.url)) selectedItems.push(item);
        }
      }
      if (selectedItems.length > 0) {
        const newLinks = selectedItems.map((it) => ({ id: crypto.randomUUID(), label: it.label, url: it.url, emoji: it.emoji } as any));
        if ((linkGroups || []).length > 0) {
          // Replace links of the first group
          const updated = (linkGroups || []).map((g, idx) => idx === 0 ? { ...g, links: newLinks } : g);
          useSettingsStore.setState({ linkGroups: updated });
        } else {
          // Replace legacy quickLinks then initialize groups from them
          useSettingsStore.setState({ quickLinks: newLinks });
          initializeGroupsFromQuickLinks();
        }
      }
    } catch {}
    setOnboarded(true);
    onDone();
  };

  const { title: stepTitle, description: stepDescription } = steps[currentStepIndex];

  return (
    <div role="dialog" aria-modal className="fixed inset-0 z-[3000] grid place-items-center p-4 md:p-6">
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_0%,rgba(0,0,0,.9),rgba(0,0,0,.98))]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.99 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-5xl overflow-hidden rounded-2xl border border-white/20 bg-[color:var(--color-surface-light,#0f121c)] text-white shadow-2xl"
        aria-labelledby="onboarding-title"
      >
        {/* Header with progress */}
        <div className="border-b border-white/10">
          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <div id="onboarding-title" className="text-base font-semibold tracking-wide">{stepTitle}</div>
              <div className="mt-0.5 text-xs text-white/50">{stepDescription}</div>
            </div>
            <div className="text-xs text-white/50">Step {currentStepIndex + 1} of {totalSteps}</div>
          </div>
          <div className="h-1 w-full bg-white/10">
            <div className="h-full bg-[var(--accent,oklch(0.75_0.25_250))]" style={{ width: `${((currentStepIndex+1)/totalSteps)*100}%` }} />
          </div>
        </div>

        {/* Body with sidebar stepper and content */}
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr]">
          {/* Sidebar (desktop) */}
          <aside className="hidden border-r border-white/10 md:block">
            <nav aria-label="Setup steps" className="flex flex-col gap-1 p-4">
              {steps.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setCurrentStepIndex(i)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${i===currentStepIndex ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}`}
                >
                  <span>{s.title}</span>
                  {i < currentStepIndex && <FiCheck className="opacity-70" />}
                </button>
              ))}
            </nav>
          </aside>

          {/* Step content */}
          <section ref={stepRef} className="relative min-h-[22rem] p-5">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={currentStepIndex}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                {currentStepIndex === 0 && (
                  <div className="space-y-4">
                    <div className="text-2xl font-semibold">{t.onboarding.welcomeTitle}</div>
                    <p className="max-w-prose text-white/70">{t.onboarding.welcomeBody}</p>
                    <div className="mt-4 flex gap-2">
                      <button onClick={goNext} className="rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] px-4 py-2 text-sm text-black">{t.onboarding.getStarted}</button>
                      <button onClick={() => { setOnboarded(true); onDone(); }} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/80 hover:bg-white/5">{t.common.skip}</button>
                    </div>
                  </div>
                )}

              {currentStepIndex === 1 && (
                <div>
                  <div className="mb-2 text-white/70">Pick a theme to start. You can change it anytime.</div>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {(themes || []).map((t) => (
                      <button key={t.id} onClick={() => { setSelectedThemeId(t.id); applyThemeById(t.id); }}
                        className={`group relative overflow-hidden rounded-xl border p-3 text-left ${selectedThemeId===t.id ? 'border-[var(--accent,oklch(0.75_0.25_250))] bg-white/10' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
                        <div className="mb-2 flex items-center justify-between">
                          <div className="text-sm font-medium text-white/90">{t.name}</div>
                          {selectedThemeId===t.id && <FiCheckCircle className="text-[var(--accent,oklch(0.75_0.25_250))]" />}
                        </div>
                        <div className="grid grid-cols-5 gap-1 opacity-90">
                          {Object.entries(t.vars).slice(0,10).map(([k,v]) => (
                            <div key={k} className="h-6 rounded" style={{ background: String(v) }} />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {currentStepIndex === 2 && (
                <div className="space-y-3">
                   <label className="mb-1 block text-xs text-white/60">{t.onboarding.nameLabel}</label>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                    className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white outline-none placeholder:text-white/30" />
                   <div className="text-xs text-white/40">{t.onboarding.nameHint}</div>
                </div>
              )}

              {currentStepIndex === 3 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => { setUseGeolocation(true); setLocationPriority('geolocation'); }} className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15">{t.onboarding.deviceLocation}</button>
                    <button onClick={() => { setUseGeolocation(false); setLocationPriority('manual'); }} className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15">{t.onboarding.setManually}</button>
                  </div>
                  <div>
                    <input value={cityQuery} onChange={(e) => setCityQuery(e.target.value)} placeholder={t.onboarding.searchCityPlaceholder} className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white outline-none placeholder:text-white/30" />
                    {loading ? (
                      <div className="mt-2 text-xs text-white/50">Searching…</div>
                    ) : results.length > 0 ? (
                      <div className="mt-2 max-h-40 overflow-auto rounded-lg border border-white/10">
                        {results.map((r, i) => (
                          <button key={`${r.lat},${r.lon},${i}`} onClick={() => setLocation({ lat: r.lat, lon: r.lon, city: r.city, country: r.country })}
                            className="flex w-full items-start gap-3 border-b border-white/10 bg-white/10 px-3 py-2 text-left last:border-b-0 hover:bg-white/15">
                            <div className="text-sm text-white/90">{r.city}{r.country ? `, ${r.country}` : ''}</div>
                            <div className="text-xs text-white/50">{r.display}</div>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              {currentStepIndex === 4 && (
                <div className="space-y-4">
                  <div>
                    <div className="mb-1 text-xs text-white/60">{t.onboarding.provider}</div>
                    <div className="flex flex-wrap gap-2">
                      {(['auto','open-meteo','openweathermap'] as const).map((p) => (
                        <button key={p} onClick={() => setProvider(p)} className={`rounded-lg px-3 py-1 text-xs capitalize ${provider===p ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/15 bg-white/10 text-white/80 hover:bg-white/15'}`}>{p}</button>
                      ))}
                    </div>
                  </div>
                  {provider === 'openweathermap' && (
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.onboarding.apiKey}</label>
                      <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-white outline-none placeholder:text-white/30" placeholder="sk-..." />
                      <div className="mt-1 text-xs text-white/40">{t.onboarding.storedLocally}</div>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-white/70">{t.onboarding.units}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setUnit('celsius')} className={`rounded-lg px-3 py-1 text-xs ${unit === 'celsius' ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/15 bg-white/10 text-white/80 hover:bg-white/15'}`}>Celsius</button>
                      <button onClick={() => setUnit('fahrenheit')} className={`rounded-lg px-3 py-1 text-xs ${unit === 'fahrenheit' ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/15 bg-white/10 text-white/80 hover:bg-white/15'}`}>Fahrenheit</button>
                    </div>
                  </div>
                </div>
              )}

              {currentStepIndex === 5 && (
                <div>
                  <div className="mb-1 text-xs text-white/60">{t.onboarding.defaultSearch}</div>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(search.engines).map(([key, val]) => (
                      <button key={key} onClick={() => setDefaultEngine(key as any)} className={`rounded-lg px-3 py-1 text-xs ${defaultEngine===key ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/20 bg-white/10 text-white/80 hover:bg-white/15'}`}>{val.name}</button>
                    ))}
                  </div>
                </div>
              )}

              {currentStepIndex === 6 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-white/70">{t.onboarding.linksPickSome}</div>
                    <div className="flex gap-2 text-xs">
                      <button onClick={selectAllLinks} className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 hover:bg-white/15">{t.onboarding.selectAll}</button>
                      <button onClick={clearAllLinks} className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 hover:bg-white/15">{t.onboarding.clear}</button>
                    </div>
                  </div>
                  <div className="space-y-4">
                    {linkSuggestions.map((group) => (
                      <div key={group.group}>
                        <div className="mb-2 text-xs uppercase tracking-wide text-white/50">{group.group}</div>
                        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                          {group.items.map((item) => {
                            const selected = selectedLinkUrls.has(item.url);
                            return (
                              <button key={item.url} onClick={() => toggleLinkSelection(item.url)}
                                className={`flex items-center gap-2 rounded-xl border p-3 text-left ${selected ? 'border-[var(--accent,oklch(0.75_0.25_250))] bg-white/10' : 'border-white/15 bg-white/5 hover:bg-white/10'}`}>
                                <span className="text-lg" aria-hidden>{item.emoji}</span>
                                <span className="text-sm text-white/90">{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStepIndex === 7 && (
                <div className="space-y-3">
                  <div className="text-2xl font-semibold">{t.onboarding.allSetTitle}</div>
                  <div className="text-white/70">{t.onboarding.allSetBody}</div>
                </div>
              )}
            </motion.div>
            </AnimatePresence>
          </section>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
          <button onClick={() => { setOnboarded(true); onDone(); }} className="text-xs text-white/60 underline underline-offset-4">{t.common.skip}</button>
          <div className="flex items-center gap-2">
            <button onClick={goPrev} disabled={currentStepIndex === 0} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm ${currentStepIndex===0 ? 'cursor-not-allowed border-white/10 text-white/30' : 'border-white/15 text-white/80 hover:bg-white/10'}`}>
              <FiArrowLeft /> {t.common.back}
            </button>
            {currentStepIndex < totalSteps - 1 ? (
              <button onClick={goNext} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] px-4 py-2 text-sm text-black">
                {t.common.next} <FiArrowRight />
              </button>
            ) : (
              <button onClick={finish} className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] px-4 py-2 text-sm text-black">
                <FiCheck /> {t.common.finish}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}


