import { useEffect, useMemo, useRef, useState } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import { createPortal } from "react-dom";

function toUUIDv4(): string {
  // simple uuid v4
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function tryCalc(expr: string): number | null {
  try {
    // safe eval subset: numbers + operators
    if (!/^[-+*/().%\d\s]+$/.test(expr)) return null;
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${expr})`);
    const res = fn();
    return typeof res === 'number' && Number.isFinite(res) ? res : null;
  } catch {
    return null;
  }
}

function tzNow(tz: string): string | null {
  try {
    return new Date().toLocaleString(undefined, { timeZone: tz });
  } catch {
    return null;
  }
}

function hexToOklch(hex: string): string | null {
  // placeholder: return hex as-is if invalid; real oklch conversion would need a lib
  const m = hex.trim().match(/^#?[0-9a-fA-F]{6}$/);
  if (!m) return null;
  return hex.startsWith('#') ? hex : `#${hex}`;
}

type EngineKey = "google" | "duckduckgo" | "bing" | "youtube" | "github" | "mdn";

export default function SearchBar({
  defaultEngine,
  onEngineChange,
}: {
  defaultEngine: EngineKey;
  onEngineChange?: (engine: EngineKey) => void;
}) {
  const { search, addHistory } = useSettingsStore();
  const t = useT();
  const [engine, setEngine] = useState<EngineKey>(defaultEngine);
  const [query, setQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState<{ x: number; y: number; width: number }>({ x: 0, y: 0, width: 192 });

  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestPos, setSuggestPos] = useState<{ x: number; y: number; width: number }>({ x: 0, y: 0, width: 0 });

  useEffect(() => setEngine(defaultEngine), [defaultEngine]);

  // focus with "/" anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && document.activeElement !== inputRef.current && 
          !(target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.contentEditable === "true"))) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Tab" && document.activeElement === inputRef.current) {
        e.preventDefault();
        const keys = Object.keys(search.engines) as EngineKey[];
        const idx = keys.indexOf(engine);
        const next = keys[(idx + 1) % keys.length];
        setEngine(next);
        onEngineChange?.(next);
      }
      if (e.key === "Escape") {
        setSuggestOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [engine, onEngineChange, search.engines]);

  // Close dropdown when clicking outside (works with portal)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setIsDropdownOpen(false);
      }
      if (suggestOpen) {
        if (!inputRef.current?.contains(target as Node)) setSuggestOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDropdownOpen, suggestOpen]);

  // Recompute dropdown position when opened or on resize/scroll
  useEffect(() => {
    const computePos = () => {
      const btn = buttonRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      setDropdownPos({ x: Math.round(rect.left), y: Math.round(rect.bottom + 6), width: Math.round(rect.width) });
    };
    if (isDropdownOpen) {
      computePos();
      window.addEventListener("resize", computePos);
      window.addEventListener("scroll", computePos, true);
      return () => {
        window.removeEventListener("resize", computePos);
        window.removeEventListener("scroll", computePos, true);
      };
    }
  }, [isDropdownOpen]);

  // Suggestion position under input
  useEffect(() => {
    const compute = () => {
      const el = inputRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setSuggestPos({ x: rect.left, y: rect.bottom + 6, width: rect.width });
    };
    compute();
    window.addEventListener("resize", compute);
    window.addEventListener("scroll", compute, true);
    return () => {
      window.removeEventListener("resize", compute);
      window.removeEventListener("scroll", compute, true);
    };
  }, []);

  const active = search.engines[engine];

  const resolveShortcut = (text: string): string | null => {
    const m = text.trim().match(/^(\w+)\s+(.+)$/);
    if (!m) return null;
    const key = m[1].toLowerCase();
    const rest = m[2];
    const template = search.shortcuts[key];
    if (!template) return null;
    return template.replace('{q}', encodeURIComponent(rest));
  };

  const resolveAlias = (text: string): { engine: EngineKey; q: string } => {
    const trimmed = text.trim();
    const m = trimmed.match(/^(?:[:!])?(\w+)\s+(.+)$/);
    if (m) {
      const alias = m[1].toLowerCase();
      const remainder = m[2];
      const mapped = search.aliases[alias];
      if (mapped) return { engine: mapped, q: remainder };
    }
    return { engine, q: trimmed };
  };

  const handlePowerCommands = (text: string): boolean => {
    const t = text.trim();
    // calc: starts with calc or pure math
    if (/^calc\s+/i.test(t) || /^[-+*/().%\d\s]+$/.test(t)) {
      const expr = t.replace(/^calc\s+/i, '');
      const res = tryCalc(expr);
      if (res != null) {
        setQuery(String(res));
        navigator.clipboard.writeText(String(res)).catch(() => {});
        return true;
      }
    }
    // uuid
    if (/^uuid$/i.test(t)) {
      const id = toUUIDv4();
      setQuery(id);
      navigator.clipboard.writeText(id).catch(() => {});
      return true;
    }
    // time zone now: time Europe/Oslo
    const tm = t.match(/^time\s+(.+)$/i);
    if (tm) {
      const out = tzNow(tm[1]);
      if (out) { setQuery(out); navigator.clipboard.writeText(out).catch(() => {}); return true; }
    }
    // color conversion placeholder: hex -> echo
    const cm = t.match(/^color\s+(.+)$/i);
    if (cm) {
      const out = hexToOklch(cm[1]);
      if (out) { setQuery(out); navigator.clipboard.writeText(out).catch(() => {}); return true; }
    }
    return false;
  };

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!query.trim()) return;

    // power commands first
    if (handlePowerCommands(query)) return;

    // site shortcut takes precedence
    const shortcutUrl = resolveShortcut(query);
    if (shortcutUrl) {
      addHistory(query.trim());
      window.location.href = shortcutUrl;
      return;
    }

    const { engine: resolved, q } = resolveAlias(query);
    if (resolved !== engine) {
      setEngine(resolved);
      onEngineChange?.(resolved);
    }
    const targetEngine = search.engines[resolved];
    addHistory(q);
    window.location.href = targetEngine.url(q);
  };

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!search.enableLocalSuggestions || !q) return [] as string[];
    return search.history.filter((h) => h.toLowerCase().includes(q)).slice(0, 8);
  }, [query, search.history, search.enableLocalSuggestions]);

  const suggestionsDropdown = (
    <div className="fixed z-[1900] max-h-72 overflow-auto rounded-xl border border-white/15 bg-[oklch(0.16_0.02_255_/0.97)] p-1 text-sm text-white shadow-2xl backdrop-blur"
         style={{ left: `${suggestPos.x}px`, top: `${suggestPos.y}px`, width: `${suggestPos.width}px` }}>
      <div role="listbox" aria-label={t.search.suggestions}>
      {filteredHistory.map((item) => (
        <button key={item} type="button" onClick={() => { setQuery(item); setSuggestOpen(false); submit(); }}
          className="w-full truncate rounded-lg px-3 py-2 text-left text-white/80 hover:bg-white/10 hover:text-white" role="option">
          {item}
        </button>
      ))}
      </div>
      {filteredHistory.length === 0 && (
        <div className="px-3 py-2 text-xs text-white/40">No suggestions</div>
      )}
    </div>
  );

  const dropdown = (
    <div
      ref={dropdownRef}
      className="fixed z-[2000] w-48 rounded-xl border border-white/15 bg-[oklch(0.16_0.02_255_/0.97)] p-1 text-sm text-white shadow-2xl backdrop-blur"
      style={{ left: `${dropdownPos.x}px`, top: `${dropdownPos.y}px` }}
              role="listbox" aria-label={t.search.engines}
    >
      {Object.entries(search.engines).map(([key, engineData]) => (
        <button
          key={key}
          type="button"
          onClick={() => { setSuggestOpen(false); handleEngineSelect(key as EngineKey); }}
          className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-left transition hover:bg-white/10 ${
            key === engine ? 'bg-white/15 text-white' : 'text-white/80 hover:text-white'
          }`}
          role="option" aria-selected={key===engine}
        >
          <div>
            <div className="font-medium">{engineData.name}</div>
            {engineData.hint && (
              <div className="text-xs text-white/50">{t.search.engineHints[key as keyof typeof t.search.engineHints] || engineData.hint}</div>
            )}
          </div>
          {key === engine && (
            <div className="w-2 h-2 rounded-full bg-[var(--accent,oklch(0.75_0.25_250))]" />
          )}
        </button>
      ))}
    </div>
  );

  function handleEngineSelect(selectedEngine: EngineKey) {
    setEngine(selectedEngine);
    onEngineChange?.(selectedEngine);
    setIsDropdownOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div className="w-full">
      <form onSubmit={submit} className="group relative overflow-visible" role="search" aria-label={t.search.siteSearch}>
        {/* glow */}
        <div className="pointer-events-none absolute inset-0 -z-10 rounded-2xl opacity-30 blur-xl"
             style={{ background: "radial-gradient(120% 200% at 50% 0%, var(--accent, oklch(0.75 0.25 250)) 0%, transparent 60%)" }} />
        <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[.06] p-2 backdrop-blur-xl">
          {/* Search Engine Dropdown */}
          <div className="relative">
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setIsDropdownOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80 hover:border-white/20 hover:text-white transition-colors"
              aria-haspopup="listbox"
              aria-expanded={isDropdownOpen}
              aria-label={t.search.selectEngine}
            >
              <span className="font-medium">{active.name}</span>
              <FiChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSuggestOpen(true); }}
            onFocus={() => { if (search.enableLocalSuggestions) setSuggestOpen(true); }}
            placeholder={t.search.placeholder(active.name, t.search.engineHints[engine as keyof typeof t.search.engineHints] || active.hint)}
            className="flex-1 rounded-xl bg-transparent px-3 py-2 text-base text-white placeholder:text-white/30 outline-none"
            aria-label={t.search.searchQuery}
          />
          <button
            type="submit"
            className="rounded-xl bg-[var(--accent,oklch(0.75_0.25_250))] p-3 text-black hover:opacity-90 transition-opacity"
            aria-label={t.search.search}
          >
            <FiSearch className="w-5 h-5" />
          </button>
        </div>
      </form>

      {/* Portals */}
      {isDropdownOpen && createPortal(dropdown, document.body)}
      {suggestOpen && search.enableLocalSuggestions && filteredHistory.length >= 0 && createPortal(suggestionsDropdown, document.body)}
    </div>
  );
}