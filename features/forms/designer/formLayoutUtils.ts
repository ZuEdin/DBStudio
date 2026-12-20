import { Form, FormElement } from '../../../types/index';

export const widthSequence = [
  '1/12', '1/6', '1/4', '1/3', '5/12', '1/2', '7/12', '2/3', '3/4', '5/6', '11/12', 'full'
];

export const findElement = (root: FormElement, id: string): FormElement | null => {
  if (root.id === id) return root;
  if (root.children) {
    for (const child of root.children) {
      const found = findElement(child, id);
      if (found) return found;
    }
  }
  return null;
};

export const updateFormLayout = (
  form: Form,
  updater: (layout: FormElement) => void,
  onFormChange: (form: Form) => void
) => {
  if (!form.layout) return;
  const newLayout = JSON.parse(JSON.stringify(form.layout));
  updater(newLayout);
  onFormChange({ ...form, layout: newLayout });
};

export const handleMoveElementDirect = (
  form: Form,
  id: string,
  direction: 'up' | 'down',
  onFormChange: (form: Form) => void
) => {
  updateFormLayout(
    form,
    (layout) => {
      const moveInTree = (parent: FormElement, elementId: string): boolean => {
        if (!parent.children) return false;
        const idx = parent.children.findIndex((c) => c.id === elementId);
        if (idx > -1) {
          if (direction === 'up' && idx > 0) {
            const temp = parent.children[idx];
            parent.children[idx] = parent.children[idx - 1];
            parent.children[idx - 1] = temp;
            return true;
          } else if (direction === 'down' && idx < parent.children.length - 1) {
            const temp = parent.children[idx];
            parent.children[idx] = parent.children[idx + 1];
            parent.children[idx + 1] = temp;
            return true;
          }
          return false;
        }
        return parent.children.some((c) => moveInTree(c, elementId));
      };
      moveInTree(layout, id);
    },
    onFormChange
  );
};

export const handleDuplicateElement = (
  form: Form,
  id: string,
  onFormChange: (form: Form) => void,
  onSelectNewId?: (newId: string) => void
) => {
  updateFormLayout(
    form,
    (layout) => {
      const cloneAndInsert = (parent: FormElement): boolean => {
        if (!parent.children) return false;
        const idx = parent.children.findIndex((c) => c.id === id);
        if (idx > -1) {
          const original = parent.children[idx];
          const clone = JSON.parse(JSON.stringify(original));
          const assignNewIds = (el: FormElement) => {
            el.id = crypto.randomUUID();
            if (el.label && el.type !== 'container' && el.type !== 'tabs') {
              el.label = `${el.label} (Kopie)`;
            }
            if (el.children) el.children.forEach(assignNewIds);
          };
          assignNewIds(clone);
          parent.children.splice(idx + 1, 0, clone);
          if (onSelectNewId) onSelectNewId(clone.id);
          return true;
        }
        return parent.children.some((c) => cloneAndInsert(c));
      };
      cloneAndInsert(layout);
    },
    onFormChange
  );
};

export const handleWidthStep = (
  form: Form,
  id: string,
  delta: number,
  onFormChange: (form: Form) => void
) => {
  updateFormLayout(
    form,
    (layout) => {
      const target = findElement(layout, id);
      if (!target) return;
      const current = target.width || 'full';
      let idx = widthSequence.indexOf(current);
      if (idx === -1) idx = widthSequence.length - 1;
      const nextIdx = Math.max(0, Math.min(widthSequence.length - 1, idx + delta));
      target.width = widthSequence[nextIdx] as any;
    },
    onFormChange
  );
};

export const deleteElementById = (
  form: Form,
  id: string,
  onFormChange: (form: Form) => void
) => {
  if (!id || id === form.layout?.id) return;
  updateFormLayout(
    form,
    (layout) => {
      const removeNode = (parent: FormElement, targetId: string): boolean => {
        if (!parent.children) return false;
        const idx = parent.children.findIndex((c) => c.id === targetId);
        if (idx > -1) {
          parent.children.splice(idx, 1);
          return true;
        }
        return parent.children.some((c) => removeNode(c, targetId));
      };
      removeNode(layout, id);
    },
    onFormChange
  );
};
