import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sliders, Check, ChevronDown, Database, HardHat, Code2, Layers } from 'lucide-react';
import { WorkspaceProfile, useWorkspaceTabsStore } from '../../stores/useWorkspaceTabsStore';
import { useUIStore } from '../../stores/useUIStore';

interface ProfileOption {
  id: WorkspaceProfile;
  shortKey: string;
  shortFallback: string;
  labelKey: string;
  labelFallback: string;
  descKey: string;
  descFallback: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const PROFILE_OPTIONS: ProfileOption[] = [
  {
    id: 'standard',
    shortKey: 'profiles.standard_short',
    shortFallback: 'Standard',
    labelKey: 'profiles.standard',
    labelFallback: 'Standard (Access-Ersatz)',
    descKey: 'profiles.standard_desc',
    descFallback: 'Tabellen, Abfragen, Formulare, Berichte & Import',
    icon: Database
  },
  {
    id: 'construction',
    shortKey: 'profiles.construction_short',
    shortFallback: 'Bau & Handwerk',
    labelKey: 'profiles.construction',
    labelFallback: 'Bau & Handwerk (GAEB/DATANORM)',
    descKey: 'profiles.construction_desc',
    descFallback: 'Fokus auf Kalkulation, Projekte, Import & RBAC',
    icon: HardHat
  },
  {
    id: 'fullstack',
    shortKey: 'profiles.fullstack_short',
    shortFallback: 'Full-Stack',
    labelKey: 'profiles.fullstack',
    labelFallback: 'Agentur & Full-Stack (CMS/Code-Gen)',
    descKey: 'profiles.fullstack_desc',
    descFallback: 'Inkl. Pages/SDUI, API-Routing & App-Generator',
    icon: Code2
  },
  {
    id: 'all',
    shortKey: 'profiles.all_short',
    shortFallback: 'Alle Tools',
    labelKey: 'profiles.all',
    labelFallback: 'Alle Tools',
    descKey: 'profiles.all_desc',
    descFallback: 'Alle Registerkarten und Werkzeuge sichtbar',
    icon: Layers
  }
];

export const WorkspaceProfileSwitcher: React.FC = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const workspaceProfile = useWorkspaceTabsStore((s) => s.workspaceProfile);
  const setWorkspaceProfile = useWorkspaceTabsStore((s) => s.setWorkspaceProfile);
  const addToast = useUIStore((s) => s.addToast);

  const current = PROFILE_OPTIONS.find((p) => p.id === workspaceProfile) || PROFILE_OPTIONS[3];
  const CurrentIcon = current.icon;

  const handleSelect = (opt: ProfileOption) => {
    setWorkspaceProfile(opt.id);
    setOpen(false);
    addToast(
      `${t('profiles.switched', 'Arbeitsprofil gewechselt')}: ${t(opt.labelKey, opt.labelFallback)}`,
      'info'
    );
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={t('profiles.switcher_tooltip', 'Arbeitsprofil wechseln (Ribbon-Fokus anpassen)')}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-700/70 hover:bg-slate-700 text-slate-200 border border-slate-600/80 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
      >
        <Sliders size={13} className="text-sky-400 shrink-0" />
        <span className="hidden lg:inline text-slate-400">{t('profiles.label', 'Profil')}:</span>
        <CurrentIcon size={13} className="text-slate-200 shrink-0" />
        <span>{t(current.shortKey, current.shortFallback)}</span>
        <ChevronDown size={12} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1.5 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl py-1.5 z-50 text-slate-800 dark:text-slate-100">
            <div className="px-3 py-1.5 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                {t('profiles.menu_title', 'Arbeitsprofil wählen')}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('profiles.menu_subtitle', 'Blendet nicht benötigte Ribbon-Tabs aus')}
              </div>
            </div>

            <div className="py-1">
              {PROFILE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = opt.id === workspaceProfile;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left px-3 py-2 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-100'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon
                      size={15}
                      className={`mt-0.5 shrink-0 ${
                        isSelected
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold flex items-center justify-between gap-2">
                        <span className="truncate">{t(opt.labelKey, opt.labelFallback)}</span>
                        {isSelected && <Check size={14} className="text-indigo-600 dark:text-indigo-400 shrink-0" />}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {t(opt.descKey, opt.descFallback)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
