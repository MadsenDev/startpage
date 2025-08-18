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
      className="fixed z-[1000] min-w-[160px] rounded-xl border p-1 text-sm shadow-2xl backdrop-blur"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        borderColor: 'var(--color-border)',
        backgroundColor: 'var(--color-surface)',
        color: 'var(--color-text)',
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
      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left transition`}
      style={{
        color: danger ? 'var(--color-danger)' : 'var(--color-text)',
        backgroundColor: 'transparent',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'color-mix(in oklch, var(--color-border) 20%, transparent)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
      role="menuitem"
    >
      {icon && <span className="text-base">{icon}</span>}
      {children}
    </button>
  );
}
