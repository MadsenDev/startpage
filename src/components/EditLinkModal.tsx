import { useEffect, useRef, useState } from "react";
import { FiX, FiSave, FiCopy } from "react-icons/fi";
import { useT } from "../i18n";

interface EditLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  initial: { id: string; label: string; url: string; color?: string; icon?: string };
  onSave: (updates: { label: string; url: string; color?: string; icon?: string }) => void;
  onDuplicate?: (link: { label: string; url: string; color?: string; icon?: string }) => void;
}

export default function EditLinkModal({ isOpen, onClose, initial, onSave, onDuplicate }: EditLinkModalProps) {
  const t = useT();
  const [label, setLabel] = useState(initial.label);
  const [url, setUrl] = useState(initial.url);
  
  const [color, setColor] = useState<string>(initial.color || "");
  const [iconDataUrl, setIconDataUrl] = useState<string>(initial.icon || "");
  const [errors, setErrors] = useState<{ label?: string; url?: string }>({});

  const urlInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setLabel(initial.label);
      setUrl(initial.url);
      setColor(initial.color || "");
      setIconDataUrl(initial.icon || "");
      setErrors({});
      setTimeout(() => urlInputRef.current?.focus(), 50);
    }
  }, [isOpen, initial]);

  if (!isOpen) return null;

  const validate = () => {
    const next: { label?: string; url?: string } = {};
    if (!label.trim()) next.label = t.editLink.errors.labelRequired;
    try { new URL(url); } catch { next.url = t.editLink.errors.urlInvalid; }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({ label: label.trim(), url: url.trim(), color: color || undefined, icon: iconDataUrl || undefined });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[2100] grid place-items-center bg-black/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="edit-link-title">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[oklch(0.16_0.02_255_/0.95)] p-6 text-sm text-white shadow-2xl backdrop-blur">
        <header className="mb-4 flex items-center justify-between">
          <h3 id="edit-link-title" className="text-base font-semibold text-white/90">{t.editLink.title}</h3>
          <button onClick={onClose} className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white" aria-label={t.editLink.close}>
            <FiX className="w-4 h-4" />
          </button>
        </header>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-medium text-white/70" htmlFor="edit-url">{t.editLink.url}</label>
            <input
              ref={urlInputRef}
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className={`w-full rounded-lg border bg-white/5 px-3 py-2 outline-none ${errors.url ? 'border-red-400' : 'border-white/10 focus:border-white/20'}`}
              placeholder={t.editLink.urlPlaceholder}
              id="edit-url"
              aria-invalid={!!errors.url}
              aria-describedby={errors.url ? 'edit-url-error' : undefined}
            />
            {errors.url && <p id="edit-url-error" className="mt-1 text-xs text-red-400">{errors.url}</p>}
          </div>
          <div>
            <label className="mb-2 block text-xs font-medium text-white/70" htmlFor="edit-label">{t.editLink.label}</label>
            <input
              id="edit-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className={`w-full rounded-lg border bg-white/5 px-3 py-2 outline-none ${errors.label ? 'border-red-400' : 'border-white/10 focus:border-white/20'}`}
              placeholder={t.editLink.labelPlaceholder}
              aria-invalid={!!errors.label}
              aria-describedby={errors.label ? 'edit-label-error' : undefined}
            />
            {errors.label && <p id="edit-label-error" className="mt-1 text-xs text-red-400">{errors.label}</p>}
          </div>
          
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-white/70">{t.editLink.color}</label>
              <div className="flex items-center gap-2">
                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-14 cursor-pointer rounded border border-white/10 bg-white/5 p-1" />
                <button type="button" className="text-xs text-white/60 underline disabled:opacity-40" onClick={() => setColor('')} disabled={!color}>{t.editLink.reset}</button>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-xs font-medium text-white/70">{t.editLink.customIcon}</label>
              <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = () => setIconDataUrl(String(r.result||'')); r.readAsDataURL(f); } }} className="block w-full text-xs text-white/70" />
              {iconDataUrl && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/5 p-2">
                  <img src={iconDataUrl} alt="Icon preview" className="h-6 w-6 rounded" />
                  <button type="button" className="text-xs text-white/60 underline" onClick={() => setIconDataUrl('')}>{t.editLink.removeIcon}</button>
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            {onDuplicate && (
              <button type="button" onClick={() => onDuplicate({ label: label.trim(), url: url.trim(), color: color || undefined, icon: iconDataUrl || undefined })} className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 hover:border-white/20 inline-flex items-center justify-center gap-2" aria-label={t.editLink.duplicate}>
                <FiCopy className="w-4 h-4" /> {t.editLink.duplicate}
              </button>
            )}
            <button type="submit" className="flex-1 rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] px-3 py-2 text-black hover:opacity-90 inline-flex items-center justify-center gap-2" aria-label={t.editLink.save}>
              <FiSave className="w-4 h-4" /> {t.editLink.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
