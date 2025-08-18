import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiCheck, FiCheckCircle, FiSearch } from 'react-icons/fi';
import { useSettingsStore } from '../stores/settingsStore';
import { useT } from '../i18n';
import Favicon from './Favicon';
import { quickLinkCatalog } from '../data/quickLinkCatalog';

// Language data for the animated welcome text
const welcomeMessages = [
  { lang: 'en', text: 'Welcome to Startpage' },
  { lang: 'es', text: 'Bienvenido a Startpage' },
  { lang: 'fr', text: 'Bienvenue sur Startpage' },
  { lang: 'de', text: 'Willkommen bei Startpage' },
  { lang: 'it', text: 'Benvenuto su Startpage' },
  { lang: 'pt', text: 'Bem-vindo ao Startpage' },
  { lang: 'ja', text: 'Startpageへようこそ' },
  { lang: 'ko', text: 'Startpage에 오신 것을 환영합니다' },
  { lang: 'zh', text: '欢迎使用 Startpage' },
  { lang: 'ru', text: 'Добро пожаловать в Startpage' },
];

// Characters for the flipping animation
const flipCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';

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
    locale,
    setLocale,
  } = useSettingsStore();

  // Animated welcome text state
  const [currentWelcomeIndex, setCurrentWelcomeIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animate welcome text every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating) {
        setIsAnimating(true);
        setTimeout(() => {
          setCurrentWelcomeIndex((prev) => (prev + 1) % welcomeMessages.length);
          setIsAnimating(false);
        }, 500);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isAnimating]);

  // Animated character component
  const AnimatedChar = ({ char, index }: { char: string; index: number }) => {
    const [displayChar, setDisplayChar] = useState(char);
    const [isFlipping, setIsFlipping] = useState(false);

    // Don't animate spaces or special characters
    const shouldAnimate = char !== ' ' && char !== '　' && char.trim() !== '';

    useEffect(() => {
      if (isAnimating && shouldAnimate) {
        setIsFlipping(true);
        let flipCount = 0;
        const maxFlips = 8 + Math.floor(Math.random() * 4); // 8-11 flips
        const flipInterval = setInterval(() => {
          if (flipCount < maxFlips) {
            setDisplayChar(flipCharacters[Math.floor(Math.random() * flipCharacters.length)]);
            flipCount++;
          } else {
            setDisplayChar(char);
            setIsFlipping(false);
            clearInterval(flipInterval);
          }
        }, 50 + (index * 10)); // Stagger the animation based on character position

        return () => clearInterval(flipInterval);
      }
    }, [char, isAnimating, index, shouldAnimate]);

    // For spaces, render them with explicit width
    if (!shouldAnimate) {
      return (
        <span 
          className="inline-block" 
          style={{ 
            width: char === ' ' ? '0.25em' : 'auto',
            whiteSpace: 'pre'
          }}
        >
          {char}
        </span>
      );
    }

    return (
      <motion.span
        key={`${char}-${index}-${isAnimating}`}
        initial={{ rotateX: 0 }}
        animate={{ 
          rotateX: isFlipping ? [0, 90, 0] : 0,
          scale: isFlipping ? [1, 1.1, 1] : 1
        }}
        transition={{ 
          duration: isFlipping ? 0.1 : 0.3,
          ease: "easeInOut"
        }}
        className="inline-block"
        style={{ 
          transformStyle: 'preserve-3d',
          transformOrigin: 'center bottom',
          whiteSpace: 'pre'
        }}
      >
        {displayChar}
      </motion.span>
    );
  };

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

  // Quick links suggestions - use the full catalog with translated categories
  const linkSuggestions = useMemo(() => 
    quickLinkCatalog.map(category => ({
      group: t.quickLinks.categories[category.id as keyof typeof t.quickLinks.categories] || category.name,
      items: category.items.map(item => ({
        ...item,
        emoji: item.emoji || '🔗' // Provide fallback emoji
      }))
    }))
  , [t.quickLinks.categories]);
  const [selectedLinkUrls, setSelectedLinkUrls] = useState<Set<string>>(new Set());
  const [linkSearchQuery, setLinkSearchQuery] = useState('');
  const [selectedLinkCategory, setSelectedLinkCategory] = useState<string>('all');
  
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

  // Filter links based on search and category
  const filteredLinkSuggestions = useMemo(() => {
    const query = linkSearchQuery.trim().toLowerCase();
    const category = selectedLinkCategory;
    
    return linkSuggestions.map(group => ({
      ...group,
      items: group.items.filter(item => {
        const matchesCategory = category === 'all' || group.group.toLowerCase() === category.toLowerCase();
        const matchesSearch = !query || 
          item.label.toLowerCase().includes(query) || 
          item.url.toLowerCase().includes(query) ||
          group.group.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      })
    })).filter(group => group.items.length > 0);
  }, [linkSuggestions, linkSearchQuery, selectedLinkCategory]);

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
          // Replace legacy quickLinks - groups will be initialized when QuickLinks component loads
          useSettingsStore.setState({ quickLinks: newLinks });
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
                  <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-8">
                    {/* Left side - Welcome text and buttons */}
                    <div className="space-y-4">
                      <div className="relative h-12 overflow-hidden">
                        <div className="flex items-center text-2xl font-semibold">
                          {welcomeMessages[currentWelcomeIndex].text.split('').map((char, index) => (
                            <AnimatedChar key={`${currentWelcomeIndex}-${index}`} char={char} index={index} />
                          ))}
                        </div>
                      </div>
                      <p className="max-w-prose text-white/70">{t.onboarding.welcomeBody}</p>
                      <div className="mt-4 flex gap-2">
                        <button onClick={goNext} className="rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] px-4 py-2 text-sm text-black">{t.onboarding.getStarted}</button>
                        <button onClick={() => { setOnboarded(true); onDone(); }} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/80 hover:bg-white/5">{t.common.skip}</button>
                      </div>
                    </div>

                    {/* Right side - Language selection */}
                    <div className="space-y-4">
                      <div>
                        <div className="text-lg font-medium text-white/90">{t.onboarding.languageTitle}</div>
                        <div className="text-sm text-white/60">{t.onboarding.languageSubtitle}</div>
                      </div>
                      <div className="space-y-2">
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
                            className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                              locale === lang.code 
                                ? 'border-[var(--accent,oklch(0.75_0.25_250))] bg-white/10 text-white' 
                                : 'border-white/15 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">
                                  {lang.native}
                                </div>
                                <div className="text-xs text-white/50">
                                  {lang.name}
                                </div>
                              </div>
                              {locale === lang.code && (
                                <div className="h-2 w-2 rounded-full bg-[var(--accent,oklch(0.75_0.25_250))]" />
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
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
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-white/70">{t.onboarding.linksPickSome}</div>
                    <div className="flex gap-2 text-xs">
                      <button onClick={selectAllLinks} className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 hover:bg-white/15">{t.onboarding.selectAll}</button>
                      <button onClick={clearAllLinks} className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 hover:bg-white/15">{t.onboarding.clear}</button>
                    </div>
                  </div>
                  
                  {/* Search and filter controls */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 rounded-lg border border-[#2a3246] bg-[#171b26] px-3 py-2">
                      <FiSearch className="opacity-60" />
                      <input 
                        value={linkSearchQuery} 
                        onChange={(e) => setLinkSearchQuery(e.target.value)} 
                        placeholder="Search sites..." 
                        className="w-full bg-transparent text-white outline-none placeholder:text-white/40" 
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button 
                        onClick={() => setSelectedLinkCategory('all')} 
                        className={`rounded-full px-3 py-1 text-xs ${selectedLinkCategory==='all' ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/80 hover:bg-white/10'}`}
                      >
                        All
                      </button>
                      {linkSuggestions.map((group) => (
                        <button 
                          key={group.group} 
                          onClick={() => setSelectedLinkCategory(group.group)} 
                          className={`rounded-full px-3 py-1 text-xs ${selectedLinkCategory===group.group ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/80 hover:bg-white/10'}`}
                        >
                          {group.group}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Links grid */}
                  <div className="max-h-[40vh] overflow-auto">
                    {filteredLinkSuggestions.length === 0 ? (
                      <div className="rounded-lg border border-[#2a3246] bg-[#171b26] p-6 text-center text-white/60">No sites found</div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                        {filteredLinkSuggestions.flatMap(group => 
                          group.items.map((item) => {
                            const selected = selectedLinkUrls.has(item.url);
                            return (
                              <button 
                                key={item.url} 
                                onClick={() => toggleLinkSelection(item.url)}
                                className={`group flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                                  selected 
                                    ? 'border-[var(--accent,oklch(0.75_0.25_250))] bg-white/10' 
                                    : 'border-[#2a3246] bg-[#171b26] hover:border-[#3a4660] hover:bg-[#1d2230]'
                                }`}
                              >
                                <Favicon url={item.url} className="h-5 w-5 rounded-sm" fallback={<span>🔗</span>} />
                                <div className="min-w-0">
                                  <div className="truncate font-medium text-white/90">{item.label}</div>
                                  <div className="truncate text-xs text-white/40">{new URL(item.url).hostname}</div>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    )}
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


