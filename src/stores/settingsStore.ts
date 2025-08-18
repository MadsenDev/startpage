import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type EngineKey = "google" | "duckduckgo" | "bing" | "youtube" | "github" | "mdn";

interface Location {
  lat: number
  lon: number
  city: string
  country: string
}

interface WeatherSettings {
  unit: 'celsius' | 'fahrenheit'
  showWeather: boolean
  provider: 'auto' | 'open-meteo' | 'openweathermap'
  openWeatherApiKey?: string
}

interface SearchSettings {
  defaultEngine: EngineKey
  engines: Record<EngineKey, { name: string; url: (q: string) => string; hint?: string }>
  aliases: Record<string, EngineKey>
  enableLocalSuggestions: boolean
  history: string[]
  shortcuts: Record<string, string>
}

interface BackgroundSettings {
  particles: boolean
  noise: boolean
}

interface AccessibilitySettings {
  reducedMotion: 'system' | 'on' | 'off'
  highContrast: boolean
}

interface ScheduledThemeSettings {
  enabled: boolean
  dayStart: string // "07:00"
  nightStart: string // "19:00"
  day: Record<string, string>
  night: Record<string, string>
}

interface QuickLink {
  id: string
  label: string
  url: string
  emoji?: string
  color?: string
  icon?: string // data URL or remote URL
}

interface LinkGroup {
  id: string
  name: string
  links: QuickLink[]
}

interface QuickLinksUISettings {
  iconsOnly: boolean
  density: 'comfortable' | 'compact'
}

interface ProfileSettings {
  name: string
}

interface ThemePreset {
  id: string
  name: string
  vars: Record<string, string>
}

interface SettingsState {
  location: Location | null
  useGeolocation: boolean
  locationPriority: 'geolocation' | 'manual'
  weather: WeatherSettings
  search: SearchSettings
  theme: 'light' | 'dark' | 'auto'
  accent: string
  themeVars: Record<string, string>
  background: BackgroundSettings
  accessibility: AccessibilitySettings
  scheduledTheme: ScheduledThemeSettings
  profile: ProfileSettings
  themes: ThemePreset[]
  activeThemeId?: string
  showClock: boolean
  showQuickLinks: boolean
  showWeather: boolean
  quickLinks: QuickLink[]
  linkGroups: LinkGroup[]
  quickLinksUI: QuickLinksUISettings
  scratchPad: string
  // First-run onboarding
  onboarded: boolean
  setOnboarded: (done: boolean) => void
  // Locale
  locale: 'en' | 'es' | 'fr' | 'de' | 'ja' | 'no'
  setLocale: (loc: 'en' | 'es' | 'fr' | 'de' | 'ja' | 'no') => void
  setLocation: (location: Location) => void
  setUseGeolocation: (use: boolean) => void
  setLocationPriority: (p: 'geolocation' | 'manual') => void
  updateWeatherSettings: (settings: Partial<WeatherSettings>) => void
  updateSearchSettings: (settings: Partial<SearchSettings>) => void
  setTheme: (theme: 'light' | 'dark' | 'auto') => void
  setAccent: (accent: string) => void
  setThemeVars: (vars: Record<string, string>) => void
  updateThemeVar: (key: string, value: string) => void
  resetThemeVars: () => void
  updateBackground: (settings: Partial<BackgroundSettings>) => void
  updateAccessibility: (settings: Partial<AccessibilitySettings>) => void
  updateScheduledTheme: (settings: Partial<ScheduledThemeSettings>) => void
  captureCurrentAsDay: () => void
  captureCurrentAsNight: () => void
  setShowClock: (show: boolean) => void
  setShowQuickLinks: (show: boolean) => void
  setShowWeather: (show: boolean) => void
  setAliases: (aliases: Record<string, EngineKey>) => void
  addAlias: (alias: string, engine: EngineKey) => void
  removeAlias: (alias: string) => void
  setShortcuts: (shortcuts: Record<string, string>) => void
  addShortcut: (key: string, template: string) => void
  removeShortcut: (key: string) => void
  addHistory: (q: string) => void
  clearHistory: () => void
  addQuickLink: (link: Omit<QuickLink, 'id'>) => void
  removeQuickLink: (id: string) => void
  updateQuickLink: (id: string, updates: Partial<QuickLink>) => void
  moveQuickLink: (fromIndex: number, toIndex: number) => void
  resetQuickLinks: () => void
  // Groups API (beta)
  addGroup: (name: string) => void
  renameGroup: (groupId: string, name: string) => void
  removeGroup: (groupId: string) => void
  addQuickLinkToGroup: (groupId: string, link: Omit<QuickLink, 'id'>) => void
  updateQuickLinkInGroup: (groupId: string, id: string, updates: Partial<QuickLink>) => void
  removeQuickLinkFromGroup: (groupId: string, id: string) => void
  moveQuickLinkInGroup: (groupId: string, fromIndex: number, toIndex: number) => void
  moveQuickLinkBetweenGroups: (fromGroupId: string, fromIndex: number, toGroupId: string, toIndex: number) => void
  initializeGroupsFromQuickLinks: (favoritesName?: string) => void
  // UI settings
  updateQuickLinksUI: (settings: Partial<QuickLinksUISettings>) => void
  updateProfile: (updates: Partial<ProfileSettings>) => void
  // Theme library
  saveCurrentAsTheme: (name: string) => void
  applyThemeById: (id: string) => void
  renameTheme: (id: string, name: string) => void
  deleteTheme: (id: string) => void
  importTheme: (preset: { name: string; vars: Record<string,string> }) => void
  exportAll: () => any
  importAll: (data: any) => void
  setScratchPad: (content: string) => void
  clearScratchPad: () => void
  resetToDefaults: () => void
}

const defaultSearchEngines: Record<EngineKey, { name: string; url: (q: string) => string; hint?: string }> = {
  google: { name: "Google", url: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`, hint: "General web" },
  duckduckgo: { name: "DuckDuckGo", url: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`, hint: "Privacy" },
  bing: { name: "Bing", url: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`, hint: "Because Edge insisted" },
  youtube: { name: "YouTube", url: (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, hint: "Video" },
  github: { name: "GitHub", url: (q) => `https://github.com/search?q=${encodeURIComponent(q)}`, hint: "Code" },
  mdn: { name: "MDN", url: (q) => `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(q)}`, hint: "Docs" },
}

const defaultAliases: Record<string, EngineKey> = {
  g: 'google', ddg: 'duckduckgo', b: 'bing', yt: 'youtube', gh: 'github', mdn: 'mdn',
}

const defaultShortcuts: Record<string, string> = {
  gh: 'https://github.com/{q}', r: 'https://www.reddit.com/r/{q}', npm: 'https://www.npmjs.com/package/{q}', wiki: 'https://en.wikipedia.org/wiki/{q}',
}

const defaultQuickLinks: QuickLink[] = [
  { id: "g", label: "Gmail", url: "https://mail.google.com", emoji: "📧" },
  { id: "yt", label: "YouTube", url: "https://youtube.com", emoji: "▶️" },
  { id: "gh", label: "GitHub", url: "https://github.com", emoji: "🐙" },
  { id: "rd", label: "Reddit", url: "https://www.reddit.com", emoji: "👽" },
  { id: "so", label: "StackOverflow", url: "https://stackoverflow.com", emoji: "🧠" },
  { id: "nx", label: "Next.js", url: "https://nextjs.org", emoji: "⏭️" },
]

const defaultThemePresets: ThemePreset[] = [
  {
    id: 'neo-blue',
    name: 'Neo Blue',
    vars: {
      '--accent': 'oklch(0.75 0.25 250)',
      '--color-accent': 'oklch(0.75 0.25 250)',
      '--color-primary': 'oklch(0.80 0.22 250)',
      '--color-secondary': 'oklch(0.72 0.20 255)',
      '--color-surface': 'oklch(0.15 0.02 250)',
      '--color-surface-light': 'oklch(0.22 0.02 250)',
      '--color-text': 'oklch(0.98 0 0)',
      '--color-text-muted': 'oklch(0.75 0 0)',
      '--color-border': 'oklch(0.65 0.02 250)',
      '--color-border-glow': 'oklch(0.75 0.1 250)',
    },
  },
  {
    id: 'neon-pink',
    name: 'Neon Pink',
    vars: {
      '--accent': 'oklch(0.82 0.26 330)',
      '--color-accent': 'oklch(0.82 0.26 330)',
      '--color-primary': 'oklch(0.78 0.22 330)',
      '--color-secondary': 'oklch(0.72 0.20 330)',
      '--color-surface': 'oklch(0.14 0.02 320)',
      '--color-surface-light': 'oklch(0.20 0.02 330)',
      '--color-text': 'oklch(0.98 0 0)',
      '--color-text-muted': 'oklch(0.78 0 0)',
      '--color-border': 'oklch(0.62 0.03 330)',
      '--color-border-glow': 'oklch(0.78 0.12 330)',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    vars: {
      '--accent': 'oklch(0.82 0.20 45)',
      '--color-accent': 'oklch(0.82 0.20 45)',
      '--color-primary': 'oklch(0.80 0.22 70)',
      '--color-secondary': 'oklch(0.75 0.18 30)',
      '--color-surface': 'oklch(0.16 0.02 30)',
      '--color-surface-light': 'oklch(0.22 0.02 45)',
      '--color-text': 'oklch(0.98 0 0)',
      '--color-text-muted': 'oklch(0.78 0 0)',
      '--color-border': 'oklch(0.60 0.03 45)',
      '--color-border-glow': 'oklch(0.75 0.10 45)',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    vars: {
      '--accent': 'oklch(0.78 0.22 140)',
      '--color-accent': 'oklch(0.78 0.22 140)',
      '--color-primary': 'oklch(0.76 0.18 150)',
      '--color-secondary': 'oklch(0.70 0.16 140)',
      '--color-surface': 'oklch(0.15 0.02 140)',
      '--color-surface-light': 'oklch(0.22 0.02 150)',
      '--color-text': 'oklch(0.98 0 0)',
      '--color-text-muted': 'oklch(0.78 0 0)',
      '--color-border': 'oklch(0.60 0.03 140)',
      '--color-border-glow': 'oklch(0.74 0.10 140)',
    },
  },
  {
    id: 'high-contrast',
    name: 'High Contrast',
    vars: {
      '--accent': 'oklch(1 0 0)',
      '--color-accent': 'oklch(1 0 0)',
      '--color-primary': 'oklch(1 0 0)',
      '--color-secondary': 'oklch(0.85 0 0)',
      '--color-surface': 'oklch(0 0 0)',
      '--color-surface-light': 'oklch(0.12 0 0)',
      '--color-text': 'oklch(1 0 0)',
      '--color-text-muted': 'oklch(0.85 0 0)',
      '--color-border': 'oklch(0.9 0 0)',
      '--color-border-glow': 'oklch(1 0 0)',
    },
  },
  {
    id: 'light',
    name: 'Light',
    vars: {
      '--accent': 'oklch(0.65 0.15 250)',
      '--color-accent': 'oklch(0.65 0.15 250)',
      '--color-primary': 'oklch(0.70 0.10 250)',
      '--color-secondary': 'oklch(0.80 0.06 200)',
      '--color-surface': 'oklch(0.98 0.01 240)',
      '--color-surface-light': 'oklch(0.95 0.01 240)',
      '--color-text': 'oklch(0.20 0.01 250)',
      '--color-text-muted': 'oklch(0.40 0.01 250)',
      '--color-border': 'oklch(0.80 0.02 240)',
      '--color-border-glow': 'oklch(0.75 0.06 250)',
    },
  },
]

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      location: null,
      useGeolocation: true,
      locationPriority: 'geolocation',
      weather: { unit: 'celsius', showWeather: true, provider: 'auto' },
      search: { defaultEngine: 'google', engines: defaultSearchEngines, aliases: defaultAliases, enableLocalSuggestions: true, history: [], shortcuts: defaultShortcuts },
      theme: 'auto',
      accent: 'oklch(0.75 0.25 250)',
      themeVars: {},
      background: { particles: true, noise: true },
      accessibility: { reducedMotion: 'system', highContrast: false },
      scheduledTheme: { enabled: false, dayStart: '07:00', nightStart: '19:00', day: {}, night: {} },
      profile: { name: '' },
      themes: defaultThemePresets,
      activeThemeId: undefined,
      showClock: true,
      showQuickLinks: true,
      showWeather: true,
      quickLinks: defaultQuickLinks,
      linkGroups: [],
      quickLinksUI: { iconsOnly: false, density: 'comfortable' },
      scratchPad: '',
      onboarded: false,
      locale: 'en',
      setLocation: (location) => set({ location }),
      setUseGeolocation: (useGeolocation) => set({ useGeolocation }),
      setLocationPriority: (locationPriority) => set({ locationPriority }),
      updateWeatherSettings: (settings) => set((state) => ({ weather: { ...state.weather, ...settings } })),
      updateSearchSettings: (settings) => set((state) => ({ search: { ...state.search, ...settings } })),
      setAliases: (aliases) => set((state) => ({ search: { ...state.search, aliases } })),
      addAlias: (alias, engine) => set((state) => ({ search: { ...state.search, aliases: { ...state.search.aliases, [alias]: engine } } })),
      removeAlias: (alias) => set((state) => { const { [alias]: _, ...rest } = state.search.aliases; return { search: { ...state.search, aliases: rest } } }),
      setShortcuts: (shortcuts) => set((state) => ({ search: { ...state.search, shortcuts } })),
      addShortcut: (key, template) => set((state) => ({ search: { ...state.search, shortcuts: { ...state.search.shortcuts, [key]: template } } })),
      removeShortcut: (key) => set((state) => { const { [key]: _, ...rest } = state.search.shortcuts; return { search: { ...state.search, shortcuts: rest } } }),
      addHistory: (q) => set((state) => { const trimmed = q.trim(); if (!trimmed) return {} as any; const prev = state.search.history.filter((h) => h.toLowerCase() !== trimmed.toLowerCase()); const next = [trimmed, ...prev].slice(0, 15); return { search: { ...state.search, history: next } }; }),
      clearHistory: () => set((state) => ({ search: { ...state.search, history: [] } })),
      setTheme: (theme) => set({ theme }),
      setAccent: (accent) => set({ accent }),
      setThemeVars: (vars) => set({ themeVars: vars }),
      updateThemeVar: (key, value) => set((state) => ({ themeVars: { ...state.themeVars, [key]: value } })),
      resetThemeVars: () => set({ themeVars: {} }),
      updateBackground: (settings) => set((state) => ({ background: { ...state.background, ...settings } })),
      updateAccessibility: (settings) => set((state) => ({ accessibility: { ...state.accessibility, ...settings } })),
      updateScheduledTheme: (settings) => set((state) => ({ scheduledTheme: { ...state.scheduledTheme, ...settings } })),
      captureCurrentAsDay: () => set((state) => ({ scheduledTheme: { ...state.scheduledTheme, day: { ...state.themeVars } } })),
      captureCurrentAsNight: () => set((state) => ({ scheduledTheme: { ...state.scheduledTheme, night: { ...state.themeVars } } })),
      setShowClock: (showClock) => set({ showClock }),
      setShowQuickLinks: (showQuickLinks) => set({ showQuickLinks }),
      setShowWeather: (showWeather) => set({ showWeather }),
      addQuickLink: (link) => set((state) => ({ quickLinks: [...state.quickLinks, { ...link, id: crypto.randomUUID() }] })),
      removeQuickLink: (id) => set((state) => ({ quickLinks: state.quickLinks.filter(link => link.id !== id) })),
      updateQuickLink: (id, updates) => set((state) => ({ quickLinks: state.quickLinks.map(link => link.id === id ? { ...link, ...updates } : link) })),
      moveQuickLink: (fromIndex, toIndex) => set((state) => { const arr = [...state.quickLinks]; const [item] = arr.splice(fromIndex, 1); arr.splice(toIndex, 0, item); return { quickLinks: arr }; }),
      resetQuickLinks: () => set({ quickLinks: defaultQuickLinks }),
      // Groups API
      addGroup: (name) => set((state) => ({ linkGroups: [...state.linkGroups, { id: crypto.randomUUID(), name, links: [] }] })),
      renameGroup: (groupId, name) => set((state) => ({ linkGroups: state.linkGroups.map(g => g.id === groupId ? { ...g, name } : g) })),
      removeGroup: (groupId) => set((state) => ({ linkGroups: state.linkGroups.filter(g => g.id !== groupId) })),
      addQuickLinkToGroup: (groupId, link) => set((state) => ({ linkGroups: state.linkGroups.map(g => g.id === groupId ? { ...g, links: [...g.links, { ...link, id: crypto.randomUUID() }] } : g) })),
      updateQuickLinkInGroup: (groupId, id, updates) => set((state) => ({ linkGroups: state.linkGroups.map(g => g.id === groupId ? { ...g, links: g.links.map(l => l.id === id ? { ...l, ...updates } : l) } : g) })),
      removeQuickLinkFromGroup: (groupId, id) => set((state) => ({ linkGroups: state.linkGroups.map(g => g.id === groupId ? { ...g, links: g.links.filter(l => l.id !== id) } : g) })),
      moveQuickLinkInGroup: (groupId, fromIndex, toIndex) => set((state) => ({ linkGroups: state.linkGroups.map(g => {
        if (g.id !== groupId) return g;
        const arr = [...g.links];
        const [item] = arr.splice(fromIndex, 1);
        arr.splice(toIndex, 0, item);
        return { ...g, links: arr };
      }) })),
      moveQuickLinkBetweenGroups: (fromGroupId, fromIndex, toGroupId, toIndex) => set((state) => {
        const groups = state.linkGroups.map(g => ({ ...g, links: [...g.links] }));
        const from = groups.find(g => g.id === fromGroupId);
        const to = groups.find(g => g.id === toGroupId);
        if (!from || !to) return {} as any;
        const [item] = from.links.splice(fromIndex, 1);
        to.links.splice(toIndex, 0, item);
        return { linkGroups: groups };
      }),
      initializeGroupsFromQuickLinks: (favoritesName?: string) => set((state) => {
        // Use provided name, or fall back to locale-based name, or default to 'Favorites'
        const name = favoritesName || (state.locale === 'es' ? 'Favoritos' : 'Favorites');
        return {
          linkGroups: state.linkGroups.length ? state.linkGroups : [{ id: crypto.randomUUID(), name, links: state.quickLinks }],
          quickLinks: [],
        };
      }),
      updateQuickLinksUI: (settings) => set((state) => ({ quickLinksUI: { ...state.quickLinksUI, ...settings } })),
      updateProfile: (updates) => set((state) => ({ profile: { ...state.profile, ...updates } })),
      saveCurrentAsTheme: (name) => set((state) => ({ themes: [...state.themes, { id: crypto.randomUUID(), name: name || 'Untitled', vars: { ...state.themeVars } }] })),
      applyThemeById: (id) => set((state) => {
        const t = state.themes.find(x => x.id === id);
        if (!t) return {} as any;
        const nextVars = { ...t.vars } as Record<string,string>;
        const accentFromTheme = nextVars['--accent'] || nextVars['--color-accent'];
        const updates: any = { themeVars: nextVars, activeThemeId: id };
        if (accentFromTheme) updates.accent = accentFromTheme;
        // Disable scheduled theme so preset is visible immediately
        if (state.scheduledTheme?.enabled) updates.scheduledTheme = { ...state.scheduledTheme, enabled: false };
        return updates;
      }),
      renameTheme: (id, name) => set((state) => ({ themes: state.themes.map(t => t.id===id ? { ...t, name } : t) })),
      deleteTheme: (id) => set((state) => {
        const next = state.themes.filter(t => t.id !== id);
        const activeThemeId = state.activeThemeId === id ? undefined : state.activeThemeId;
        return { themes: next, activeThemeId };
      }),
      importTheme: (preset) => set((state) => ({ themes: [...state.themes, { id: crypto.randomUUID(), name: preset.name || 'Imported', vars: preset.vars || {} }] })),
      exportAll: () => {
        const s = get();
        return {
          onboarded: s.onboarded,
          locale: s.locale,
          accent: s.accent,
          theme: s.theme,
          themeVars: s.themeVars,
          background: s.background,
          accessibility: s.accessibility,
          scheduledTheme: s.scheduledTheme,
          profile: s.profile,
          themes: s.themes,
          activeThemeId: s.activeThemeId,
          // search: only serializable parts
          search: {
            defaultEngine: s.search.defaultEngine,
            aliases: s.search.aliases,
            enableLocalSuggestions: s.search.enableLocalSuggestions,
            history: s.search.history,
            shortcuts: s.search.shortcuts,
          },
          weather: s.weather,
          showClock: s.showClock,
          showQuickLinks: s.showQuickLinks,
          showWeather: s.showWeather,
          location: s.location,
          useGeolocation: s.useGeolocation,
          locationPriority: s.locationPriority,
          linkGroups: s.linkGroups,
          quickLinksUI: s.quickLinksUI,
          scratchPad: s.scratchPad,
        };
      },
      importAll: (data: any) => {
        try {
          const safe = typeof data === 'string' ? JSON.parse(data) : data || {};
          if (typeof safe.onboarded === 'boolean') set({ onboarded: safe.onboarded });
          if (safe.locale === 'en' || safe.locale === 'es') set({ locale: safe.locale });
          if (safe.accent) set({ accent: safe.accent });
          if (safe.theme) set({ theme: safe.theme });
          if (safe.themeVars && typeof safe.themeVars === 'object') set({ themeVars: safe.themeVars });
          if (safe.background && typeof safe.background === 'object') set((state) => ({ background: { ...state.background, ...safe.background } }));
          if (safe.accessibility && typeof safe.accessibility === 'object') set((state) => ({ accessibility: { ...state.accessibility, ...safe.accessibility } }));
          if (safe.scheduledTheme && typeof safe.scheduledTheme === 'object') set((state) => ({ scheduledTheme: { ...state.scheduledTheme, ...safe.scheduledTheme } }));
          if (safe.profile && typeof safe.profile === 'object') set((state) => ({ profile: { ...state.profile, ...safe.profile } }));
          if (Array.isArray(safe.themes)) set({ themes: safe.themes });
          if (safe.activeThemeId) set({ activeThemeId: safe.activeThemeId });
          if (safe.search && typeof safe.search === 'object') set((state) => ({
            search: {
              ...state.search,
              defaultEngine: safe.search.defaultEngine || state.search.defaultEngine,
              aliases: safe.search.aliases || state.search.aliases,
              enableLocalSuggestions: typeof safe.search.enableLocalSuggestions === 'boolean' ? safe.search.enableLocalSuggestions : state.search.enableLocalSuggestions,
              history: Array.isArray(safe.search.history) ? safe.search.history.slice(0, 50) : state.search.history,
              shortcuts: safe.search.shortcuts || state.search.shortcuts,
            }
          }));
      if (safe.weather && typeof safe.weather === 'object') set((state) => ({ weather: { ...state.weather, ...safe.weather } }));
          if (typeof safe.showClock === 'boolean') set({ showClock: safe.showClock });
          if (typeof safe.showQuickLinks === 'boolean') set({ showQuickLinks: safe.showQuickLinks });
          if (typeof safe.showWeather === 'boolean') set({ showWeather: safe.showWeather });
          if (safe.location && typeof safe.location === 'object') set({ location: safe.location });
          if (typeof safe.useGeolocation === 'boolean') set({ useGeolocation: safe.useGeolocation });
          if (safe.locationPriority === 'geolocation' || safe.locationPriority === 'manual') set({ locationPriority: safe.locationPriority });
          if (Array.isArray(safe.linkGroups)) set({ linkGroups: safe.linkGroups });
          if (safe.quickLinksUI && typeof safe.quickLinksUI === 'object') set((state) => ({ quickLinksUI: { ...state.quickLinksUI, ...safe.quickLinksUI } }));
          if (typeof safe.scratchPad === 'string') set({ scratchPad: safe.scratchPad });
        } catch {
          // ignore
        }
      },
      setScratchPad: (content) => set({ scratchPad: content }),
      clearScratchPad: () => set({ scratchPad: '' }),
      setOnboarded: (done) => set({ onboarded: done }),
      setLocale: (loc) => set({ locale: loc }),
      resetToDefaults: () => set({
        location: null,
        useGeolocation: true,
        weather: { unit: 'celsius', showWeather: true, provider: 'auto' },
        search: { defaultEngine: 'google', engines: defaultSearchEngines, aliases: defaultAliases, enableLocalSuggestions: true, history: [], shortcuts: defaultShortcuts },
        theme: 'auto', accent: 'oklch(0.75 0.25 250)', themeVars: {},
        background: { particles: true, noise: true },
        accessibility: { reducedMotion: 'system', highContrast: false },
        scheduledTheme: { enabled: false, dayStart: '07:00', nightStart: '19:00', day: {}, night: {} },
        profile: { name: '' },
        showClock: true, showQuickLinks: true, showWeather: true,
        quickLinks: defaultQuickLinks, linkGroups: [], quickLinksUI: { iconsOnly: false, density: 'comfortable' }, scratchPad: '', themes: defaultThemePresets, activeThemeId: undefined,
        // Keep users out of onboarding after manual reset
        onboarded: true,
        locale: 'en'
      })
    }),
    {
      name: 'startpage-settings',
      version: 12,
      migrate: (state: any) => {
        const next = { ...(state || {}) } as any;
        // Seed new fields introduced in later versions
        if (!next.profile) next.profile = { name: '' };
        if (!next.weather) next.weather = { unit: 'celsius', showWeather: true, provider: 'auto' };
        else if (!next.weather.provider) next.weather = { ...next.weather, provider: 'auto' };
        if (!next.locationPriority) next.locationPriority = 'geolocation';
        if (!Array.isArray(next.themes) || next.themes.length === 0) next.themes = defaultThemePresets;
        else {
          // Ensure new built-in presets are available
          const have = new Set((next.themes || []).map((t: any) => t.id));
          for (const preset of defaultThemePresets) {
            if (!have.has(preset.id)) next.themes.push(preset);
          }
        }
        if (typeof next.activeThemeId === 'undefined') next.activeThemeId = undefined;
        if (!next.quickLinksUI) next.quickLinksUI = { iconsOnly: false, density: 'comfortable' };
        if (typeof next.onboarded !== 'boolean') next.onboarded = true;
        if (next.locale !== 'en' && next.locale !== 'es') next.locale = 'en';
        return next;
      }
    }
  )
)
