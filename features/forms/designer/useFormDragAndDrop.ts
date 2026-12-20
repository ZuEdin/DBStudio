import { useState } from 'react';
import { Form, FormElement, Table } from '../../../types/index';
import { findElement, updateFormLayout } from './formLayoutUtils';

interface UseFormDragAndDropParams {
  form: Form;
  allForms: Form[];
  mainFormTable?: Table;
  activeDesignerTabs: Record<string, string>;
  onFormChange: (form: Form) => void;
}

export const useFormDragAndDrop = ({
  form,
  allForms,
  mainFormTable,
  activeDesignerTabs,
  onFormChange
}: UseFormDragAndDropParams) => {
  const [draggedElementId, setDraggedElementId] = useState<string | null>(null);
  const [dragOverTargetId, setDragOverTargetId] = useState<string | null>(null);
  const [dropPosition, setDropPosition] = useState<'before' | 'after' | 'inside' | null>(null);
  const [linkingSubform, setLinkingSubform] = useState<Form | null>(null);

  const handleDragStart = (e: React.DragEvent, elementId: string) => {
    e.stopPropagation();
    setDraggedElementId(elementId);
    e.dataTransfer.setData('application/json', JSON.stringify({ type: 'move_element', id: elementId }));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnContainer = (e: React.DragEvent, containerId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const json = e.dataTransfer.getData('application/json');
    if (!json) return;

    try {
      const data = JSON.parse(json);
      updateFormLayout(
        form,
        (layout) => {
          let container = findElement(layout, containerId);
          if (!container) return;

          if (container.type === 'tabs') {
            const activePageId = activeDesignerTabs[container.id] || container.children?.[0]?.id;
            const activePage = (container.children || []).find((p) => p.id === activePageId) || container.children?.[0];
            if (activePage) {
              container = activePage;
            }
          }

          if (!container.children) container.children = [];

          if (data.type === 'move_element') {
            if (data.id === containerId) return;
            let itemToMove: FormElement | null = null;

            const removeAndFind = (parent: FormElement): boolean => {
              if (!parent.children) return false;
              const idx = parent.children.findIndex((c) => c.id === data.id);
              if (idx > -1) {
                itemToMove = parent.children[idx];
                parent.children.splice(idx, 1);
                return true;
              }
              return parent.children.some((c) => removeAndFind(c));
            };

            const isChild = (parent: FormElement, childId: string): boolean => {
              return parent.id === childId || (parent.children || []).some((c) => isChild(c, childId));
            };
            const draggedItem = findElement(layout, data.id);
            if (draggedItem && isChild(draggedItem, containerId)) return;

            removeAndFind(layout);
            if (itemToMove) container.children.push(itemToMove);
          } else if (data.type === 'container') {
            container.children.push({
              id: 'container_' + crypto.randomUUID(),
              type: 'container',
              className: 'grid grid-cols-1 md:grid-cols-2 gap-4 border border-dashed border-slate-200 p-4 rounded-lg my-2',
              children: []
            });
          } else if (data.type === 'tabs') {
            container.children.push({
              id: 'tabs_' + crypto.randomUUID(),
              type: 'tabs',
              className: 'my-4',
              children: [
                { id: 'tabpage_' + crypto.randomUUID(), type: 'tab_page', label: 'Registerkarte 1', children: [] },
                { id: 'tabpage_' + crypto.randomUUID(), type: 'tab_page', label: 'Registerkarte 2', children: [] }
              ]
            });
          } else if (data.type === 'accordion') {
            container.children.push({
              id: 'accordion_' + crypto.randomUUID(),
              type: 'accordion',
              className: 'my-4 space-y-2',
              children: [
                { id: 'collapse_' + crypto.randomUUID(), type: 'collapse_section', label: '1. Allgemeine Projektdaten', isExpanded: true, children: [] },
                { id: 'collapse_' + crypto.randomUUID(), type: 'collapse_section', label: '2. Kaufmännische Vereinbarungen', isExpanded: false, children: [] }
              ]
            });
          } else if (data.type === 'field') {
            container.children.push({ id: crypto.randomUUID(), type: 'field', fieldId: data.fieldId, label: data.label, className: 'mb-4' });
          } else if (data.type === 'button') {
            container.children.push({
              id: crypto.randomUUID(),
              type: 'button',
              label: data.label || '⚡ Makro ausführen',
              className: 'bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 mb-4',
              actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }]
            });
          } else if (data.type === 'dropdown_button') {
            container.children.push({
              id: crypto.randomUUID(),
              type: 'dropdown_button',
              label: data.label || 'Aktionen',
              className: 'bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 mb-4',
              dropdownItems: [
                { id: crypto.randomUUID(), label: '⚡ Makro 1 ausführen', actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }] },
                { id: crypto.randomUUID(), label: '⚡ Makro 2 ausführen', actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }] }
              ]
            });
          } else if (data.type === 'widget') {
            container.children.push({
              id: crypto.randomUUID(),
              type: 'field',
              fieldId: data.fieldId || '',
              label: data.label || 'Neues Widget',
              widgetType: data.widgetType,
              className: 'mb-4'
            });
          } else if (data.type === 'form') {
            setLinkingSubform(allForms.find((f) => f.id === data.formId) || null);
            (window as any).__tempContainerId = container.id;
          }
        },
        onFormChange
      );
    } catch (e) {
      console.error(e);
    }
    setDraggedElementId(null);
  };

  const handleDropOnElement = (e: React.DragEvent, targetElementId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const json = e.dataTransfer.getData('application/json');
    if (!json) return;

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const isAfter = e.clientY - rect.top > rect.height / 2;

    try {
      const data = JSON.parse(json);
      if (data.type === 'move_element' && data.id === targetElementId) return;

      updateFormLayout(
        form,
        (layout) => {
          let itemToInsert: FormElement | null = null;

          if (data.type === 'move_element') {
            const removeAndFind = (parent: FormElement): boolean => {
              if (!parent.children) return false;
              const idx = parent.children.findIndex((c) => c.id === data.id);
              if (idx > -1) {
                itemToInsert = parent.children[idx];
                parent.children.splice(idx, 1);
                return true;
              }
              return parent.children.some((c) => removeAndFind(c));
            };

            const draggedEl = findElement(layout, data.id);
            const targetEl = findElement(layout, targetElementId);

            if (draggedEl && targetEl) {
              const isChild = (parent: FormElement, childId: string): boolean => {
                return parent.id === childId || (parent.children || []).some((c) => isChild(c, childId));
              };
              if (!isChild(draggedEl, targetElementId)) {
                removeAndFind(layout);
              }
            }
          } else if (data.type === 'field') {
            const targetField = mainFormTable?.fields.find((f) => f.id === data.fieldId);
            const isMd =
              targetField?.rendererType === 'markdown' ||
              targetField?.type === 'TEXT' ||
              (data.label || '').toLowerCase().includes('markdown') ||
              (data.label || '').toLowerCase().includes('beschreibung') ||
              (data.label || '').toLowerCase().includes('notiz');
            itemToInsert = {
              id: crypto.randomUUID(),
              type: 'field',
              fieldId: data.fieldId,
              label: data.label,
              widgetType: isMd ? 'markdown' : undefined,
              className: 'mb-4'
            };
          } else if (data.type === 'container') {
            itemToInsert = {
              id: 'container_' + crypto.randomUUID(),
              type: 'container',
              className: 'grid grid-cols-1 md:grid-cols-2 gap-4 border border-dashed border-slate-200 p-4 rounded-lg my-2',
              children: []
            };
          } else if (data.type === 'tabs') {
            itemToInsert = {
              id: 'tabs_' + crypto.randomUUID(),
              type: 'tabs',
              className: 'my-4',
              children: [
                { id: 'tabpage_' + crypto.randomUUID(), type: 'tab_page', label: 'Registerkarte 1', children: [] },
                { id: 'tabpage_' + crypto.randomUUID(), type: 'tab_page', label: 'Registerkarte 2', children: [] }
              ]
            };
          } else if (data.type === 'button') {
            itemToInsert = {
              id: crypto.randomUUID(),
              type: 'button',
              label: data.label || '⚡ Makro ausführen',
              className: 'bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 mb-4',
              actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }]
            };
          } else if (data.type === 'dropdown_button') {
            itemToInsert = {
              id: crypto.randomUUID(),
              type: 'dropdown_button',
              label: data.label || 'Aktionen',
              className: 'bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-2 mb-4',
              dropdownItems: [
                { id: crypto.randomUUID(), label: '⚡ Makro 1 ausführen', actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }] },
                { id: crypto.randomUUID(), label: '⚡ Makro 2 ausführen', actions: [{ id: crypto.randomUUID(), trigger: 'OnClick', actionType: 'RunMacro', macroId: '' }] }
              ]
            };
          } else if (data.type === 'widget') {
            itemToInsert = {
              id: crypto.randomUUID(),
              type: 'field',
              fieldId: data.fieldId || '',
              label: data.label || 'Neues Widget',
              widgetType: data.widgetType,
              className: 'mb-4'
            };
          } else if (data.type === 'accordion') {
            itemToInsert = {
              id: 'accordion_' + crypto.randomUUID(),
              type: 'accordion',
              className: 'my-4 space-y-2',
              children: [
                { id: 'collapse_' + crypto.randomUUID(), type: 'collapse_section', label: '1. Allgemeine Projektdaten', isExpanded: true, children: [] },
                { id: 'collapse_' + crypto.randomUUID(), type: 'collapse_section', label: '2. Kaufmännische Vereinbarungen', isExpanded: false, children: [] }
              ]
            };
          }

          if (itemToInsert) {
            const insertRelative = (parent: FormElement): boolean => {
              if (!parent.children) return false;
              const idx = parent.children.findIndex((c) => c.id === targetElementId);
              if (idx > -1) {
                const insertIdx = isAfter ? idx + 1 : idx;
                parent.children.splice(insertIdx, 0, itemToInsert!);
                return true;
              }
              return parent.children.some((c) => insertRelative(c));
            };
            insertRelative(layout);
          }
        },
        onFormChange
      );
    } catch (e) {
      console.error(e);
    }
    setDraggedElementId(null);
    setDragOverTargetId(null);
    setDropPosition(null);
  };

  const handleLinkSubform = (masterFieldId: string, childFieldId: string) => {
    const containerId = (window as any).__tempContainerId;
    if (linkingSubform && containerId) {
      updateFormLayout(
        form,
        (layout) => {
          const container = findElement(layout, containerId);
          if (container && container.children) {
            container.children.push({
              id: crypto.randomUUID(),
              type: 'subform',
              label: linkingSubform.name,
              subform: {
                formId: linkingSubform.id,
                masterLinkFieldId: masterFieldId,
                childLinkFieldId: childFieldId,
                canAdd: true,
                canEdit: true,
                canDelete: true
              },
              className: 'border p-2 rounded bg-indigo-50'
            });
          }
        },
        onFormChange
      );
    }
    setLinkingSubform(null);
  };

  return {
    draggedElementId,
    setDraggedElementId,
    dragOverTargetId,
    setDragOverTargetId,
    dropPosition,
    setDropPosition,
    linkingSubform,
    setLinkingSubform,
    handleDragStart,
    handleDropOnContainer,
    handleDropOnElement,
    handleLinkSubform
  };
};
