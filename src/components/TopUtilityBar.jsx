import React, { useState } from 'react';
import {
  Globe,
  Palette,
  LayoutDashboard,
  ExternalLink,
  Plus,
  MessageSquare,
  GitBranch,
  LogIn,
  LogOut,
  UserPlus,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from './Modal';

export default function TopUtilityBar() {
  const {
    db,
    surfaceMode,
    setSurfaceMode,
    authUser,
    setAuthTab,
    logoutPortal,
    activeBranch,
    setActiveBranch,
    themeId,
    setThemeId,
    themes,
    langCode,
    setLangCode,
    allLanguages,
    addCustomLanguage,
    t,
    notify,
  } = useApp();

  const [showCustomLangModal, setShowCustomLangModal] = useState(false);
  const [newLang, setNewLang] = useState({
    code: '',
    name: '',
    native: '',
    rtl: false,
    welcome: '',
  });

  const handleCreateCustomLang = (e) => {
    e.preventDefault();
    if (!newLang.code.trim() || !newLang.name.trim()) return;
    addCustomLanguage({
      code: newLang.code.trim().toLowerCase(),
      name: newLang.name.trim(),
      native: newLang.native.trim() || newLang.name.trim(),
      rtl: newLang.rtl,
      dict: {
        welcome: newLang.welcome.trim() || 'Education is the Backbone of a Nation',
      },
    });
    setNewLang({ code: '', name: '', native: '', rtl: false, welcome: '' });
    setShowCustomLangModal(false);
  };

  return (
    <>
      <div className="bg-slate-950 text-slate-200 border-b border-slate-800 text-xs no-print sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          {/* Left: Mode Switcher (Frontend Dynamic Website <-> Backend EMS Portal) */}
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-900 p-0.5 border border-slate-800">
              <button
                type="button"
                onClick={() => setSurfaceMode('website')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition cursor-pointer ${
                  surfaceMode === 'website'
                    ? 'bg-ems-primary text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t('website', 'Frontend Website')}
              </button>
              <button
                type="button"
                onClick={() => setSurfaceMode('portal')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition cursor-pointer ${
                  surfaceMode === 'portal'
                    ? 'bg-ems-primary text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {t('portal', 'ERP Software Portal')}
              </button>
            </div>

            {authUser && db?.schoolInfo && (
              <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-amber-400 font-medium">
                <MessageSquare className="w-3 h-3" />
                SMS Credits: {db.schoolInfo.smsCredits} (${db.schoolInfo.smsRatePerMsg}/SMS)
              </span>
            )}
          </div>

          {/* Right Controls: Branch Scope (when signed in), Theme, Language, and Authenticated Account Badge */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Multi-Branch / Campus Switcher */}
            {authUser && db?.branches && (
              <div className="flex items-center gap-1.5 bg-emerald-950/70 border border-emerald-700/60 rounded-lg px-2.5 py-1">
                <GitBranch className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-emerald-300 hidden md:inline font-semibold">Branch:</span>
                <select
                  aria-label="Select School Branch"
                  value={activeBranch}
                  onChange={(e) => {
                    setActiveBranch(e.target.value);
                    notify(
                      e.target.value === 'All'
                        ? 'Viewing All Branches (Consolidated)'
                        : `Switched active branch to ${e.target.value}`
                    );
                  }}
                  className="bg-transparent text-white font-semibold focus:outline-hidden cursor-pointer max-w-[180px]"
                >
                  <option value="All" className="bg-slate-900 text-white">
                    All Branches ({db.branches.length} Campuses)
                  </option>
                  {db.branches.map((b) => (
                    <option key={b.id} value={b.name} className="bg-slate-900 text-white">
                      {b.code} — {b.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 12 Default Themes */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1">
              <Palette className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <select
                aria-label="Select Theme"
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                className="bg-slate-900 text-white font-medium focus:outline-hidden cursor-pointer"
              >
                {themes.map((th) => (
                  <option key={th.id} value={th.id}>
                    {th.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 35+ Languages + Unlimited Option */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <select
                aria-label="Select Language"
                value={langCode}
                onChange={(e) => setLangCode(e.target.value)}
                className="bg-slate-900 text-white font-medium focus:outline-hidden cursor-pointer max-w-[135px]"
              >
                {allLanguages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.native})
                  </option>
                ))}
              </select>
              <button
                type="button"
                title="Add Custom Language (Unlimited Options)"
                onClick={() => setShowCustomLangModal(true)}
                className="ml-1 p-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>

            {/* Authenticated User Session Status (No Top Role Switcher!) */}
            {authUser ? (
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-bold text-white truncate max-w-[130px]">
                  {authUser.fullName}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-ems-primary text-[10px] font-extrabold text-white">
                  {authUser.group}
                </span>
                <button
                  type="button"
                  onClick={logoutPortal}
                  title="Sign Out"
                  className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-800 text-rose-200 font-semibold cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setSurfaceMode('portal');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-semibold cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('register');
                    setSurfaceMode('portal');
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-ems-primary hover:bg-ems-primary-hover text-white font-semibold cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Register Request</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={showCustomLangModal}
        onClose={() => setShowCustomLangModal(false)}
        title="Add Unlimited Custom Language"
        subtitle={`${allLanguages.length} languages active — add any regional or institutional dialect`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateCustomLang} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Language Code (ISO)</label>
            <input
              required
              placeholder="e.g., as, uz, am"
              value={newLang.code}
              onChange={(e) => setNewLang({ ...newLang, code: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Language Name (English)</label>
            <input
              required
              placeholder="e.g., Assamese"
              value={newLang.name}
              onChange={(e) => setNewLang({ ...newLang, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Native Display Script</label>
            <input
              placeholder="e.g., অসমীয়া"
              value={newLang.native}
              onChange={(e) => setNewLang({ ...newLang, native: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Hero Motto Translation</label>
            <input
              placeholder="Education is the Backbone of a Nation"
              value={newLang.welcome}
              onChange={(e) => setNewLang({ ...newLang, welcome: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={newLang.rtl}
              onChange={(e) => setNewLang({ ...newLang, rtl: e.target.checked })}
            />
            Right-to-Left (RTL) Script Direction
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCustomLangModal(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-ems-primary text-white text-sm font-semibold hover:bg-ems-primary-hover cursor-pointer"
            >
              Add &amp; Activate Language
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
