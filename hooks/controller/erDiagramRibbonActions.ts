export interface ErDiagramActionContext {
  action: string;
  currentView: any;
  store: any;
  ui: any;
}

export const handleErDiagramRibbonActions = (ctx: ErDiagramActionContext): boolean => {
  const { action, currentView, store, ui } = ctx;

  switch (action) {
    case 'save_relationships':
      void store.saveProject().then(() => ui.addToast('Layout gespeichert', 'success'));
      return true;

    case 'auto_layout':
      if (currentView.type === 'relationships') {
        const nodes = store.tables.map((t: any, index: number) => ({
          id: 'node_' + t.id,
          tableId: t.id,
          x: 50 + (index % 4) * 300,
          y: 50 + Math.floor(index / 4) * 300
        }));
        store.setLayout(nodes);
        ui.addToast('Auto-Layout angewendet.', 'success');
      }
      return true;

    case 'show_all_tables_in_erd': {
      if (currentView.type === 'relationships') {
        const existingTableIds = new Set((store.layout || []).map((n: any) => n.tableId));
        const missingTables = store.tables.filter((t: any) => !existingTableIds.has(t.id));
        if (missingTables.length === 0) {
          ui.addToast('Alle Tabellen sind bereits im Diagramm vorhanden.', 'info');
        } else {
          const currentNodes = [...(store.layout || [])];
          const startIndex = currentNodes.length;
          const newNodes = missingTables.map((t: any, i: number) => ({
            id: 'node_' + t.id,
            tableId: t.id,
            x: 50 + ((startIndex + i) % 4) * 300,
            y: 50 + Math.floor((startIndex + i) / 4) * 300
          }));
          store.setLayout([...currentNodes, ...newNodes]);
          ui.addToast(`${missingTables.length} Tabellen wurden zum Diagramm hinzugefügt.`, 'success');
        }
      }
      return true;
    }

    case 'validate_foreign_keys': {
      const invalidRels = store.relationships.filter((r: any) => {
        const fromT = store.tables.find((t: any) => t.id === r.fromTableId);
        const toT = store.tables.find((t: any) => t.id === r.toTableId);
        if (!fromT || !toT) return true;
        const fromF = fromT.fields.find((f: any) => f.id === r.fromFieldId);
        const toF = toT.fields.find((f: any) => f.id === r.toFieldId);
        return !fromF || !toF;
      });
      if (invalidRels.length === 0) {
        ui.addToast(
          `Integritätsprüfung bestanden: Alle ${store.relationships.length} Beziehungen sind valide.`,
          'success'
        );
      } else {
        ui.showMessage(
          'Integritätsfehler',
          `Es wurden ${invalidRels.length} inkonsistente Verknüpfungen mit fehlenden Feldern oder gelöschten Tabellen gefunden.`,
          'warning'
        );
      }
      return true;
    }

    case 'export_fk_ddl': {
      const fkStatements = store.relationships
        .map((r: any) => {
          const fromT = store.tables.find((t: any) => t.id === r.fromTableId);
          const toT = store.tables.find((t: any) => t.id === r.toTableId);
          const fromF = fromT?.fields.find((f: any) => f.id === r.fromFieldId);
          const toF = toT?.fields.find((f: any) => f.id === r.toFieldId);
          if (fromT && toT && fromF && toF) {
            return `ALTER TABLE "${fromT.name}" ADD CONSTRAINT "fk_${fromT.name}_${fromF.name}" FOREIGN KEY ("${fromF.name}") REFERENCES "${toT.name}" ("${toF.name}") ON DELETE CASCADE;`;
          }
          return null;
        })
        .filter(Boolean)
        .join('\n');

      if (!fkStatements) {
        ui.addToast('Keine Fremdschlüsselbeziehungen vorhanden.', 'info');
      } else {
        try {
          void navigator.clipboard.writeText(fkStatements);
          ui.addToast('Fremdschlüssel SQL DDL in die Zwischenablage kopiert!', 'success');
        } catch {
          ui.showMessage('Foreign Key DDL Skript', fkStatements, 'info');
        }
      }
      return true;
    }

    case 'export_er_image':
      ui.addToast('Nutzen Sie den Druck-Dialog (Ctrl+P) oder Screenshots.', 'info');
      return true;

    default:
      return false;
  }
};
