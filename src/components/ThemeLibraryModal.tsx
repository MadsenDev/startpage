import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useSettingsStore } from "../stores/settingsStore";
import { useT } from "../i18n";
import { FiX, FiCheck, FiEdit3, FiTrash2, FiDroplet } from "react-icons/fi";

export default function ThemeLibraryModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { themes, applyThemeById, renameTheme, deleteTheme } = useSettingsStore();
  const t = useT();

  const swatchKeys: string[] = [
    "--color-primary",
    "--color-secondary", 
    "--color-accent",
    "--color-surface",
    "--color-surface-light",
    "--color-text",
    "--color-border",
  ];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2350]" role="dialog" aria-modal="true" aria-label={t.themeLibrary.title}>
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
            className="absolute right-0 top-0 h-full w-full max-w-xl cyber-modal shadow-2xl"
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
                  <FiDroplet className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-lg font-semibold">{t.themeLibrary.title}</div>
                  <div className="text-xs opacity-60">{themes.length} themes available</div>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="rounded-lg border border-white/10 bg-white/5 p-2 text-white/70 hover:border-white/20 hover:text-white transition-colors"
                aria-label={t.themeLibrary.close}
              >
                <FiX className="h-4 w-4" />
              </button>
            </motion.div>

            {/* Content */}
            <div className="h-[calc(100%-72px)] overflow-auto p-6">
              {themes.length === 0 ? (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="flex flex-col items-center justify-center h-full text-center"
                  style={{ color: "var(--color-text)" }}
                >
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.4, type: "spring" }}
                    className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--accent,oklch(0.75_0.25_250))]/20 to-[var(--accent,oklch(0.75_0.25_250))]/5"
                  >
                    <FiDroplet className="h-10 w-10 opacity-60" />
                  </motion.div>
                  <motion.div 
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.3 }}
                    className="text-xl font-semibold opacity-90 mb-3"
                  >
                    No themes yet
                  </motion.div>
                  <motion.div 
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 0.3 }}
                    className="text-sm opacity-70 max-w-sm leading-relaxed"
                  >
                    {t.themeLibrary.empty}
                  </motion.div>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.3 }}
                  className="space-y-4"
                >
                  {themes.map((theme, index) => (
                    <motion.div
                      key={theme.id}
                      initial={{ y: 30, opacity: 0, scale: 0.95 }}
                      animate={{ y: 0, opacity: 1, scale: 1 }}
                      transition={{ 
                        delay: 0.1 + index * 0.08, 
                        duration: 0.4,
                        type: "spring",
                        stiffness: 100
                      }}
                      whileHover={{ 
                        y: -2,
                        transition: { duration: 0.2 }
                      }}
                      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/2 p-5 hover:border-white/20 hover:bg-gradient-to-br hover:from-white/8 hover:to-white/4 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent,oklch(0.75_0.25_250))]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Theme Header */}
                      <div className="relative mb-4 flex items-center justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-lg font-semibold mb-1" style={{ color: "var(--color-text)" }}>
                            {theme.name}
                          </div>
                          <div className="text-sm opacity-60" style={{ color: "var(--color-text)" }}>
                            {t.themeLibrary.vars(Object.keys(theme.vars).length)} • Hover for actions
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <motion.div 
                          initial={{ opacity: 0, x: 10 }}
                          whileHover={{ opacity: 1, x: 0 }}
                          className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        >
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => applyThemeById(theme.id)} 
                            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent,oklch(0.75_0.25_250))] to-[var(--accent,oklch(0.75_0.25_250))]/90 px-4 py-2 text-sm font-medium text-black shadow-lg hover:shadow-xl transition-all duration-200"
                            aria-label={`Apply theme ${theme.name}`}
                          >
                            <FiCheck className="h-4 w-4" />
                            {t.themeLibrary.apply}
                          </motion.button>
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => { 
                              const name = prompt("Rename theme", theme.name); 
                              if (name != null) renameTheme(theme.id, name); 
                            }} 
                            className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-4 py-2 text-sm text-white/80 hover:border-white/25 hover:bg-white/12 hover:text-white transition-all duration-200"
                            aria-label={`Rename theme ${theme.name}`}
                          >
                            <FiEdit3 className="h-4 w-4" />
                            {t.themeLibrary.rename}
                          </motion.button>
                          <motion.button 
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => deleteTheme(theme.id)} 
                            className="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm text-red-300 hover:border-red-400/50 hover:bg-red-500/15 transition-all duration-200"
                            aria-label={`Delete theme ${theme.name}`}
                          >
                            <FiTrash2 className="h-4 w-4" />
                            {t.themeLibrary.delete}
                          </motion.button>
                        </motion.div>
                      </div>

                      {/* Color Preview */}
                      <div className="relative">
                        <div className="mb-2 text-xs font-medium opacity-70 uppercase tracking-wider">Color Palette</div>
                        <div className="grid grid-cols-7 gap-3" aria-label={t.themeLibrary.ariaPreview}>
                          {swatchKeys.map((k, swatchIndex) => (
                            <motion.div 
                              key={k} 
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ 
                                delay: 0.2 + index * 0.08 + swatchIndex * 0.02, 
                                duration: 0.3,
                                type: "spring"
                              }}
                              whileHover={{ 
                                scale: 1.1,
                                transition: { duration: 0.2 }
                              }}
                              className="h-10 rounded-xl border-2 border-white/10 shadow-lg transition-all duration-200 hover:border-white/20 hover:shadow-xl" 
                              title={k}
                              style={{
                                background: theme.vars[k] || getComputedStyle(document.documentElement).getPropertyValue(k).trim(),
                              }}
                              aria-hidden
                            />
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}


