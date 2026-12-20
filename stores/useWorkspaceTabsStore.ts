import { create } from 'zustand';
import { ViewType } from '../types/index';

export type WorkspaceProfile = 'all' | 'standard' | 'construction' | 'fullstack';

export type WorkspaceTabKind =
  | 'table'
  | 'query'
  | 'form'
  | 'report'
  | 'chart'
  | 'workflow'
  | 'page'
  | 'relationships'
  | 'generator'
  | 'project'
  | 'system';

export interface WorkspaceTab {
  key: string;
  view: ViewType;
  title: string;
  kind: WorkspaceTabKind;
  objectId?: string;
  isDirty?: boolean;
}

const PROFILE_STORAGE_KEY = 'dbstudio-workspace-profile';

const loadInitialProfile = (): WorkspaceProfile => {
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (saved === 'all' || saved === 'standard' || saved === 'construction' || saved === 'fullstack') {
      return saved;
    }
  } catch {
    // Ignore storage read errors in restricted iframe environments
  }
  return 'all';
};

export const getObjectIdFromView = (view: ViewType): string | undefined => {
  if ('tableId' in view && view.tableId) return view.tableId;
  if ('queryId' in view && view.queryId) return view.queryId;
  if ('formId' in view && view.formId) return view.formId;
  if ('reportId' in view && view.reportId) return view.reportId;
  if ('chartId' in view && view.chartId) return view.chartId;
  if ('workflowId' in view && view.workflowId) return view.workflowId;
  if ('pageId' in view && view.pageId) return view.pageId;
  if ('panel' in view && view.panel) return view.panel;
  return undefined;
};

export const getViewTabKey = (view: ViewType): string | null => {
  if (view.type === 'welcome') return null;
  const objId = getObjectIdFromView(view);
  return objId ? `${view.type}:${objId}` : view.type;
};

export const getTabKindFromView = (view: ViewType): WorkspaceTabKind => {
  switch (view.type) {
    case 'table_data':
    case 'table_edit':
    case 'table_create':
      return 'table';
    case 'query_designer':
    case 'query_results':
      return 'query';
    case 'form_designer':
    case 'form_view':
      return 'form';
    case 'report_designer':
    case 'report_view':
      return 'report';
    case 'chart_view':
      return 'chart';
    case 'workflow_designer':
    case 'scheduler':
    case 'logic_designer':
      return 'workflow';
    case 'page_designer':
    case 'page_view':
    case 'navigation_designer':
    case 'custom_component_designer':
    case 'custom_components_manager':
      return 'page';
    case 'relationships':
      return 'relationships';
    case 'backend_generator':
    case 'api_routing_designer':
    case 'lifecycle_designer':
    case 'multi_tenancy_wizard':
      return 'generator';
    case 'project_management':
    case 'tickets_board':
    case 'roadmap_view':
      return 'project';
    default:
      return 'system';
  }
};

export const isRibbonTabVisibleInProfile = (
  tabId: string,
  profile: WorkspaceProfile
): boolean => {
  if (profile === 'all' || profile === 'fullstack') return true;
  if (profile === 'standard') {
    return ['file', 'home', 'create', 'external', 'projekte'].includes(tabId);
  }
  if (profile === 'construction') {
    return ['file', 'home', 'create', 'external', 'projekte', 'security'].includes(tabId);
  }
  return true;
};

interface WorkspaceTabsState {
  openTabs: WorkspaceTab[];
  activeTabKey: string | null;
  splitTabKey: string | null;
  isSplitView: boolean;
  workspaceProfile: WorkspaceProfile;

  syncViewToTab: (view: ViewType, title: string, isDirty?: boolean) => void;
  updateActiveTabMeta: (title: string, isDirty: boolean) => void;
  closeTab: (key: string) => ViewType | null;
  closeOtherTabs: (key: string) => void;
  closeAllTabs: () => void;
  reorderTabs: (fromIndex: number, toIndex: number) => void;
  toggleSplitView: () => void;
  setSplitTabKey: (key: string | null) => void;
  openInSplitView: (key: string) => void;
  setWorkspaceProfile: (profile: WorkspaceProfile) => void;
  resetTabsForProject: () => void;
}

export const useWorkspaceTabsStore = create<WorkspaceTabsState>((set, get) => ({
  openTabs: [],
  activeTabKey: null,
  splitTabKey: null,
  isSplitView: false,
  workspaceProfile: loadInitialProfile(),

  syncViewToTab: (view, title, isDirty = false) => {
    const key = getViewTabKey(view);
    if (!key) {
      set({ activeTabKey: null });
      return;
    }

    const kind = getTabKindFromView(view);
    const objectId = getObjectIdFromView(view);
    const safeTitle = title || view.type;

    set((state) => {
      const existingIndex = state.openTabs.findIndex((t) => t.key === key);
      let nextTabs: WorkspaceTab[];

      if (existingIndex >= 0) {
        nextTabs = state.openTabs.map((t, idx) =>
          idx === existingIndex
            ? { ...t, view, title: safeTitle, isDirty }
            : t
        );
      } else {
        nextTabs = [
          ...state.openTabs,
          { key, view, title: safeTitle, kind, objectId, isDirty }
        ];
      }

      // If split view is active and split pane happens to equal new active tab, pick another if available
      let nextSplitKey = state.splitTabKey;
      if (state.isSplitView && nextSplitKey === key) {
        const alternative = nextTabs.find((t) => t.key !== key);
        nextSplitKey = alternative ? alternative.key : null;
      }

      return {
        openTabs: nextTabs,
        activeTabKey: key,
        splitTabKey: nextSplitKey
      };
    });
  },

  updateActiveTabMeta: (title, isDirty) => {
    const { activeTabKey } = get();
    if (!activeTabKey) return;

    set((state) => ({
      openTabs: state.openTabs.map((tab) =>
        tab.key === activeTabKey
          ? { ...tab, title: title || tab.title, isDirty }
          : tab
      )
    }));
  },

  closeTab: (key) => {
    const state = get();
    const index = state.openTabs.findIndex((t) => t.key === key);
    if (index === -1) return null;

    const nextTabs = state.openTabs.filter((t) => t.key !== key);
    const wasActive = state.activeTabKey === key;

    let nextActiveKey = state.activeTabKey;
    let nextViewToNavigate: ViewType | null = null;

    if (wasActive) {
      if (nextTabs.length === 0) {
        nextActiveKey = null;
        nextViewToNavigate = { type: 'welcome' };
      } else {
        const fallbackIndex = Math.min(index, nextTabs.length - 1);
        const fallbackTab = nextTabs[fallbackIndex];
        nextActiveKey = fallbackTab.key;
        nextViewToNavigate = fallbackTab.view;
      }
    }

    let nextSplitKey = state.splitTabKey;
    let nextIsSplitView = state.isSplitView;
    if (nextSplitKey === key) {
      const otherTab = nextTabs.find((t) => t.key !== nextActiveKey);
      nextSplitKey = otherTab ? otherTab.key : null;
      if (!nextSplitKey) {
        nextIsSplitView = false;
      }
    }
    if (nextTabs.length < 2) {
      nextIsSplitView = false;
      nextSplitKey = null;
    }

    set({
      openTabs: nextTabs,
      activeTabKey: nextActiveKey,
      splitTabKey: nextSplitKey,
      isSplitView: nextIsSplitView
    });

    return nextViewToNavigate;
  },

  closeOtherTabs: (key) => {
    set((state) => {
      const kept = state.openTabs.filter((t) => t.key === key);
      return {
        openTabs: kept,
        activeTabKey: kept.length > 0 ? kept[0].key : null,
        splitTabKey: null,
        isSplitView: false
      };
    });
  },

  closeAllTabs: () => {
    set({
      openTabs: [],
      activeTabKey: null,
      splitTabKey: null,
      isSplitView: false
    });
  },

  reorderTabs: (fromIndex, toIndex) => {
    set((state) => {
      if (
        fromIndex === toIndex ||
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= state.openTabs.length ||
        toIndex >= state.openTabs.length
      ) {
        return state;
      }
      const nextTabs = [...state.openTabs];
      const [moved] = nextTabs.splice(fromIndex, 1);
      nextTabs.splice(toIndex, 0, moved);
      return { openTabs: nextTabs };
    });
  },

  toggleSplitView: () => {
    set((state) => {
      if (state.isSplitView) {
        return { isSplitView: false };
      }
      const otherTab = state.openTabs.find((t) => t.key !== state.activeTabKey);
      return {
        isSplitView: true,
        splitTabKey: state.splitTabKey && state.splitTabKey !== state.activeTabKey
          ? state.splitTabKey
          : otherTab?.key || null
      };
    });
  },

  setSplitTabKey: (key) => {
    set({
      splitTabKey: key,
      isSplitView: key !== null
    });
  },

  openInSplitView: (key) => {
    set((state) => {
      if (key === state.activeTabKey) return state;
      return {
        isSplitView: true,
        splitTabKey: key
      };
    });
  },

  setWorkspaceProfile: (profile) => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, profile);
    } catch {
      // Ignore storage write errors
    }
    set({ workspaceProfile: profile });
  },

  resetTabsForProject: () => {
    set({
      openTabs: [],
      activeTabKey: null,
      splitTabKey: null,
      isSplitView: false
    });
  }
}));
