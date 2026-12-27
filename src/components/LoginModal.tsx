import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BFLVLogo } from './BFLVLogo';
import { Mail, Lock, ArrowLeft, Users, Store, Bike, Shield } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { navigateTo, loginAsRole, allUsers, setCurrentUser, showToast } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const user = allUsers.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (user) {
      setCurrentUser(user);
      showToast(`Bienvenue, ${user.name} !`);
      if (user.role === 'entreprise') navigateTo('enterprise_space');
      else if (user.role === 'livreur') navigateTo('driver_space');
      else if (user.role === 'admin') navigateTo('admin_space');
      else navigateTo('home');
    } else {
      setError('Identifiants non reconnus. Essayez l’un des comptes démo ci-dessous.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 flex flex-col justify-center items-center">
      {/* Top Header */}
      <div className="max-w-md w-full mb-6 flex items-center justify-between">
        <button
          onClick={() => navigateTo('welcome')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>
        <BFLVLogo size="sm" />
      </div>

      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/90 shadow-xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Se connecter
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Accédez à votre espace BFLV Livraison
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Adresse e-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="email"
                placeholder="votre.email@exemple.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Mot de passe
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold py-3 px-4 rounded-xl shadow-md shadow-orange-500/20 transition-all active:scale-98 text-sm"
          >
            Se connecter
          </button>
        </form>

        {/* Demo Fast Logins */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider text-center mb-3">
            Comptes Démo Instantanés
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => loginAsRole('client')}
              className="p-2 rounded-xl bg-slate-50 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 text-left text-xs font-medium flex items-center gap-2"
            >
              <Users className="w-4 h-4 text-blue-500 flex-shrink-0" />
              <div className="truncate">
                <p className="font-bold text-slate-800">Client</p>
                <p className="text-[10px] text-slate-400">Amadou Diallo</p>
              </div>
            </button>

            <button
              onClick={() => loginAsRole('entreprise')}
              className="p-2 rounded-xl bg-slate-50 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 text-left text-xs font-medium flex items-center gap-2"
            >
              <Store className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <div className="truncate">
                <p className="font-bold text-slate-800">Entreprise / Commerce</p>
                <p className="text-[10px] text-slate-400">N'importe quel commerce (BTP, Tech, Pro...)</p>
              </div>
            </button>

            <button
              onClick={() => loginAsRole('livreur')}
              className="p-2 rounded-xl bg-slate-50 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 text-left text-xs font-medium flex items-center gap-2"
            >
              <Bike className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <div className="truncate">
                <p className="font-bold text-slate-800">Livreur Pro</p>
                <p className="text-[10px] text-slate-400">Moussa Sow</p>
              </div>
            </button>

            <button
              onClick={() => loginAsRole('admin')}
              className="p-2 rounded-xl bg-slate-50 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 text-left text-xs font-medium flex items-center gap-2"
            >
              <Shield className="w-4 h-4 text-purple-600 flex-shrink-0" />
              <div className="truncate">
                <p className="font-bold text-slate-800">Superviseur</p>
                <p className="text-[10px] text-slate-400">Admin BFLV</p>
              </div>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center text-xs text-slate-500">
          Pas encore de compte ?{' '}
          <button
            onClick={() => navigateTo('register')}
            className="text-orange-600 font-bold hover:underline"
          >
            Créer un compte
          </button>
        </div>
      </div>
    </div>
  );
};
