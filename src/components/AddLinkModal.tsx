import { useEffect, useMemo, useRef, useState } from "react";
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
  
  const modalRef = useRef<HTMLDivElement>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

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
  const flatCatalog = useMemo(() => {
    const rows: Array<{ category: string; label: string; url: string; emoji?: string }> = [];
    for (const cat of quickLinkCatalog) {
      for (const item of cat.items) rows.push({ category: cat.name, label: item.label, url: item.url, emoji: item.emoji });
    }
    return rows;
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase();
    let base = flatCatalog;
    if (selectedCategory !== 'all') {
      const catName = quickLinkCatalog.find(c => c.id === selectedCategory)?.name;
      if (catName) base = base.filter(r => r.category === catName);
    }
    if (!q) return base;
    return base.filter(r => r.label.toLowerCase().includes(q) || r.url.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
  }, [flatCatalog, catalogQuery, selectedCategory]);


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

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 md:p-6" role="dialog" aria-modal="true" aria-labelledby="add-link-title">
      <div className="absolute inset-0 bg-black/90" />
      <div
        ref={modalRef}
        className="relative z-10 flex w-full max-w-4xl max-h-[85vh] flex-col overflow-hidden rounded-2xl border border-white/20 bg-[color:var(--color-surface-light,#0f121c)] p-0 text-sm text-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h3 id="add-link-title" className="text-base font-semibold text-white/90">{t.addLink.title}</h3>
          <button onClick={onClose} className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white" aria-label={t.common.close}>
            <FiX className="w-4 h-4" />
          </button>
        </header>
        {/* Catalog-first content */}
        <div className="flex-1 overflow-auto px-6 py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-[#2a3246] bg-[#171b26] px-3 py-2">
              <FiSearch className="opacity-60" />
              <input value={catalogQuery} onChange={(e) => setCatalogQuery(e.target.value)} placeholder={t.common.searchSites} className="w-full bg-transparent text-white outline-none placeholder:text-white/40" />
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setSelectedCategory('all')} className={`rounded-full px-3 py-1 text-xs ${selectedCategory==='all' ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/80 hover:bg-white/10'}`}>All</button>
              {quickLinkCatalog.map((c) => (
                <button key={c.id} onClick={() => setSelectedCategory(c.id)} className={`rounded-full px-3 py-1 text-xs ${selectedCategory===c.id ? 'bg-[var(--accent,oklch(0.75_0.25_250))] text-black' : 'border border-white/10 bg-white/5 text-white/80 hover:bg-white/10'}`}>{c.name}</button>
              ))}
            </div>
          </div>

          <div className="mt-4 max-h-[52vh] overflow-auto">
            {filteredCatalog.length === 0 ? (
              <div className="rounded-lg border border-[#2a3246] bg-[#171b26] p-6 text-center text-white/60">{t.addLink.noResults}</div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {filteredCatalog.map((item) => (
                  <button key={`${item.category}:${item.url}`}
                    onClick={() => { onAdd({ label: item.label, url: item.url }); onClose(); }}
                    className="group flex items-center gap-3 rounded-xl border border-[#2a3246] bg-[#171b26] p-3 text-left hover:border-[#3a4660] hover:bg-[#1d2230]">
                    <Favicon url={item.url} className="h-5 w-5 rounded-sm" fallback={<span>🔗</span>} />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-white/90">{item.label}</div>
                      <div className="truncate text-xs text-white/40">{new URL(item.url).hostname}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5">
            <button onClick={() => setShowCustomForm((v) => !v)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/80 hover:border-white/20 hover:text-white">
              {showCustomForm ? t.addLink.hideCustom : t.addLink.addCustom}
            </button>
          </div>

          {showCustomForm && (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4" aria-describedby="add-link-errors">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-white/70" htmlFor="add-url">{t.addLink.url}</label>
                  <input
                    ref={urlInputRef}
                    type="url"
                    value={url}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://example.com"
                    id="add-url"
                    className={`w-full rounded-lg border bg-[#171b26] px-3 py-2 text-white placeholder:text-white/30 outline-none transition ${
                      errors.url ? "border-red-400" : "border-[#2a3246] focus:border-[#3a4660]"
                    }`}
                    aria-invalid={!!errors.url}
                    aria-describedby={errors.url ? 'add-url-error' : undefined}
                  />
                  {errors.url && <p id="add-url-error" className="mt-1 text-xs text-red-400">{errors.url}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium text-white/70" htmlFor="add-label">{t.addLink.label}</label>
                  <input
                    id="add-label"
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="Website name"
                    className={`w-full rounded-lg border bg-[#171b26] px-3 py-2 text-white placeholder:text-white/30 outline-none transition ${
                      errors.label ? "border-red-400" : "border-[#2a3246] focus:border-[#3a4660]"
                    }`}
                    aria-invalid={!!errors.label}
                    aria-describedby={errors.label ? 'add-label-error' : undefined}
                  />
                  {errors.label && <p id="add-label-error" className="mt-1 text-xs text-red-400">{errors.label}</p>}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-white/70" htmlFor="add-color">{t.addLink.color}</label>
                  <div className="flex items-center gap-2">
                    <input id="add-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-14 cursor-pointer rounded border border-white/10 bg-white/5 p-1" />
                    <button type="button" onClick={() => setColor("")} className="text-xs text-white/60 underline disabled:opacity-40" disabled={!color}>Reset</button>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-medium text-white/70" htmlFor="add-icon">{t.addLink.icon}</label>
                  <input id="add-icon" type="file" accept="image/*" onChange={(e) => {
                    const f = e.target.files?.[0] || null; setIconFile(f || null);
                    if (f) { const r = new FileReader(); r.onload = () => setIconDataUrl(String(r.result||'')); r.readAsDataURL(f); } else { setIconDataUrl(''); }
                  }} className="block w-full text-xs text-white/70" />
                  {iconDataUrl && (
                    <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-[#2a3246] bg-[#171b26] p-2">
                      <img src={iconDataUrl} alt="Icon preview" className="h-6 w-6 rounded" />
                      <button type="button" className="text-xs text-white/60 underline" onClick={() => { setIconFile(null); setIconDataUrl(''); }}>Remove</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white/70 hover:border-white/20 hover:text-white"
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
          )}
        </div>
      </div>
    </div>
  );
}
