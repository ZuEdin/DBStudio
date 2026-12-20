import { useState, useEffect } from 'react';
import { Table, Relationship, LockInfo, ViewType } from '../../types/index';
import { cloudService } from '../../services/cloudService';
import { getProjectById } from '../../services/storageService';

interface UseAppLockingAndSyncParams {
  store: any;
  ui: any;
  chat: any;
  activeObject: any;
  setActiveObject: (obj: any) => void;
  setCurrentView: (view: ViewType) => void;
}

export const useAppLockingAndSync = ({
  store,
  ui,
  chat,
  activeObject,
  setActiveObject,
  setCurrentView
}: UseAppLockingAndSyncParams) => {
  const [activeLock, setActiveLock] = useState<LockInfo | null>(null);
  const [readOnlyMode, setReadOnlyMode] = useState(false);

  // --- Schema change notification system ---
  const [prevTables, setPrevTables] = useState<Table[]>([]);
  const [prevRelationships, setPrevRelationships] = useState<Relationship[]>([]);
  const [isSchemaTrackingReady, setIsSchemaTrackingReady] = useState(false);

  useEffect(() => {
    if (store.projectId && !isSchemaTrackingReady) {
      setPrevTables(store.tables || []);
      setPrevRelationships(store.relationships || []);
      setIsSchemaTrackingReady(true);
    }
  }, [store.projectId, store.tables, store.relationships, isSchemaTrackingReady]);

  // Track table changes (add, delete, modify) and broadcast in team chat
  useEffect(() => {
    if (!isSchemaTrackingReady || !store.projectId) return;

    if (store.tables.length > prevTables.length) {
      const added = store.tables.filter((t: Table) => !prevTables.some((pt) => pt.id === t.id));
      added.forEach((t: Table) => {
        const msg = `📢 [System] Tabelle '${t.name}' wurde von 'Me' erstellt.`;
        chat.sendSystemMessage('c1', msg, 'system', 'System');

        setTimeout(() => {
          const names = ['Sarah Müller', 'Tom Schmidt'];
          const selectedName = names[Math.floor(Math.random() * names.length)];
          const senderId = selectedName === 'Sarah Müller' ? 'u2' : 'u3';
          const replies = [
            `Sieht hervorragend aus! Ich passe mein Frontend direkt an die Tabelle '${t.name}' an.`,
            `Klasse, danke für das Schema von '${t.name}'. Ich werde direkt die API-Endpunkte dafür prüfen.`,
            `Gute Arbeit! Sind für '${t.name}' auch schon Fremdschlüssel definiert?`
          ];
          const reply = replies[Math.floor(Math.random() * replies.length)];
          chat.sendSystemMessage('c1', reply, senderId, selectedName);
        }, 3000);
      });
    } else if (store.tables.length < prevTables.length) {
      const deleted = prevTables.filter((pt) => !store.tables.some((t: Table) => t.id === pt.id));
      deleted.forEach((t) => {
        const msg = `⚠️ [System] Tabelle '${t.name}' wurde von 'Me' gelöscht.`;
        chat.sendSystemMessage('c1', msg, 'system', 'System');

        setTimeout(() => {
          const names = ['Sarah Müller', 'Tom Schmidt'];
          const selectedName = names[Math.floor(Math.random() * names.length)];
          const senderId = selectedName === 'Sarah Müller' ? 'u2' : 'u3';
          const replies = [
            `Oh, wir haben '${t.name}' gelöscht? Stimmt, das alte Schema war obsolet.`,
            `Ok, ich entferne die entsprechenden Code-Referenzen für '${t.name}'.`,
            `Gut zu wissen, dann brauche ich dafür keine Testdaten mehr generieren.`
          ];
          const reply = replies[Math.floor(Math.random() * replies.length)];
          chat.sendSystemMessage('c1', reply, senderId, selectedName);
        }, 3000);
      });
    } else if (store.tables.length === prevTables.length) {
      store.tables.forEach((t: Table) => {
        const prevT = prevTables.find((pt) => pt.id === t.id);
        if (prevT) {
          if (prevT.name !== t.name) {
            const msg = `🔄 [System] Tabelle '${prevT.name}' wurde in '${t.name}' umbenannt.`;
            chat.sendSystemMessage('c1', msg, 'system', 'System');
            setTimeout(() => {
              chat.sendSystemMessage(
                'c1',
                'Verstanden. Ich benenne das Modell in unserem Backend ebenfalls um.',
                'u3',
                'Tom Schmidt'
              );
            }, 3000);
          } else if (t.fields.length > prevT.fields.length) {
            const addedFields = t.fields.filter((f) => !prevT.fields.some((pf) => pf.id === f.id));
            addedFields.forEach((f) => {
              const msg = `➕ [System] Spalte '${f.name}' (${f.type}) wurde zur Tabelle '${t.name}' hinzugefügt.`;
              chat.sendSystemMessage('c1', msg, 'system', 'System');
              setTimeout(() => {
                chat.sendSystemMessage(
                  'c1',
                  `Perfekt, '${f.name}' ist genau das, was wir für die Suche benötigt haben!`,
                  'u2',
                  'Sarah Müller'
                );
              }, 3000);
            });
          } else if (t.fields.length < prevT.fields.length) {
            const deletedFields = prevT.fields.filter((pf) => !t.fields.some((f) => f.id === pf.id));
            deletedFields.forEach((pf) => {
              const msg = `➖ [System] Spalte '${pf.name}' wurde aus Tabelle '${t.name}' entfernt.`;
              chat.sendSystemMessage('c1', msg, 'system', 'System');
            });
          }
        }
      });
    }

    setPrevTables(store.tables);
  }, [store.tables, isSchemaTrackingReady, store.projectId]);

  // Track relationship additions
  useEffect(() => {
    if (!isSchemaTrackingReady || !store.projectId) return;

    if (store.relationships.length > prevRelationships.length) {
      const added = store.relationships.filter(
        (r: Relationship) => !prevRelationships.some((pr) => pr.id === r.id)
      );
      added.forEach((r: Relationship) => {
        const fromTab = store.tables.find((t: Table) => t.id === r.fromTableId);
        const toTab = store.tables.find((t: Table) => t.id === r.toTableId);
        if (fromTab && toTab) {
          const fromFld = fromTab.fields.find((f: any) => f.id === r.fromFieldId);
          const toFld = toTab.fields.find((f: any) => f.id === r.toFieldId);
          const msg = `🔗 [System] Neue Fremdschlüsselbeziehung definiert: '${fromTab.name}.${fromFld?.name || '?'}' verweist auf '${toTab.name}.${toFld?.name || '?'}'`;
          chat.sendSystemMessage('c1', msg, 'system', 'System');
          setTimeout(() => {
            chat.sendSystemMessage(
              'c1',
              `Hervorragend, das sichert die referenzielle Integrität zwischen '${fromTab.name}' und '${toTab.name}'!`,
              'u2',
              'Sarah Müller'
            );
          }, 3500);
        }
      });
    }

    setPrevRelationships(store.relationships || []);
  }, [store.relationships, isSchemaTrackingReady, store.projectId]);

  // Auto-restore last project & view on startup
  useEffect(() => {
    const autoLoad = async () => {
      await store.init();
      try {
        const lastProjectId = localStorage.getItem('lastProjectId');
        if (lastProjectId && !store.projectId) {
          const proj = await getProjectById(lastProjectId);
          if (proj) {
            store.loadProject(proj);
            const lastViewStr = localStorage.getItem(`lastView_${lastProjectId}`);
            if (lastViewStr) {
              try {
                const lastView = JSON.parse(lastViewStr);
                setCurrentView(lastView);

                if (lastView.tableId) {
                  const tbl = proj.data.tables.find((t) => t.id === lastView.tableId);
                  if (tbl) setActiveObject(tbl);
                } else if (lastView.queryId) {
                  const q = proj.data.queries.find((x) => x.id === lastView.queryId);
                  if (q) setActiveObject(q);
                } else if (lastView.formId) {
                  const f = proj.data.forms.find((x) => x.id === lastView.formId);
                  if (f) setActiveObject(f);
                } else if (lastView.reportId) {
                  const r = proj.data.reports.find((x) => x.id === lastView.reportId);
                  if (r) setActiveObject(r);
                } else if (lastView.chartId) {
                  const c = proj.data.charts?.find((x) => x.id === lastView.chartId);
                  if (c) setActiveObject(c);
                } else if (lastView.pageId) {
                  const p = proj.data.pages?.find((x) => x.id === lastView.pageId);
                  if (p) setActiveObject(p);
                } else if (lastView.workflowId) {
                  const w = proj.data.workflows?.find((x) => x.id === lastView.workflowId);
                  if (w) setActiveObject(w);
                }
              } catch (e) {
                console.error('Failed to restore last view', e);
              }
            }
          }
        }
      } catch (e) {
        console.error('Startup autoload failed', e);
      }
    };
    void autoLoad();
  }, []);

  // Project Auto-Save (every 15s when dirty)
  useEffect(() => {
    if (!store.projectId) return;

    const interval = setInterval(async () => {
      if (ui.isDirty) {
        try {
          await store.saveProject();
          ui.setIsDirty(false);
          ui.addToast('Projekt automatisch gesichert.', 'info');
        } catch (err) {
          console.error('Auto-Save fehlgeschlagen', err);
        }
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [store.projectId, ui.isDirty]);

  // Auto-Sync tables into relationship canvas nodes
  useEffect(() => {
    if (!store.tables || store.tables.length === 0) return;

    const currentNodes = store.layout || [];
    const layoutTableIds = new Set(currentNodes.map((n: any) => n.tableId));
    let hasChanges = false;
    let newLayout = [...currentNodes];

    const nodesToRemove = newLayout.filter((n) => !store.tables.find((t: Table) => t.id === n.tableId));
    if (nodesToRemove.length > 0) {
      newLayout = newLayout.filter((n) => store.tables.find((t: Table) => t.id === n.tableId));
      hasChanges = true;
    }

    const tablesToAdd = store.tables.filter((t: Table) => !layoutTableIds.has(t.id));
    if (tablesToAdd.length > 0) {
      tablesToAdd.forEach((t: Table, i: number) => {
        newLayout.push({
          id: `node_${t.id}`,
          tableId: t.id,
          x: 50 + ((i * 250) % 1000),
          y: 50 + Math.floor(i / 4) * 200
        });
      });
      hasChanges = true;
    }

    if (hasChanges) {
      store.setLayout(newLayout);
    }
  }, [store.tables?.length, store.layout?.length]);

  const releaseCurrentLock = async () => {
    if (activeObject && 'id' in activeObject) {
      await cloudService.releaseLock(activeObject.id, 'u1');
      setActiveLock(null);
    }
  };

  return {
    activeLock,
    setActiveLock,
    readOnlyMode,
    setReadOnlyMode,
    releaseCurrentLock
  };
};
