import { useEffect } from "react";
import { createPortal } from "react-dom";
import ThemeEditor from "./ThemeEditor";
import { useT } from "../i18n";

export default function ThemeEditorModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useT();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 pointer-events-none z-[2300]" role="dialog" aria-modal="true" aria-label={t.themeEditor.title}>
      <div className="absolute right-0 top-0 h-full w-full max-w-md translate-x-0 transform cyber-modal text-sm shadow-2xl transition-transform duration-300 pointer-events-auto">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3" style={{color: 'var(--color-text)'}}>
          <div className="text-sm font-semibold" style={{color: 'var(--color-text)'}}>{t.themeEditor.title}</div>
          <button onClick={onClose} className="rounded-md border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white" aria-label={t.themeEditor.close}>{t.themeEditor.close}</button>
        </div>
        <div className="h-[calc(100%-48px)] overflow-auto p-4" style={{color: 'var(--color-text)'}}>
          <ThemeEditor />
        </div>
      </div>
    </div>,
    document.body
  );
}
