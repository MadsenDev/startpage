import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiLink, FiSearch } from "react-icons/fi";
import Favicon from "./Favicon";
import { quickLinkCatalog } from "../data/quickLinkCatalog";
import { useT } from "../i18n";

interface AddLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (link: { label: string; url: string; color?: string; icon?: string }) => void;
}

export default function AddLinkModal({ isOpen, onClose, onAdd }: AddLinkModalProps) {
  const t = useT();
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [catalogQuery, setCatalogQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showCustomForm, setShowCustomForm] = useState(false);
  
  const [color, setColor] = useState<string>("");
  const [, setIconFile] = useState<File | null>(null); // keep setter for clearing
  const [iconDataUrl, setIconDataUrl] = useState<string>("");
  const [errors, setErrors] = useState<{ label?: string; url?: string }>({});
  const [isSearching, setIsSearching] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  
  const modalRef = useRef<HTMLDivElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const searchTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Debounced search effect
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(catalogQuery);
      setIsSearching(false);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [catalogQuery]);

  useEffect(() => {
    if (isOpen) {
      setLabel("");
      setUrl("");
      
      setColor("");
      setIconFile(null);
      setIconDataUrl("");
      setErrors({});
      // Focus URL input after modal opens
      setTimeout(() => urlInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const validateForm = () => {
    const newErrors: { label?: string; url?: string } = {};
    
    if (!label.trim()) {
      newErrors.label = "Label is required";
    }
    
    if (!url.trim()) {
      newErrors.url = "URL is required";
    } else {
      try {
        new URL(url);
      } catch {
        newErrors.url = "Please enter a valid URL";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    onAdd({
      label: label.trim(),
      url: url.trim(),
      color: color || undefined,
      icon: iconDataUrl || undefined,
    });
    
    onClose();
  };

  const filteredCatalog = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    
    // Get items from the selected category
    let items: Array<{ categoryId: string; categoryName: string; label: string; url: string; emoji?: string }> = [];
    
    if (selectedCategory === 'all') {
      // If "all" is selected, get items from all categories
      for (const cat of quickLinkCatalog) {
        for (const item of cat.items) {
          items.push({ 
            categoryId: cat.id, 
            categoryName: cat.name, 
            label: item.label, 
            url: item.url, 
            emoji: item.emoji 
          });
        }
      }
    } else {
      // Get items only from the selected category
      const selectedCat = quickLinkCatalog.find(cat => cat.id === selectedCategory);
      if (selectedCat) {
        for (const item of selectedCat.items) {
          items.push({ 
            categoryId: selectedCat.id, 
            categoryName: selectedCat.name, 
            label: item.label, 
            url: item.url, 
            emoji: item.emoji 
          });
        }
      }
    }
    
    // Filter by search query if provided
    if (!q) return items;
    
    return items.filter(item => 
      item.label.toLowerCase().includes(q) || 
      item.url.toLowerCase().includes(q) || 
      item.categoryName.toLowerCase().includes(q)
    );
  }, [debouncedQuery, selectedCategory]);

  const handleUrlChange = (value: string) => {
    setUrl(value);
    
    // Auto-generate label from URL if label is empty
    if (!label.trim() && value.trim()) {
      try {
        const urlObj = new URL(value);
        setLabel(urlObj.hostname.replace("www.", ""));
      } catch {
        // Invalid URL, don't auto-generate
      }
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6" role="dialog" aria-modal="true" aria-labelledby="add-link-title">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        ref={modalRef}
        className="relative z-10 flex w-full max-w-6xl h-[772px] flex-col overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[color:var(--color-surface-light)] p-0 text-sm shadow-2xl"
        style={{ color: 'var(--color-text)' }}
      >
        <header className="flex items-center justify-between border-b border-[var(--color-border)] px-6 py-4">
          <h3 id="add-link-title" className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{t.addLink.title}</h3>
          <button onClick={onClose} className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs hover:border-[var(--color-border-hover)] transition-colors" style={{ color: 'var(--color-text)' }} aria-label={t.common.close}>
            <FiX className="w-4 h-4" />
          </button>
        </header>
        
        {/* Sidebar layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar with categories */}
          <div className="w-64 border-r border-[var(--color-border)] bg-[color:var(--color-surface)] flex flex-col">
            {/* Search in sidebar */}
            <div className="p-4 border-b border-[var(--color-border)]">
              <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[color:var(--color-surface-light)] px-3 py-2">
                <FiSearch className="opacity-60 text-sm" style={{ color: 'var(--color-text)' }} />
                <input 
                  value={catalogQuery} 
                  onChange={(e) => setCatalogQuery(e.target.value)} 
                  placeholder={t.common.searchSites} 
                  className="w-full bg-transparent outline-none text-sm" 
                  style={{ color: 'var(--color-text)' }}
                />
              </div>
            </div>
            
            {/* Categories list */}
            <div className="flex-1 overflow-auto">
              <div className="p-2">
                <button 
                  onClick={() => setSelectedCategory('all')} 
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    selectedCategory==='all' 
                      ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' 
                      : 'hover:bg-[color:var(--color-surface-light)]'
                  }`}
                  style={{ color: selectedCategory === 'all' ? 'black' : 'var(--color-text)' }}
                >
                  All Categories
                </button>
                {quickLinkCatalog.map((c) => (
                  <button 
                    key={c.id} 
                    onClick={() => setSelectedCategory(c.id)} 
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      selectedCategory===c.id 
                        ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' 
                        : 'hover:bg-[color:var(--color-surface-light)]'
                    }`}
                    style={{ color: selectedCategory === c.id ? 'black' : 'var(--color-text)' }}
                  >
                    {t.quickLinks.categories[c.id as keyof typeof t.quickLinks.categories] || c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main content area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header with results count */}
            <div className="px-6 py-4 border-b border-[var(--color-border)]">
              <div className="flex items-center justify-between">
                <div className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  {filteredCatalog.length} {filteredCatalog.length === 1 ? 'site' : 'sites'} found
                  {selectedCategory !== 'all' && (
                    <span className="ml-2" style={{ color: 'var(--color-text-muted)' }}>
                      in {t.quickLinks.categories[selectedCategory as keyof typeof t.quickLinks.categories] || selectedCategory}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick links list */}
            <div className="flex-1 overflow-auto">
              {isSearching ? (
                <div className="p-4">
                  <div className="space-y-2">
                    {Array.from({ length: 8 }).map((_, index) => (
                      <div 
                        key={`skeleton-${index}`}
                        className="w-full flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[color:var(--color-surface)] p-3 animate-pulse"
                      >
                        <div className="h-5 w-5 rounded bg-[var(--color-border)] flex-shrink-0" />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="h-4 bg-[var(--color-border)] rounded w-3/4" />
                          <div className="h-3 bg-[var(--color-border)] rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : filteredCatalog.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                                  <div className="text-center">
                  <div className="mb-2 text-3xl" style={{ color: 'var(--color-text-muted)' }}>🔍</div>
                  <div className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{t.addLink.noResults}</div>
                </div>
                </div>
              ) : (
                <div className="p-4" key={`${selectedCategory}-${debouncedQuery}`}>
                  <div className="space-y-2">
                    {filteredCatalog.map((item, index) => (
                      <button 
                        key={`${item.categoryId}:${item.url}:${index}`}
                        onClick={() => { onAdd({ label: item.label, url: item.url }); onClose(); }}
                        className="w-full group flex items-center gap-3 rounded-lg border border-[var(--color-border)] bg-[color:var(--color-surface)] p-3 text-left hover:border-[var(--color-border-hover)] hover:bg-[color:var(--color-surface-hover)] transition-all duration-200"
                      >
                        <Favicon url={item.url} className="h-5 w-5 rounded flex-shrink-0" fallback={<span>🔗</span>} />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium" style={{ color: 'var(--color-text)' }}>{item.label}</div>
                          <div className="truncate text-xs" style={{ color: 'var(--color-text-muted)' }}>{new URL(item.url).hostname}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* Custom form toggle */}
            <div className="px-6 py-4 border-t border-[var(--color-border)]">
              <button 
                onClick={() => setShowCustomForm((v) => !v)} 
                className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm hover:border-[var(--color-border-hover)] transition-all"
                style={{ color: 'var(--color-text)' }}
              >
                <FiLink className="w-4 h-4" />
                {showCustomForm ? t.addLink.hideCustom : t.addLink.addCustom}
              </button>
            </div>
          </div>
        </div>

        {/* Custom form section */}
        <AnimatePresence>
          {showCustomForm && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ 
                type: "spring", 
                damping: 25, 
                stiffness: 300,
                duration: 0.3 
              }}
              className="border-t border-[var(--color-border)] bg-[color:var(--color-surface)]"
            >
              <div className="p-6">
                <form onSubmit={handleSubmit} className="space-y-4" aria-describedby="add-link-errors">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }} htmlFor="add-url">{t.addLink.url}</label>
                  <input
                    ref={urlInputRef}
                    type="url"
                    value={url}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://example.com"
                    id="add-url"
                    className={`w-full rounded-lg border bg-[color:var(--color-surface-light)] px-3 py-2 outline-none transition ${
                      errors.url ? "border-red-400" : "border-[var(--color-border)] focus:border-[var(--color-border-hover)]"
                    }`}
                    style={{ color: 'var(--color-text)' }}
                    aria-invalid={!!errors.url}
                    aria-describedby={errors.url ? 'add-url-error' : undefined}
                  />
                  {errors.url && <p id="add-url-error" className="mt-1 text-xs text-red-400">{errors.url}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }} htmlFor="add-label">{t.addLink.label}</label>
                  <input
                    id="add-label"
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Website name"
                    className={`w-full rounded-lg border bg-[color:var(--color-surface-light)] px-3 py-2 outline-none transition ${
                      errors.label ? "border-red-400" : "border-[var(--color-border)] focus:border-[var(--color-border-hover)]"
                    }`}
                    style={{ color: 'var(--color-text)' }}
                    aria-invalid={!!errors.label}
                    aria-describedby={errors.label ? 'add-label-error' : undefined}
                  />
                  {errors.label && <p id="add-label-error" className="mt-1 text-xs text-red-400">{errors.label}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }} htmlFor="add-color">{t.addLink.color}</label>
                  <div className="flex items-center gap-2">
                    <input id="add-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-14 cursor-pointer rounded border border-[var(--color-border)] bg-[color:var(--color-surface-light)] p-1" />
                    <button type="button" onClick={() => setColor("")} className="text-xs underline disabled:opacity-40" style={{ color: 'var(--color-text-muted)' }} disabled={!color}>Reset</button>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium" style={{ color: 'var(--color-text-muted)' }} htmlFor="add-icon">{t.addLink.icon}</label>
                  <input id="add-icon" type="file" accept="image/*" onChange={(e) => {
                    const f = e.target.files?.[0] || null; setIconFile(f || null);
                    if (f) { const r = new FileReader(); r.onload = () => setIconDataUrl(String(r.result||'')); r.readAsDataURL(f); } else { setIconDataUrl(''); }
                  }} className="block w-full text-xs" style={{ color: 'var(--color-text-muted)' }} />
                  {iconDataUrl && (
                    <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-[var(--color-border)] bg-[color:var(--color-surface)] p-2">
                      <img src={iconDataUrl} alt="Icon preview" className="h-6 w-6 rounded" />
                      <button type="button" className="text-xs underline" style={{ color: 'var(--color-text-muted)' }} onClick={() => { setIconFile(null); setIconDataUrl(''); }}>Remove</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-lg border border-[var(--color-border)] bg-[color:var(--color-surface)] px-3 py-2 hover:border-[var(--color-border-hover)] hover:bg-[color:var(--color-surface-hover)]"
                  style={{ color: 'var(--color-text)' }}
                  aria-label={t.common.cancel}
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] px-3 py-2 font-medium text-black hover:opacity-90 flex items-center justify-center gap-2"
                  aria-label={t.addLink.addLink}
                >
                  <FiLink className="w-4 h-4" />
                  {t.addLink.addLink}
                </button>
              </div>
            </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>,
    document.body
  );
}
