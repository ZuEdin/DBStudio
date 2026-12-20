import React from 'react';
import { Form, FormElement } from '../../../types/index';
import {
  Columns, Layout, ChevronsUpDown, GripVertical, Plus, BookOpen, Calculator,
  ShieldCheck, PenTool, MapPin, Building2, Navigation, QrCode, Euro, Code, Zap, ChevronDown
} from 'lucide-react';
import { updateFormLayout } from './formLayoutUtils';

interface FormToolboxSidebarProps {
  form: Form;
  displayedFields: Array<{ fieldId: string; label: string }>;
  allForms: Form[];
  onFormChange: (form: Form) => void;
  onOpenCodeExport: () => void;
}

export const FormToolboxSidebar: React.FC<FormToolboxSidebarProps> = ({
  form,
  displayedFields,
  allForms,
  onFormChange,
  onOpenCodeExport
}) => {
  const addLayoutElement = (newEl: FormElement) => {
    updateFormLayout(
      form,
      (layout) => {
        if (!layout.children) layout.children = [];
        layout.children.push(newEl);
      },
      onFormChange
    );
  };

  return (
    <div className="h-1/3 border-t border-slate-300 p-4 overflow-y-auto bg-slate-50">
      <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Struktur-Elemente</h4>
      <div className="space-y-1 mb-4">
        <div
          draggable
          onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'container', label: 'Zweispaltiger Container' }))}
          onClick={() => addLayoutElement({
            id: 'container_' + crypto.randomUUID(),
            type: 'container',
            className: 'grid grid-cols-1 md:grid-cols-2 gap-4 border border-dashed border-slate-200 p-4 rounded-lg my-2',
            children: []
          })}
          className="bg-sky-50 border border-sky-300 p-2 rounded-lg cursor-grab text-xs flex items-center justify-between text-sky-950 hover:bg-sky-100 font-bold shadow-xs transition-colors"
        >
          <span className="flex items-center gap-2"><Columns size={14} className="text-sky-600" /> Spaltenbereich (Container)</span>
          <Plus size={14} className="text-sky-700" />
        </div>

        <div
          draggable
          onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'tabs', label: 'Registerkarte' }))}
          onClick={() => addLayoutElement({
            id: 'tabs_' + crypto.randomUUID(),
            type: 'tabs',
            className: 'my-4',
            children: [
              { id: 'tabpage_' + crypto.randomUUID(), type: 'tab_page', label: 'Registerkarte 1', children: [] },
              { id: 'tabpage_' + crypto.randomUUID(), type: 'tab_page', label: 'Registerkarte 2', children: [] }
            ]
          })}
          className="bg-emerald-50 border border-emerald-300 p-2 rounded-lg cursor-grab text-xs flex items-center justify-between text-emerald-950 hover:bg-emerald-100 font-bold shadow-xs transition-colors"
        >
          <span className="flex items-center gap-2"><Layout size={14} className="text-emerald-600" /> Registerkarten (Tabs)</span>
          <Plus size={14} className="text-emerald-700" />
        </div>

        <div
          draggable
          onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'accordion', label: 'Akkordeon' }))}
          onClick={() => addLayoutElement({
            id: 'accordion_' + crypto.randomUUID(),
            type: 'accordion',
            className: 'my-4 space-y-2',
            children: [
              { id: 'collapse_' + crypto.randomUUID(), type: 'collapse_section', label: '1. Allgemeine Projektdaten', isExpanded: true, children: [] },
              { id: 'collapse_' + crypto.randomUUID(), type: 'collapse_section', label: '2. Kaufmännische Vereinbarungen', isExpanded: false, children: [] }
            ]
          })}
          className="bg-blue-50 border border-blue-300 p-2 rounded-lg cursor-grab text-xs flex items-center justify-between text-blue-950 hover:bg-blue-100 font-bold shadow-xs transition-colors"
        >
          <span className="flex items-center gap-2"><ChevronsUpDown size={14} className="text-blue-600" /> Akkordeon (Einklappbar)</span>
          <Plus size={14} className="text-blue-700" />
        </div>
      </div>

      <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Verfügbare Felder</h4>
      <p className="text-[10px] text-slate-400 mb-2">Drag & Drop auf das Formular.</p>
      <div className="space-y-1 mb-4">
        {displayedFields.map((f) => (
          <div
            key={f.fieldId}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'field', fieldId: f.fieldId, label: f.label }))}
            className="bg-white border p-1.5 rounded cursor-grab text-sm hover:shadow-sm flex gap-2 hover:border-blue-400 active:cursor-grabbing"
          >
            <GripVertical size={14} className="text-slate-400" /> {f.label}
          </div>
        ))}
      </div>

      <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Baufach-Widgets</h4>
      <div className="space-y-1.5 mb-4">
        {[
          { type: 'gaeb-picker', label: 'GAEB & DIN 276 Katalog', icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-300' },
          { type: 'measurement-grid', label: 'Aufmaß-Grid (Schnelleingabe)', icon: Calculator, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-300' },
          { type: 'four-eyes-approval', label: '4-Augen-Freigabe (VOB)', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-300' },
          { type: 'signature', label: 'Signatur / Abnahme', icon: PenTool, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-300' },
          { type: 'photo-marker', label: 'Plan- & Fotomarker', icon: MapPin, color: 'text-sky-600', bg: 'bg-sky-50 border-sky-300' },
          { type: 'din5008-address', label: 'DIN 5008 Anschrift', icon: Building2, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-300' },
          { type: 'geolocation', label: 'GPS Standort', icon: Navigation, color: 'text-teal-600', bg: 'bg-teal-50 border-teal-300' },
          { type: 'barcode-scanner', label: 'Barcode / QR Scan', icon: QrCode, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-300' },
          { type: 'currency', label: 'Währung / VOB Steuer', icon: Euro, color: 'text-indigo-600', bg: 'bg-indigo-50 border-indigo-300' }
        ].map((w) => {
          const Icon = w.icon;
          return (
            <div
              key={w.type}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'widget', widgetType: w.type, label: w.label }))}
              onClick={() => addLayoutElement({ id: crypto.randomUUID(), type: 'field', fieldId: '', label: w.label, widgetType: w.type as any, className: 'mb-4' })}
              className={`${w.bg} border p-1.5 rounded cursor-grab text-xs flex items-center justify-between hover:opacity-90 font-medium transition-colors`}
            >
              <span className="flex items-center gap-1.5"><Icon size={13} className={w.color} /> {w.label}</span>
              <Plus size={13} />
            </div>
          );
        })}
      </div>

      <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Code Export</h4>
      <button
        type="button"
        onClick={onOpenCodeExport}
        className="w-full bg-slate-800 hover:bg-slate-900 text-white p-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer mb-4"
      >
        <Code size={14} className="text-amber-400" /> Code Export (React / Angular)
      </button>

      <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Schaltflächen & Makros</h4>
      <div className="space-y-1 mb-4">
        <div
          draggable
          onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'button', label: '⚡ Makro ausführen' }))}
          onClick={() => addLayoutElement({
            id: crypto.randomUUID(),
            type: 'button',
            label: '⚡ Makro ausführen',
            className: 'bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 mb-4',
            actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }]
          })}
          className="bg-amber-50 border border-amber-300 p-2 rounded-lg cursor-grab text-xs flex items-center justify-between text-amber-950 hover:bg-amber-100 font-bold shadow-xs transition-colors"
        >
          <span className="flex items-center gap-2"><Zap size={14} className="text-amber-500 fill-amber-400" /> Schaltfläche (Makro)</span>
          <Plus size={14} className="text-amber-700" />
        </div>

        <div
          draggable
          onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'dropdown_button', label: 'Aktionen' }))}
          onClick={() => addLayoutElement({
            id: crypto.randomUUID(),
            type: 'dropdown_button',
            label: 'Aktionen',
            className: 'bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 mb-4',
            dropdownItems: [
              { id: crypto.randomUUID(), label: '⚡ Makro 1 ausführen', actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }] },
              { id: crypto.randomUUID(), label: '⚡ Makro 2 ausführen', actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }] }
            ]
          })}
          className="bg-indigo-50 border border-indigo-300 p-2 rounded-lg cursor-grab text-xs flex items-center justify-between text-indigo-950 hover:bg-indigo-100 font-bold shadow-xs transition-colors"
        >
          <span className="flex items-center gap-2"><Zap size={14} className="text-indigo-600 fill-indigo-400" /> Dropdown-Schaltfläche</span>
          <ChevronDown size={14} className="text-indigo-700" />
        </div>
      </div>

      <h4 className="font-bold text-xs text-slate-500 uppercase mb-2">Unterformulare</h4>
      <div className="space-y-1">
        {allForms.filter((f) => f.id !== form.id).map((f) => (
          <div
            key={f.id}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('application/json', JSON.stringify({ type: 'form', formId: f.id }))}
            className="bg-indigo-50 border border-indigo-200 p-1.5 rounded cursor-grab text-sm flex gap-2 text-indigo-700 hover:border-indigo-400 active:cursor-grabbing"
          >
            <Layout size={14} /> {f.name}
          </div>
        ))}
      </div>
    </div>
  );
};
