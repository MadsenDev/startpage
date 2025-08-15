import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useT } from "../i18n";

interface ContextMenuProps {
  isOpen: boolean;
  x: number; // viewport/page coordinates
  y: number;
  onClose: () => void;
  children: React.ReactNode;
}

export default function ContextMenu({ isOpen, x, y, onClose, children }: ContextMenuProps) {
  const t = useT();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Render into body so fixed positioning is relative to viewport, not transformed ancestors
  return createPortal(
    <div
      ref={menuRef}
      className="fixed z-[1000] min-w-[160px] rounded-xl border border-white/15 bg-[oklch(0.16_0.02_255_/0.95)] p-1 text-sm text-white shadow-2xl backdrop-blur"
      style={{
        left: `${x}px`,
        top: `${y}px`,
      }}
      role="menu"
      aria-label={t.contextMenu.ariaLabel}
    >
      {children}
    </div>,
    document.body
  );
}

interface ContextMenuItemProps {
  onClick: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  danger?: boolean;
}

export function ContextMenuItem({ onClick, children, icon, danger }: ContextMenuItemProps) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition hover:bg-white/10 ${
        danger ? "text-red-400 hover:text-red-300" : "text-white/80 hover:text-white"
      }`}
      role="menuitem"
    >
      {icon && <span className="text-base">{icon}</span>}
      {children}
    </button>
  );
}
