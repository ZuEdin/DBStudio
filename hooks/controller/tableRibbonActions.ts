import { Table, Field, FieldType } from '../../types/index';

export interface TableActionContext {
  action: string;
  payload?: any;
  currentView: any;
  activeObject: any;
  store: any;
  ui: any;
  setActiveObject: (obj: any) => void;
  setIsDirty: (dirty: boolean) => void;
  handleSetView: (view: any) => void;
}

const getTargetTable = (activeObject: any, currentView: any, store: any): Table | null => {
  return (
    (activeObject && 'fields' in activeObject ? (activeObject as Table) : null) ||
    (currentView.type === 'table_edit' || currentView.type === 'table_data'
      ? store.tables.find((t: Table) => t.id === currentView.tableId)
      : store.tables[0]) ||
    null
  );
};

export const handleTableRibbonActions = (ctx: TableActionContext): boolean => {
  const { action, payload, currentView, activeObject, store, ui, setActiveObject, setIsDirty, handleSetView } = ctx;

  switch (action) {
    case 'table_add_field': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable) {
        const newField: any = {
          id: crypto.randomUUID(),
          name: `Feld${targetTable.fields.length + 1}`,
          type: 'VARCHAR',
          length: 255,
          allowNull: true
        };
        const updatedTable = { ...targetTable, fields: [...targetTable.fields, newField] };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`Feld "${newField.name}" hinzugefügt.`, 'success');
      }
      return true;
    }

    case 'table_add_field_typed': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable) {
        const typeName = payload?.fieldType || 'VARCHAR';
        const defaultLength = payload?.length || (typeName === 'VARCHAR' ? 255 : undefined);
        const fieldPrefix =
          typeName === 'VARCHAR'
            ? 'Text'
            : typeName === 'INTEGER'
            ? 'Nummer'
            : typeName === 'DECIMAL'
            ? 'Betrag'
            : typeName === 'DATETIME'
            ? 'Datum'
            : typeName === 'BOOLEAN'
            ? 'Aktiv'
            : 'Auswahl';
        const newField: any = {
          id: crypto.randomUUID(),
          name: `${fieldPrefix}_${targetTable.fields.length + 1}`,
          type: typeName,
          length: defaultLength,
          allowNull: true,
          enumValues: typeName === 'ENUM' ? ['Option 1', 'Option 2', 'Option 3'] : undefined
        };
        const updatedTable = { ...targetTable, fields: [...targetTable.fields, newField] };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`Spalte "${newField.name}" (${typeName}) hinzugefügt.`, 'success');
      }
      return true;
    }

    case 'table_toggle_pk': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable && targetTable.fields.length > 0) {
        const updatedFields = targetTable.fields.map((f: Field, i: number) =>
          i === 0 ? { ...f, isPrimaryKey: !f.isPrimaryKey } : f
        );
        const updatedTable = { ...targetTable, fields: updatedFields };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`Primärschlüssel für "${updatedTable.fields[0].name}" umgeschaltet.`, 'info');
      }
      return true;
    }

    case 'table_toggle_nullable': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable && targetTable.fields.length > 0) {
        const fieldIdx = targetTable.fields.length > 1 ? 1 : 0;
        const updatedFields = targetTable.fields.map((f: Field, i: number) =>
          i === fieldIdx ? { ...f, allowNull: !f.allowNull } : f
        );
        const updatedTable = { ...targetTable, fields: updatedFields };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`Pflichtfeld (NOT NULL) für "${updatedFields[fieldIdx].name}" umgeschaltet.`, 'info');
      }
      return true;
    }

    case 'table_toggle_unique': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable && targetTable.fields.length > 0) {
        const fieldIdx = targetTable.fields.length > 1 ? 1 : 0;
        const updatedFields = targetTable.fields.map((f: Field, i: number) =>
          i === fieldIdx ? { ...f, isUnique: !f.isUnique } : f
        );
        const updatedTable = { ...targetTable, fields: updatedFields };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`Eindeutigkeits-Index (UNIQUE) für "${updatedFields[fieldIdx].name}" umgeschaltet.`, 'info');
      }
      return true;
    }

    case 'table_delete_selected_field': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable && targetTable.fields.length > 1) {
        const lastField = targetTable.fields[targetTable.fields.length - 1];
        const updatedFields = targetTable.fields.slice(0, -1);
        const updatedTable = { ...targetTable, fields: updatedFields };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`Feld "${lastField.name}" entfernt.`, 'warning');
      }
      return true;
    }

    case 'table_apply_audit_fields': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable) {
        const existingNames = new Set(targetTable.fields.map((f: Field) => f.name.toLowerCase()));
        const auditFields: Field[] = [
          { id: crypto.randomUUID(), name: 'ErstelltAm', type: 'DATETIME' as FieldType, allowNull: true },
          { id: crypto.randomUUID(), name: 'ErstelltVon', type: 'VARCHAR' as FieldType, length: 100, allowNull: true },
          { id: crypto.randomUUID(), name: 'GeaendertAm', type: 'DATETIME' as FieldType, allowNull: true },
          { id: crypto.randomUUID(), name: 'GeaendertVon', type: 'VARCHAR' as FieldType, length: 100, allowNull: true }
        ].filter((f) => !existingNames.has(f.name.toLowerCase()));

        if (auditFields.length === 0) {
          ui.addToast('Audit-Felder existieren bereits in dieser Tabelle.', 'info');
        } else {
          const updatedTable: Table = { ...targetTable, fields: [...targetTable.fields, ...auditFields] };
          store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
          setActiveObject(updatedTable);
          setIsDirty(true);
          ui.addToast(`${auditFields.length} Audit-Felder zur Tabelle "${targetTable.name}" hinzugefügt.`, 'success');
        }
      }
      return true;
    }

    case 'table_generate_mock': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable) {
        const count = payload?.count || 10;
        const existingData = targetTable.data || [];
        const newRows: any[] = [];
        for (let i = 0; i < count; i++) {
          const row: any = {};
          targetTable.fields.forEach((f: Field) => {
            if (f.isPrimaryKey) {
              row[f.name] = existingData.length + i + 1;
            } else if (f.type === 'INTEGER') {
              row[f.name] = Math.floor(Math.random() * 1000) + 1;
            } else if (f.type === 'DECIMAL') {
              row[f.name] = parseFloat((Math.random() * 500 + 10).toFixed(2));
            } else if (f.type === 'BOOLEAN') {
              row[f.name] = Math.random() > 0.5;
            } else if (f.type === 'DATETIME' || f.type === 'DATE') {
              row[f.name] = new Date().toISOString().substring(0, 19).replace('T', ' ');
            } else if (f.enumValues && f.enumValues.length > 0) {
              row[f.name] = f.enumValues[Math.floor(Math.random() * f.enumValues.length)];
            } else {
              row[f.name] = `Test ${f.name} ${existingData.length + i + 1}`;
            }
          });
          newRows.push(row);
        }
        const updatedTable = { ...targetTable, data: [...existingData, ...newRows] };
        store.setTables(store.tables.map((t: Table) => (t.id === updatedTable.id ? updatedTable : t)));
        setActiveObject(updatedTable);
        setIsDirty(true);
        ui.addToast(`${count} Testdatensätze generiert für "${targetTable.name}".`, 'success');
      }
      return true;
    }

    case 'table_open_ddl':
    case 'table_open_templates_modal':
    case 'table_open_computed_modal':
    case 'table_open_sequence_modal':
    case 'table_open_validation_modal':
    case 'table_open_gaeb_import':
    case 'table_open_mock_generator': {
      const targetTable = getTargetTable(activeObject, currentView, store);
      if (targetTable) {
        handleSetView({ type: 'table_edit', tableId: targetTable.id });
        window.dispatchEvent(new CustomEvent('table-designer-action', { detail: { action } }));
      }
      return true;
    }

    default:
      return false;
  }
};
