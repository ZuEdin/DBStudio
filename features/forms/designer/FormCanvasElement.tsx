import React from 'react';
import { FormElement, getWidthClasses } from '../../../types/index';
import {
  GripVertical, ChevronDown, ChevronsUpDown, Plus, ArrowUp, ArrowDown,
  Copy, Trash2, BookOpen, Calculator, ShieldCheck, PenTool, MapPin,
  Building2, Navigation, QrCode, Euro
} from 'lucide-react';

interface FormCanvasElementProps {
  el: FormElement;
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
  draggedElementId: string | null;
  dragOverTargetId: string | null;
  dropPosition: 'before' | 'after' | 'inside' | null;
  formLayoutRootId?: string;
  activeDesignerTabs: Record<string, string>;
  setActiveDesignerTabs: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  expandedSections: Record<string, boolean>;
  setExpandedSections: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  handleDragStart: (e: React.DragEvent, id: string) => void;
  handleElementDragOver: (e: React.DragEvent, id: string) => void;
  handleElementDragLeave: (e: React.DragEvent, id: string) => void;
  handleDropOnContainer: (e: React.DragEvent, id: string) => void;
  handleDropOnElement: (e: React.DragEvent, id: string) => void;
  handleWidthStep: (id: string, delta: number) => void;
  handleMoveElementDirect: (id: string, dir: 'up' | 'down') => void;
  handleDuplicateElement: (id: string) => void;
  deleteSelected: () => void;
  onAddTabPage?: (tabsId: string) => void;
  onAddAccordionSection?: (accordionId: string) => void;
}

export const FormCanvasElement: React.FC<FormCanvasElementProps> = (props) => {
  const {
    el, selectedElementId, setSelectedElementId, draggedElementId,
    dragOverTargetId, dropPosition, formLayoutRootId,
    activeDesignerTabs, setActiveDesignerTabs, expandedSections, setExpandedSections,
    handleDragStart, handleElementDragOver, handleElementDragLeave,
    handleDropOnContainer, handleDropOnElement, handleWidthStep,
    handleMoveElementDirect, handleDuplicateElement, deleteSelected,
    onAddTabPage, onAddAccordionSection
  } = props;

  const isSelected = el.id === selectedElementId;
  const isDragging = el.id === draggedElementId;
  const widthClass = getWidthClasses(el.width);
  const baseClass = `relative border transition-all cursor-pointer ${
    isSelected ? 'border-blue-500 ring-2 ring-blue-500/20 z-10' : 'border-transparent hover:border-blue-300'
  } ${isDragging ? 'opacity-40' : 'opacity-100'} ${widthClass}`.trim();

  const commonProps = {
    onClick: (e: React.MouseEvent) => { e.stopPropagation(); setSelectedElementId(el.id); },
    draggable: true,
    onDragStart: (e: React.DragEvent) => handleDragStart(e, el.id),
    onDragOver: (e: React.DragEvent) => handleElementDragOver(e, el.id),
    onDragLeave: (e: React.DragEvent) => handleElementDragLeave(e, el.id),
    onDrop: (e: React.DragEvent) => handleDropOnElement(e, el.id)
  };

  const DropIndicator = ({ position }: { position: 'before' | 'after' }) => {
    if (dragOverTargetId !== el.id || dropPosition !== position) return null;
    return (
      <div className={`w-full py-0.5 flex items-center justify-center z-30 pointer-events-none ${position === 'before' ? '-mt-1 mb-1' : 'mt-1 -mb-1'}`}>
        <div className="w-full h-1.5 bg-blue-500 rounded-full shadow-md shadow-blue-500/40 flex items-center justify-center relative animate-pulse">
          <span className="absolute bg-blue-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow border border-blue-400">
            {position === 'before' ? '↑ Hier davor einfügen' : '↓ Hier danach einfügen'}
          </span>
        </div>
      </div>
    );
  };

  const SelectionOverlayActions = () => {
    if (!isSelected || el.id === formLayoutRootId) return null;
    const currentWidth = el.width || 'auto';
    return (
      <div className="absolute -top-3.5 right-1.5 bg-slate-900 text-white text-[10px] rounded-md flex items-center shadow-lg z-30 overflow-hidden border border-slate-700/80 divide-x divide-slate-700" onClick={(e) => e.stopPropagation()}>
        <span className="px-1.5 py-0.5 text-[9px] font-mono text-indigo-300 font-bold bg-slate-800" title="Aktuelle Breite">{currentWidth}</span>
        <button onClick={(e) => { e.preventDefault(); handleWidthStep(el.id, -1); }} className="px-1.5 py-0.5 hover:bg-slate-700 transition-colors font-bold text-slate-300 hover:text-white" title="Verkleinern (-)">-</button>
        <button onClick={(e) => { e.preventDefault(); handleWidthStep(el.id, 1); }} className="px-1.5 py-0.5 hover:bg-slate-700 transition-colors font-bold text-slate-300 hover:text-white" title="Vergrößern (+)">+</button>
        <button onClick={(e) => { e.preventDefault(); handleMoveElementDirect(el.id, 'up'); }} className="p-1 hover:bg-slate-700 transition-colors text-slate-300 hover:text-white" title="Nach oben"><ArrowUp size={11} /></button>
        <button onClick={(e) => { e.preventDefault(); handleMoveElementDirect(el.id, 'down'); }} className="p-1 hover:bg-slate-700 transition-colors text-slate-300 hover:text-white" title="Nach unten"><ArrowDown size={11} /></button>
        <button onClick={(e) => { e.preventDefault(); handleDuplicateElement(el.id); }} className="p-1 hover:bg-slate-700 transition-colors text-indigo-300 hover:text-indigo-100" title="Duplizieren"><Copy size={11} /></button>
        <button onClick={(e) => { e.preventDefault(); deleteSelected(); }} className="p-1 hover:bg-red-600 transition-colors text-red-300 hover:text-white" title="Löschen"><Trash2 size={11} /></button>
      </div>
    );
  };

  const GripHandle = () => (
    <div className="absolute left-0 top-0 bottom-0 w-4 flex items-center justify-center cursor-move text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity z-20">
      <GripVertical size={12} />
    </div>
  );

  const renderChild = (child: FormElement) => (
    <FormCanvasElement key={child.id} {...props} el={child} />
  );

  if (el.type === 'container') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div
          className={`${baseClass} ${el.className} min-h-[40px] group/container relative`}
          onClick={(e) => { e.stopPropagation(); setSelectedElementId(el.id); }}
          onDragOver={(e) => handleElementDragOver(e, el.id)}
          onDragLeave={(e) => handleElementDragLeave(e, el.id)}
          onDrop={(e) => handleDropOnContainer(e, el.id)}
          draggable
          onDragStart={(e) => handleDragStart(e, el.id)}
        >
          <SelectionOverlayActions />
          <div className="absolute right-0 top-0 p-1 cursor-move text-slate-300 hover:text-blue-500 opacity-0 group-hover/container:opacity-100 z-20 bg-white/50 rounded">
            <GripVertical size={14} />
          </div>
          {el.children?.length === 0 && <div className="text-xs text-slate-400 text-center py-4 border-2 border-dashed border-slate-200 rounded pointer-events-none">Hier Elemente ablegen</div>}
          {el.children?.map(renderChild)}
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'tabs') {
    const tabPages = el.children || [];
    const activeTabPageId = activeDesignerTabs[el.id] || tabPages[0]?.id || '';
    const activePage = tabPages.find((p) => p.id === activeTabPageId) || tabPages[0];

    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div
          className={`${baseClass} bg-slate-50 dark:bg-slate-900/40 p-4 border border-dashed border-slate-300 dark:border-slate-800 rounded-xl group relative`}
          onClick={(e) => { e.stopPropagation(); setSelectedElementId(el.id); }}
          onDragOver={(e) => handleElementDragOver(e, el.id)}
          onDragLeave={(e) => handleElementDragLeave(e, el.id)}
          onDrop={(e) => handleDropOnContainer(e, el.id)}
          draggable
          onDragStart={(e) => handleDragStart(e, el.id)}
        >
          <SelectionOverlayActions />
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-2 rounded-t-lg items-center justify-between">
            <div className="flex overflow-x-auto whitespace-nowrap">
              {tabPages.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setActiveDesignerTabs((prev) => ({ ...prev, [el.id]: tab.id })); setSelectedElementId(tab.id); }}
                  className={`px-3 py-1.5 text-xs font-semibold border-b-2 transition-all ${
                    tab.id === activeTabPageId
                      ? 'border-blue-600 text-blue-600 bg-white dark:bg-slate-900 shadow-sm'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {tab.label || `Registerkarte ${idx + 1}`}
                </button>
              ))}
            </div>
            {onAddTabPage && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onAddTabPage(el.id); }}
                className="m-1 bg-blue-50 hover:bg-blue-100 text-blue-600 px-2 py-1 rounded text-[10px] font-bold flex items-center gap-1"
              >
                <Plus size={10} strokeWidth={3} /> Tab hinzufügen
              </button>
            )}
          </div>
          <div className="p-2 border-x border-b border-slate-200 dark:border-slate-800 rounded-b-lg bg-white dark:bg-slate-900/20 min-h-[80px]">
            {activePage ? renderChild(activePage) : <div className="text-xs text-slate-400 text-center py-4">Keine Registerkarten</div>}
          </div>
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'accordion') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div className={`${baseClass} ${el.className || 'my-4 space-y-2'}`} {...commonProps}>
          <SelectionOverlayActions />
          <GripHandle />
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5"><ChevronsUpDown size={14} className="text-blue-600" /> Akkordeon</span>
            {onAddAccordionSection && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onAddAccordionSection(el.id); }}
                className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-2 py-0.5 rounded text-[10px] font-bold flex items-center gap-1"
              >
                <Plus size={10} strokeWidth={3} /> Sektion hinzufügen
              </button>
            )}
          </div>
          <div className="space-y-2">
            {el.children && el.children.length > 0 ? el.children.map(renderChild) : (
              <div className="border border-dashed border-slate-300 p-4 rounded text-center text-xs text-slate-400">Keine Sektionen</div>
            )}
          </div>
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'collapse_section') {
    const isExp = expandedSections[el.id] !== undefined ? expandedSections[el.id] : (el.isExpanded ?? true);
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div
          className={`${baseClass} border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white shadow-xs group relative`}
          onClick={(e) => { e.stopPropagation(); setSelectedElementId(el.id); }}
          onDragOver={(e) => handleElementDragOver(e, el.id)}
          onDragLeave={(e) => handleElementDragLeave(e, el.id)}
          onDrop={(e) => handleDropOnContainer(e, el.id)}
        >
          <SelectionOverlayActions />
          <div
            className="bg-slate-100 dark:bg-slate-800/60 px-3 py-2 flex items-center justify-between cursor-pointer border-b border-slate-200 select-none"
            onClick={(e) => { e.stopPropagation(); setExpandedSections((prev) => ({ ...prev, [el.id]: !isExp })); }}
          >
            <div className="flex items-center gap-2">
              <ChevronDown size={14} className={`text-slate-500 transition-transform ${isExp ? '' : '-rotate-90'}`} />
              <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">{el.label || 'Sektion'}</span>
            </div>
            <span className="text-[10px] text-slate-400 bg-slate-200 px-1.5 py-0.5 rounded font-mono">Einklappbar</span>
          </div>
          {isExp && (
            <div className="p-3 bg-slate-50/50 min-h-[60px]">
              {el.children?.length === 0 && <div className="text-xs text-slate-400 text-center py-2 pointer-events-none">Hier Elemente ablegen</div>}
              {el.children?.map(renderChild)}
            </div>
          )}
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'tab_page') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div
          className={`${baseClass} bg-slate-50/50 p-2 border border-dashed border-slate-200 dark:border-slate-800 rounded min-h-[60px] group relative`}
          onClick={(e) => { e.stopPropagation(); setSelectedElementId(el.id); }}
          onDragOver={(e) => handleElementDragOver(e, el.id)}
          onDragLeave={(e) => handleElementDragLeave(e, el.id)}
          onDrop={(e) => handleDropOnContainer(e, el.id)}
        >
          <SelectionOverlayActions />
          <div className="text-[10px] text-slate-400 font-semibold mb-2 flex items-center justify-between border-b border-slate-100 pb-1">
            <span>Registerkarte: {el.label}</span>
          </div>
          {el.children?.length === 0 && <div className="text-xs text-slate-400 text-center py-2 pointer-events-none">Hier Elemente ablegen</div>}
          {el.children?.map(renderChild)}
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'field') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div className={`${baseClass} ${el.className} bg-white p-3 pr-4 pl-8 rounded-lg border border-slate-200 group shadow-sm`} {...commonProps}>
          <SelectionOverlayActions />
          <GripHandle />
          {!el.hideLabel ? (
            <label className="block text-sm font-medium text-slate-700 mb-1.5 pointer-events-none">{el.label}</label>
          ) : (
            <span className="block text-[10px] text-slate-400 italic mb-1.5 pointer-events-none">{el.label} (ausgeblendet)</span>
          )}
          <div className="flex gap-2 relative pointer-events-none">
            {el.widgetType === 'gaeb-picker' ? (
              <div className="w-full bg-blue-50/50 border border-blue-200 rounded-lg p-2.5 flex items-center justify-between text-xs pointer-events-none">
                <span className="flex items-center gap-2 text-blue-900 font-medium"><BookOpen size={15} className="text-blue-600" /> GAEB / DIN 276</span>
                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded">Katalog</span>
              </div>
            ) : el.widgetType === 'measurement-grid' ? (
              <div className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs pointer-events-none">
                <div className="flex items-center justify-between mb-1 text-[11px] font-bold text-slate-600">
                  <span className="flex items-center gap-1"><Calculator size={13} className="text-amber-600" /> Aufmaßzeilen</span>
                  <span className="text-emerald-700 font-mono font-bold">Summe: 0,00 m³</span>
                </div>
              </div>
            ) : el.widgetType === 'four-eyes-approval' ? (
              <div className="w-full bg-emerald-50/60 border border-emerald-300 rounded-lg p-2.5 flex items-center justify-between text-xs pointer-events-none">
                <span className="flex items-center gap-2 text-emerald-950 font-medium"><ShieldCheck size={16} className="text-emerald-600" /> 4-Augen-Freigabe</span>
                <span className="bg-emerald-200 text-emerald-900 text-[10px] font-bold px-2 py-0.5 rounded">VOB</span>
              </div>
            ) : el.widgetType === 'signature' ? (
              <div className="w-full bg-slate-50 border border-dashed border-slate-300 rounded-lg p-3 text-center text-xs text-slate-400 pointer-events-none flex items-center justify-center gap-2">
                <PenTool size={14} className="text-slate-500" /> Digitale Unterschrift
              </div>
            ) : el.widgetType === 'photo-marker' ? (
              <div className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 flex items-center justify-between text-xs text-slate-600 pointer-events-none">
                <span className="flex items-center gap-1.5"><MapPin size={14} className="text-rose-500" /> Plan- & Fotomarker</span>
                <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded">Plan</span>
              </div>
            ) : el.widgetType === 'din5008-address' ? (
              <div className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs text-slate-500 pointer-events-none">
                <div className="flex items-center gap-1.5 font-semibold text-slate-700 mb-1"><Building2 size={13} className="text-indigo-600" /> DIN 5008 Anschrift</div>
              </div>
            ) : el.widgetType === 'geolocation' ? (
              <div className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 flex items-center justify-between text-xs pointer-events-none">
                <span className="flex items-center gap-1.5 text-slate-700"><Navigation size={13} className="text-blue-600" /> GPS</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-mono px-1.5 py-0.5 rounded">Koordinaten</span>
              </div>
            ) : el.widgetType === 'barcode-scanner' ? (
              <div className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 flex items-center justify-between text-xs pointer-events-none">
                <span className="flex items-center gap-1.5 text-slate-700"><QrCode size={13} className="text-purple-600" /> Barcode/QR</span>
                <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded">Scanner</span>
              </div>
            ) : el.widgetType === 'currency' ? (
              <div className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 flex items-center justify-between text-xs pointer-events-none">
                <span className="flex items-center gap-1.5 text-slate-700"><Euro size={13} className="text-emerald-600" /> Währung</span>
                <span className="text-[11px] font-mono font-bold text-slate-800">0,00 €</span>
              </div>
            ) : el.widgetType === 'select' ? (
              <div className="w-full relative pointer-events-none">
                <select className="w-full appearance-none bg-white border border-slate-300 text-slate-600 text-sm rounded px-3 py-2 shadow-sm pointer-events-none" disabled>
                  <option>Auswählen...</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 text-slate-400"><ChevronDown size={14} /></div>
              </div>
            ) : el.widgetType === 'textarea' ? (
              <textarea className="w-full bg-slate-50 border border-slate-300 text-slate-400 text-sm rounded px-3 py-2 pointer-events-none min-h-[80px]" placeholder="Text eingeben..." readOnly />
            ) : (el.widgetType === 'checkbox' || el.widgetType === 'switch') ? (
              <div className="flex items-center gap-2 pointer-events-none py-1.5">
                <input type="checkbox" className="w-4 h-4 text-blue-600 border-slate-300 rounded" readOnly />
                <span className="text-sm text-slate-600">{el.widgetType === 'switch' ? 'Schalter' : 'Aktivieren'}</span>
              </div>
            ) : (
              <input type="text" className="w-full bg-slate-50 border border-slate-300 text-slate-400 text-sm rounded px-3 py-2 pointer-events-none" placeholder="Eingabe..." readOnly />
            )}
          </div>
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'label') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div className={`${baseClass} ${el.className} pl-8 py-2 group relative`} {...commonProps}>
          <SelectionOverlayActions />
          <GripHandle />
          {el.label}
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'button') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div className={`${baseClass} pl-8 pr-2 py-2 group inline-block mr-2 relative`} {...commonProps}>
          <SelectionOverlayActions />
          <GripHandle />
          <button className={`${el.className} pointer-events-none opacity-90 shadow-sm transition-all focus:ring`}>
            {el.label || 'Button'}
          </button>
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'dropdown_button') {
    const count = el.dropdownItems?.length || 0;
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div className={`${baseClass} pl-8 pr-2 py-2 group inline-block mr-2 relative`} {...commonProps}>
          <SelectionOverlayActions />
          <GripHandle />
          <div className="inline-flex items-center gap-2 pointer-events-none">
            <button className={`${el.className || 'bg-slate-800 text-white font-bold py-2 px-4 rounded-lg shadow-sm'} opacity-90 flex items-center gap-2`}>
              <span>{el.label || 'Aktionen'}</span>
              <ChevronDown size={14} />
            </button>
            <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-semibold border border-slate-300">
              {count} Sub-Aktionen
            </span>
          </div>
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  if (el.type === 'subform') {
    return (
      <React.Fragment key={el.id}>
        <DropIndicator position="before" />
        <div className={`${baseClass} ${el.className} p-4 pl-6 group relative`} {...commonProps}>
          <SelectionOverlayActions />
          <GripHandle />
          <div className="font-bold text-indigo-700 pointer-events-none">Subform: {el.label}</div>
          <div className="text-xs text-indigo-400">Verknüpftes Formular</div>
        </div>
        <DropIndicator position="after" />
      </React.Fragment>
    );
  }

  return null;
};
