import React, { useEffect, useState } from 'react';
import { User, Lock, Mail, LogIn, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../../../stores/useAuthStore';

interface TeamCloudAuthProps {
  isAdConfigured: boolean;
  onCheckAdSession: () => void;
  isRegistering: boolean;
  setIsRegistering: (val: boolean) => void;
  loginEmail: string;
  setLoginEmail: (val: string) => void;
  loginPassword: string;
  setLoginPassword: (val: string) => void;
  loginName: string;
  setLoginName: (val: string) => void;
  loginError: string;
  loginSubmitting: boolean;
  onLoginSubmit: () => void;
}

export const TeamCloudAuth: React.FC<TeamCloudAuthProps> = ({
  isAdConfigured,
  onCheckAdSession,
  isRegistering,
  setIsRegistering,
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  loginName,
  setLoginName,
  loginError,
  loginSubmitting,
  onLoginSubmit
}) => {
  const needsAdminSetup = useAuthStore((s) => s.needsAdminSetup);
  const setupAdmin = useAuthStore((s) => s.setupAdmin);
  const checkAuthStatus = useAuthStore((s) => s.checkAuthStatus);

  const [setupConfirm, setSetupConfirm] = useState('');
  const [setupError, setSetupError] = useState('');
  const [setupBusy, setSetupBusy] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const handleAdminClaim = async () => {
    setSetupError('');
    if (!loginEmail.trim() || !loginEmail.includes('@')) {
      setSetupError('Bitte eine gültige Administrator-E-Mail eingeben.');
      return;
    }
    if (loginPassword.length < 8) {
      setSetupError('Das Passwort muss mindestens 8 Zeichen lang sein.');
      return;
    }
    if (loginPassword !== setupConfirm) {
      setSetupError('Die Passwörter stimmen nicht überein.');
      return;
    }
    setSetupBusy(true);
    try {
      const ok = await setupAdmin(loginEmail, loginPassword, loginName || 'Administrator');
      if (!ok) {
        setSetupError(useAuthStore.getState().lastAuthError || 'Einrichtung fehlgeschlagen.');
      }
    } finally {
      setSetupBusy(false);
    }
  };

  if (needsAdminSetup) {
    return (
      <div className="bg-emerald-50/70 p-5 rounded-xl border border-emerald-200 space-y-4 animate-in fade-in">
        <div className="flex items-center justify-between border-b border-emerald-200 pb-3">
          <div className="flex items-center gap-2 text-emerald-900">
            <ShieldCheck className="text-emerald-600" size={18} />
            <h3 className="font-bold text-sm">Erst-Einrichtung: Admin-Konto festlegen</h3>
          </div>
        </div>
        <p className="text-[11px] text-emerald-800 leading-relaxed">
          Für diese Instanz wurde noch kein Administrator festgelegt. Erstellen Sie einmalig Ihr Admin-Konto.
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Anzeigename</label>
            <div className="relative">
              <User size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-600 outline-none font-medium text-slate-800 bg-white"
                placeholder="Administrator"
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Admin-E-Mail</label>
            <div className="relative">
              <Mail size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="email"
                className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-600 outline-none font-medium text-slate-800 bg-white"
                placeholder="admin@firma.de"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Passwort (min. 8 Zeichen)</label>
            <div className="relative">
              <Lock size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="password"
                className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-600 outline-none font-medium text-slate-800 bg-white"
                placeholder="Mindestens 8 Zeichen"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Passwort bestätigen</label>
            <div className="relative">
              <Lock size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="password"
                className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-emerald-600 outline-none font-medium text-slate-800 bg-white"
                placeholder="Passwort wiederholen"
                value={setupConfirm}
                onChange={e => setSetupConfirm(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAdminClaim()}
              />
            </div>
          </div>

          {setupError && (
            <p className="text-[11px] text-red-600 font-semibold bg-red-50 p-2 rounded border border-red-200">{setupError}</p>
          )}

          <button
            onClick={handleAdminClaim}
            disabled={setupBusy}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {setupBusy ? 'Wird eingerichtet...' : 'Administrator-Konto festlegen'}
            {!setupBusy && <ShieldCheck size={14} />}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4 animate-in fade-in">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 text-slate-800">
          <LogIn className="text-blue-600" size={18} />
          <h3 className="font-bold text-sm">
            {isRegistering ? 'Neues Konto erstellen' : 'Anmelden'}
          </h3>
        </div>
      </div>

      <div className="space-y-3">
        {isRegistering && (
          <div>
            <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Name</label>
            <div className="relative">
              <User size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none font-medium text-slate-800 bg-white"
                placeholder="Ihr Name"
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">E-Mail / Benutzername</label>
          <div className="relative">
            <Mail size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none font-medium text-slate-800 bg-white"
              placeholder="benutzer@firma.de"
              value={loginEmail}
              onChange={e => setLoginEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
            {isRegistering ? 'Passwort (min. 8 Zeichen)' : 'Passwort'}
          </label>
          <div className="relative">
            <Lock size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="password"
              className="w-full border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 outline-none font-medium text-slate-800 bg-white"
              placeholder="••••••••"
              value={loginPassword}
              onChange={e => setLoginPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && onLoginSubmit()}
            />
          </div>
        </div>

        {loginError && (
          <p className="text-[11px] text-red-500 font-semibold bg-red-50 p-2 rounded border border-red-200">{loginError}</p>
        )}

        <button
          onClick={onLoginSubmit}
          disabled={loginSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded text-xs transition-colors shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {loginSubmitting ? 'Verarbeitung...' : (isRegistering ? 'Konto erstellen' : 'Anmelden')}
          {!loginSubmitting && <ArrowRight size={14} />}
        </button>

        <div className="pt-1 flex items-center justify-between text-[11px]">
          <button
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-blue-600 hover:underline font-medium cursor-pointer"
          >
            {isRegistering ? 'Bereits ein Konto? Anmelden' : 'Kein Konto? Registrieren'}
          </button>

          {isAdConfigured && (
            <button
              onClick={onCheckAdSession}
              className="text-slate-500 hover:text-slate-700 underline text-[10px]"
            >
              AD-Session prüfen
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
