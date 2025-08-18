import { useEffect, useMemo, useState } from "react";
import { useSettingsStore } from "../stores/settingsStore";
import ContextMenu, { ContextMenuItem } from "./ContextMenu";
import AddLinkModal from "./AddLinkModal";
import EditLinkModal from "./EditLinkModal";
import { 
  FiExternalLink, 
  FiCopy, 
  FiTrash2, 
  FiPlus,
  FiRotateCcw,
  FiEdit3,
  FiX
} from "react-icons/fi";
import Favicon from "./Favicon";
import { useT } from "../i18n";

export default function QuickLinks() {
  const t = useT();
  const {
    linkGroups,
    quickLinks,
    locale,
    initializeGroupsFromQuickLinks,
    addGroup,
    renameGroup,
    removeGroup,
    addQuickLinkToGroup,
    removeQuickLinkFromGroup,
    updateQuickLinkInGroup,
    moveQuickLinkInGroup,
    moveQuickLinkBetweenGroups,
    resetQuickLinks,
    quickLinksUI,
  } = useSettingsStore();
  
  const [contextMenu, setContextMenu] = useState<{
    isOpen: boolean;
    x: number;
    y: number;
    linkId: string | null;
  }>({ isOpen: false, x: 0, y: 0, linkId: null });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<{ groupId: string; id: string } | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingGroupName, setEditingGroupName] = useState<string>("");

  useEffect(() => {
    // Only initialize groups if there are no groups yet but there are quickLinks
    if (linkGroups.length === 0 && quickLinks.length > 0) {
      console.log('Initializing groups, locale:', locale);
      initializeGroupsFromQuickLinks();
    }
  }, [initializeGroupsFromQuickLinks, linkGroups.length, quickLinks.length, locale]);

  useEffect(() => {
    if (!selectedGroupId && linkGroups.length) setSelectedGroupId(linkGroups[0].id);
  }, [linkGroups, selectedGroupId]);

  const currentGroup = useMemo(() => linkGroups.find(g => g.id === selectedGroupId) || null, [linkGroups, selectedGroupId]);
  const linksWithFavicon = useMemo(() => (currentGroup?.links || []).map(l => ({ ...l, favicon: faviconFor(l.url) })), [currentGroup]);

  const handleContextMenu = (e: React.MouseEvent, linkId: string) => {
    e.preventDefault();
    setContextMenu({ isOpen: true, x: e.pageX, y: e.pageY, linkId });
  };

  useEffect(() => {
    // Close/reopen the context menu to reflect latest options when group/links change
    if (contextMenu.isOpen) {
      setContextMenu((cm) => ({ ...cm, isOpen: false }));
      // next tick re-open at same coords if still over item
      setTimeout(() => {
        if (contextMenu.linkId) setContextMenu((cm) => ({ ...cm, isOpen: true }));
      }, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkGroups]);

  const closeContextMenu = () => setContextMenu({ isOpen: false, x: 0, y: 0, linkId: null });

  const handleRemoveLink = () => {
    if (contextMenu.linkId && currentGroup) removeQuickLinkFromGroup(currentGroup.id, contextMenu.linkId);
    closeContextMenu();
  };

  const handleAddLink = (link: { label: string; url: string; color?: string; icon?: string }) => {
    if (!currentGroup) return;
    addQuickLinkToGroup(currentGroup.id, link);
  };

  const startDrag = (e: React.DragEvent, index: number) => {
    if (!currentGroup) return;
    const payload = JSON.stringify({ groupId: currentGroup.id, index, id: currentGroup.links[index].id });
    e.dataTransfer.setData('application/json', payload);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    if (!currentGroup) return;
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json')) as { groupId: string; index: number; id: string };
      if (data.groupId === currentGroup.id) {
        if (data.index !== toIndex) moveQuickLinkInGroup(currentGroup.id, data.index, toIndex);
      } else {
        moveQuickLinkBetweenGroups(data.groupId, data.index, currentGroup.id, toIndex);
      }
    } catch {}
  };

  const allowDrop = (e: React.DragEvent) => e.preventDefault();

  const grid = linksWithFavicon.map((link, index) => (
    <div key={link.id} className="relative" draggable onDragStart={(e) => startDrag(e, index)} onDragOver={allowDrop} onDrop={(e) => onDrop(e, index)} role="listitem" aria-label={`Link ${link.label}`}>
      <a
        href={link.url}
        onContextMenu={(e) => handleContextMenu(e, link.id)}
        className={`group relative block rounded-xl border ${quickLinksUI.iconsOnly ? (quickLinksUI.density==='compact' ? 'p-2' : 'p-3') : (quickLinksUI.density==='compact' ? 'p-3' : 'p-4')} no-underline outline-none transition hover:border-white/20 hover:bg-white/10`}
        style={{
          borderColor: link.color ? link.color : 'rgba(255,255,255,0.1)',
          background: link.color ? 'color-mix(in oklch, ' + (link.color) + ' 10%, transparent)' : 'rgba(255,255,255,0.05)'
        }}
        aria-label={`Open ${link.label}`}
        title={quickLinksUI.iconsOnly ? link.label : undefined}
      >
        <div className="absolute -inset-px -z-10 rounded-xl opacity-0 blur group-hover:opacity-40"
             style={{ background: "radial-gradient(120% 200% at 50% 0%, var(--accent,oklch(0.75_0.25_250)) 0%, transparent 60%)" }} />
        {quickLinksUI.iconsOnly ? (
          <div className="flex items-center justify-center">
            {link.icon ? (
              <img src={link.icon} alt="" className="h-6 w-6 rounded" />
            ) : (
              <Favicon url={link.url} className="h-6 w-6 rounded-sm" />
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {link.icon ? (
              <img src={link.icon} alt="" className="h-5 w-5 rounded" />
            ) : (
              <Favicon url={link.url} className="h-5 w-5 rounded-sm" />
            )}
            <div className="min-w-0">
              <div className="truncate font-medium text-white/90">{link.label}</div>
              <div className="truncate text-xs text-white/40">{link.url}</div>
            </div>
          </div>
        )}
      </a>
    </div>
  ));

  const isList = !quickLinksUI.iconsOnly && quickLinksUI.density === 'compact';
  const gridCols = quickLinksUI.iconsOnly
    ? "grid-cols-4 md:grid-cols-4 xl:grid-cols-4"
    : "grid-cols-2 md:grid-cols-2 xl:grid-cols-2";

  const currentEdit = editTarget ? (linkGroups.find(g => g.id === editTarget.groupId)?.links.find(l => l.id === editTarget.id) || null) : null;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/80" id="quick-links-heading">{t.quickLinks.title}</h2>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsAddModalOpen(true)} 
            className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white flex items-center gap-1"
            aria-label={t.quickLinks.add}
            disabled={!currentGroup}
          >
            <FiPlus className="w-3 h-3" />
            {t.quickLinks.add}
          </button>
          <button
            onClick={() => { resetQuickLinks(); initializeGroupsFromQuickLinks(); }}
            className="rounded-lg border border-white/10 px-2 py-1 text-xs text-white/70 hover:border-white/20 hover:text-white flex items-center gap-1"
            title={t.quickLinks.reset}
            aria-label={t.quickLinks.reset}
          >
            <FiRotateCcw className="w-3 h-3" />
            {t.quickLinks.reset}
          </button>
        </div>
      </div>

      <div className="flex gap-4">
        {/* Sidebar: folders */}
        <aside className="w-40 shrink-0 md:w-56" aria-label={t.quickLinks.folders}>
          <div className="mb-2 flex items-center justify-between text-xs text-white/60">
            <span>{t.quickLinks.folders}</span>
            <button onClick={() => { const name = prompt(t.quickLinks.newGroupPrompt) || t.quickLinks.newGroupDefault; addGroup(name); }} className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[11px] text-white/70 hover:border-white/20" aria-label={t.quickLinks.add}>
              <FiPlus className="h-3 w-3" />
            </button>
          </div>
          <div className="max-h-64 overflow-auto pr-1">
            {linkGroups.map((g) => (
              <div key={g.id} className="mb-1 flex items-center gap-1">
                {editingGroupId === g.id ? (
                  <input
                    value={editingGroupName}
                    onChange={(e) => setEditingGroupName(e.target.value)}
                    onBlur={() => { renameGroup(g.id, editingGroupName.trim() || g.name); setEditingGroupId(null); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { renameGroup(g.id, editingGroupName.trim() || g.name); setEditingGroupId(null); }}}
                    className="w-full rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs outline-none"
                    autoFocus
                  />
                ) : (
                  <button
                    onClick={() => setSelectedGroupId(g.id)}
                    onDoubleClick={() => { setEditingGroupId(g.id); setEditingGroupName(g.name); }}
                    className={`flex-1 truncate rounded-md px-2 py-1 text-left text-xs transition border ${selectedGroupId===g.id? 'bg-white/15 border-white/30 text-white' : 'bg-white/5 border-white/10 text-white/70 hover:border-white/20 hover:text-white'}`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      try {
                        const data = JSON.parse(e.dataTransfer.getData('application/json')) as { groupId: string; index: number };
                        if (data.groupId !== g.id) moveQuickLinkBetweenGroups(data.groupId, data.index, g.id, (linkGroups.find(x => x.id === g.id)?.links.length || 0));
                      } catch {}
                    }}
                  >
                    {g.name}
                  </button>
                )}
                <button title="Remove group" aria-label="Remove group" className="rounded-md border border-white/10 bg-white/5 p-1 text-[10px] text-white/70 hover:border-white/20" onClick={() => removeGroup(g.id)}>
                  <FiX className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Content: links */}
        <section id={currentGroup ? `panel-${currentGroup.id}` : undefined} aria-labelledby={currentGroup ? undefined : 'quick-links-heading'} className="min-w-0 flex-1">
          {isList ? (
            <div className="flex flex-col divide-y divide-white/10" role="list" aria-labelledby="quick-links-heading">
              {linksWithFavicon.map((link) => (
                <div key={link.id} role="listitem" className="px-1 py-1">
                  <a href={link.url} onContextMenu={(e) => handleContextMenu(e, link.id)} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/5" aria-label={`Open ${link.label}`}>
                    {link.icon ? (
                      <img src={link.icon} alt="" className="h-5 w-5 rounded" />
                    ) : link.favicon ? (
                      <img src={link.favicon} alt="" className="h-5 w-5 rounded-sm" onError={(ev) => ((ev.currentTarget as HTMLImageElement).style.display = 'none')} />
                    ) : (
                      <span className="text-lg">🔗</span>
                    )}
                    <span className="truncate font-medium text-white/90">{link.label}</span>
                    <span className="ml-auto truncate text-xs text-white/40">{new URL(link.url).hostname}</span>
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className={`grid ${gridCols} gap-3`} role="list" aria-labelledby="quick-links-heading">{grid}</div>
          )}
        </section>
      </div>

      {/* Context Menu */}
      <ContextMenu isOpen={contextMenu.isOpen} x={contextMenu.x} y={contextMenu.y} onClose={closeContextMenu}>
        <ContextMenuItem onClick={() => { if (contextMenu.linkId && currentGroup) window.open((currentGroup.links.find(l=>l.id===contextMenu.linkId)?.url) || '#', '_blank'); closeContextMenu(); }} icon={<FiExternalLink className="w-4 h-4" />}>{t.quickLinks.context.openLink}</ContextMenuItem>
        <ContextMenuItem onClick={() => { if (contextMenu.linkId && currentGroup) navigator.clipboard.writeText(currentGroup.links.find(l=>l.id===contextMenu.linkId)?.url || ''); closeContextMenu(); }} icon={<FiCopy className="w-4 h-4" />}>{t.quickLinks.context.copyUrl}</ContextMenuItem>
        <ContextMenuItem onClick={() => { if (contextMenu.linkId && currentGroup) setEditTarget({ groupId: currentGroup.id, id: contextMenu.linkId }); closeContextMenu(); }} icon={<FiEdit3 className="w-4 h-4" />}>{t.quickLinks.context.edit}</ContextMenuItem>
        <ContextMenuItem onClick={() => { if (contextMenu.linkId && currentGroup) { const l = currentGroup.links.find(x=>x.id===contextMenu.linkId); if (l) addQuickLinkToGroup(currentGroup.id, { label: l.label + ' (copy)', url: l.url, color: l.color, icon: l.icon }); } closeContextMenu(); }} icon={<FiCopy className="w-4 h-4" />}>{t.quickLinks.context.duplicate}</ContextMenuItem>
        <ContextMenuItem onClick={() => { if (contextMenu.linkId && currentGroup) updateQuickLinkInGroup(currentGroup.id, contextMenu.linkId, { color: undefined, icon: undefined }); closeContextMenu(); }} icon={<span className="w-4 h-4">↺</span>}>{t.quickLinks.context.clearCustomizations}</ContextMenuItem>
        <ContextMenuItem onClick={handleRemoveLink} icon={<FiTrash2 className="w-4 h-4" />} danger>{t.quickLinks.context.removeLink}</ContextMenuItem>
      </ContextMenu>

      {/* Add Link Modal */}
      <AddLinkModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={handleAddLink} />

      {/* Edit Link Modal */}
      {currentEdit && (
        <EditLinkModal
          isOpen={!!currentEdit}
          onClose={() => setEditTarget(null)}
          initial={currentEdit}
          onSave={(u) => currentGroup && updateQuickLinkInGroup(currentGroup.id, currentEdit.id, u)}
          onDuplicate={(u) => currentGroup && addQuickLinkToGroup(currentGroup.id, u)}
        />
      )}
    </div>
  );
}

function faviconFor(url: string): string | null {
  try {
    const { host } = new URL(url);
    return `https://icons.duckduckgo.com/ip3/${host}.ico`;
  } catch {
    return null;
  }
}