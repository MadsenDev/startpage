import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import ThemeEditor from "./ThemeEditor";
import { useT } from "../i18n";
import { FiX, FiSliders } from "react-icons/fi";

export default function ThemeEditorModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useT();
  
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2300]" role="dialog" aria-modal="true" aria-label={t.themeEditor.title}>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          
          {/* Modal */}
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ 
              type: "spring", 
              damping: 25, 
              stiffness: 300,
              duration: 0.3 
            }}
            className="absolute right-0 top-0 h-full w-full max-w-md cyber-modal shadow-2xl"
          >
            {/* Header */}
            <motion.div 
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="flex items-center justify-between border-b border-white/10 px-6 py-4"
              style={{ color: "var(--color-text)" }}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] text-black">
                  <FiSliders className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-lg font-semibold">{t.themeEditor.title}</div>
                  <div className="text-xs opacity-60">Customize your theme</div>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 hover:border-white/20 hover:text-white transition-colors"
                aria-label={t.themeEditor.close}
              >
                <FiX className="h-4 w-4" />
              </button>
            </motion.div>

            {/* Content */}
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.3 }}
              className="h-[calc(100%-72px)] overflow-auto"
              style={{ color: "var(--color-text)" }}
            >
              <div className="p-6">
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.3 }}
                  className="mb-6 rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/2 p-4"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent,oklch(0.75_0.25_250))] text-black">
                      <FiSliders className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-semibold">Theme Editor</div>
                      <div className="text-sm opacity-60">Customize colors and appearance</div>
                    </div>
                  </div>
                  <div className="text-sm opacity-70 leading-relaxed">
                    Adjust the color values below to create your perfect theme. Changes are applied in real-time.
                  </div>
                </motion.div>
                
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                >
                  <ThemeEditor />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
