import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../stores/useAuthStore';
import { LogIn, User, Lock, Loader2, AlertCircle, UserPlus, ShieldCheck } from 'lucide-react';

export const LoginPrompt: React.FC = () => {
  const {
    login,
    register,
    setupAdmin,
    checkAuthStatus,
    needsAdminSetup,
    lastAuthError
  } = useAuthStore();

  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  const handleAdminSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Das Passwort muss mindestens 8 Zeichen lang sein.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Die beiden Passwörter stimmen nicht überein.');
      return;
    }

    setIsLoading(true);
    try {
      const success = await setupAdmin(email, password, name || 'Administrator');
      if (!success) {
        setError(useAuthStore.getState().lastAuthError || 'Administrator-Einrichtung fehlgeschlagen.');
      }
    } catch {
      setError('Ein Fehler ist aufgetreten.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isRegistering) {
        if (password.length < 8) {
          setError('Das Passwort muss mindestens 8 Zeichen lang sein.');
          setIsLoading(false);
          return;
        }
        const success = await register(email, password, name);
        if (!success) {
          setError(useAuthStore.getState().lastAuthError || 'Registrierung fehlgeschlagen.');
        }
      } else {
        const success = await login(email, password);
        if (!success) {
          setError(useAuthStore.getState().lastAuthError || 'Ungültige Zugangsdaten. Bitte prüfen Sie E-Mail und Passwort.');
        }
      }
    } catch {
      setError('Ein Fehler ist aufgetreten.');
    } finally {
      setIsLoading(false);
    }
  };

  const visibleError = error || lastAuthError;

  if (needsAdminSetup) {
    return (
      <div className="p-6 bg-white dark:bg-slate-900 h-full flex flex-col justify-center">
        <div className="mb-6 text-center">
          <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-200 dark:border-emerald-800">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">
            Erst-Einrichtung: Administrator
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Legen Sie jetzt einmalig das erste Administrator-Konto für diese Instanz fest.
          </p>
        </div>

        <form onSubmit={handleAdminSetup} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Anzeigename</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all"
                placeholder="Administrator"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Admin-E-Mail</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="email"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all"
                placeholder="admin@firma.de"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Passwort (min. 8 Zeichen)</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="password"
                minLength={8}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all"
                placeholder="Mindestens 8 Zeichen"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Passwort bestätigen</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="password"
                minLength={8}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-all"
                placeholder="Passwort wiederholen"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {visibleError && (
            <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs rounded-lg border border-red-200 dark:border-red-900">
              <AlertCircle size={14} className="shrink-0" />
              <span>{visibleError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
            <span>Administrator-Konto festlegen</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white dark:bg-slate-900 h-full flex flex-col justify-center">
      <div className="mb-8 text-center">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-200 dark:border-blue-800">
          {isRegistering ? <UserPlus size={32} /> : <LogIn size={32} />}
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">
          {isRegistering ? 'Registrieren' : 'Anmelden'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {isRegistering ? 'Erstellen Sie ein neues Benutzerkonto (Standardrolle)' : 'Geben Sie Ihre Zugangsdaten ein'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegistering && (
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="Max Mustermann"
                value={name}
                onChange={e => setName(e.target.value)}
                required={isRegistering}
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">E-Mail</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="email"
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="name@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">
            {isRegistering ? 'Passwort (min. 8 Zeichen)' : 'Passwort'}
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="password"
              minLength={isRegistering ? 8 : undefined}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {visibleError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs rounded-lg border border-red-200 dark:border-red-900">
            <AlertCircle size={14} className="shrink-0" />
            <span>{visibleError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
        >
          {isLoading ? <Loader2 size={18} className="animate-spin" /> : (isRegistering ? <UserPlus size={18} /> : <LogIn size={18} />)}
          <span>{isRegistering ? 'Konto erstellen' : 'Anmelden'}</span>
        </button>
      </form>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setIsRegistering(!isRegistering);
          }}
          className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
        >
          {isRegistering ? 'Bereits ein Konto? Hier anmelden' : 'Noch kein Konto? Hier registrieren'}
        </button>
      </div>

      {!isRegistering && (
        <div className="mt-6 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700">
          <p className="text-[11px] text-slate-600 dark:text-slate-300 text-center leading-relaxed">
            Sitzungen werden serverseitig signiert und Passwörter ausschließlich gehasht gespeichert.
          </p>
        </div>
      )}
    </div>
  );
};
