import React from 'react';
import { Form } from '../../../types/index';
import { Type, Plus } from 'lucide-react';

interface FormUxLogicTabProps {
  form: Form;
  displayedFields: Array<{ fieldId: string; label: string }>;
  onFormChange: (form: Form) => void;
}

export const FormUxLogicTab: React.FC<FormUxLogicTabProps> = ({
  form,
  displayedFields,
  onFormChange
}) => {
  return (
    <div className="p-6 animate-in fade-in space-y-6">
      <div className="bg-slate-100 p-4 border border-slate-200 rounded-lg">
        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
          <Type size={18} /> Cross-Field Validation &amp; UX-Regeln
        </h3>
        <p className="text-xs text-slate-600 mb-4">
          Spezifische Sichtbarkeits-, Sperr- und Pflichtfeld-Regeln für das User Interface.
        </p>

        <div className="space-y-2">
          {(form.crossFieldValidations || []).map((rule, idx) => (
            <div key={rule.id} className="flex flex-wrap gap-2 sm:gap-3 items-center bg-white border border-slate-200 rounded p-3 text-sm shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700">Wenn</span>
                <select
                  className="border rounded p-1.5 bg-slate-50 text-xs font-bold text-blue-600 max-w-[150px]"
                  value={rule.triggerFieldId}
                  onChange={(e) => {
                    const updated = [...(form.crossFieldValidations || [])];
                    updated[idx] = { ...updated[idx], triggerFieldId: e.target.value };
                    onFormChange({ ...form, crossFieldValidations: updated });
                  }}
                >
                  {displayedFields.map((f) => (
                    <option key={f.fieldId} value={f.fieldId}>{f.label}</option>
                  ))}
                </select>

                <select
                  className="border rounded p-1.5 bg-slate-50 text-xs"
                  value={rule.condition}
                  onChange={(e) => {
                    const updated = [...(form.crossFieldValidations || [])];
                    updated[idx] = { ...updated[idx], condition: e.target.value as any };
                    onFormChange({ ...form, crossFieldValidations: updated });
                  }}
                >
                  <option value="equals">=(gleich)</option>
                  <option value="not_equals">!=(ungleich)</option>
                  <option value="greater_than">&gt;(größer als)</option>
                  <option value="less_than">&lt;(kleiner als)</option>
                  <option value="not_empty">ist gefüllt</option>
                  <option value="is_empty">ist leer</option>
                  <option value="is_true">ist angehakt</option>
                  <option value="is_false">ist nicht angehakt</option>
                </select>

                {(rule.condition === 'equals' || rule.condition === 'not_equals' || rule.condition === 'greater_than' || rule.condition === 'less_than') && (
                  <input
                    type="text"
                    className="border rounded p-1.5 w-24 text-xs"
                    placeholder="Wert..."
                    value={rule.triggerValue || ''}
                    onChange={(e) => {
                      const updated = [...(form.crossFieldValidations || [])];
                      updated[idx] = { ...updated[idx], triggerValue: e.target.value };
                      onFormChange({ ...form, crossFieldValidations: updated });
                    }}
                  />
                )}
              </div>

              <span className="text-slate-400 font-bold hidden sm:inline">»</span>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-slate-700">dann mache</span>
                <select
                  className="border rounded p-1.5 bg-slate-50 text-xs font-bold text-indigo-600 max-w-[150px]"
                  value={rule.targetFieldId}
                  onChange={(e) => {
                    const updated = [...(form.crossFieldValidations || [])];
                    updated[idx] = { ...updated[idx], targetFieldId: e.target.value };
                    onFormChange({ ...form, crossFieldValidations: updated });
                  }}
                >
                  {displayedFields.map((f) => (
                    <option key={f.fieldId} value={f.fieldId}>{f.label}</option>
                  ))}
                </select>

                <select
                  className="border rounded p-1.5 bg-slate-50 text-xs"
                  value={rule.action}
                  onChange={(e) => {
                    const updated = [...(form.crossFieldValidations || [])];
                    updated[idx] = { ...updated[idx], action: e.target.value as any };
                    onFormChange({ ...form, crossFieldValidations: updated });
                  }}
                >
                  <option value="require">zum Pflichtfeld</option>
                  <option value="hide">unsichtbar</option>
                  <option value="disable">gesperrt (readonly)</option>
                </select>
              </div>

              <button
                className="text-red-500 hover:bg-red-50 p-1.5 rounded ml-auto text-xs font-bold shrink-0 self-start sm:self-auto"
                onClick={() => {
                  const updated = (form.crossFieldValidations || []).filter((r) => r.id !== rule.id);
                  onFormChange({ ...form, crossFieldValidations: updated });
                }}
              >
                Löschen
              </button>
            </div>
          ))}

          <button
            className="mt-4 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-bold"
            onClick={() => {
              const newRule = {
                id: crypto.randomUUID(),
                triggerFieldId: displayedFields[0]?.fieldId || '',
                condition: 'equals' as const,
                triggerValue: '',
                targetFieldId: displayedFields[1]?.fieldId || '',
                action: 'require' as const
              };
              onFormChange({ ...form, crossFieldValidations: [...(form.crossFieldValidations || []), newRule] });
            }}
          >
            <Plus size={16} /> Neue UX Regel
          </button>
        </div>
      </div>
    </div>
  );
};
