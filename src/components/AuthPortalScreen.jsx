import React, { useState } from 'react';
import {
  GraduationCap,
  ShieldCheck,
  LogIn,
  UserPlus,
  CheckCircle2,
  Clock,
  AlertCircle,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthPortalScreen() {
  const {
    db,
    authTab,
    setAuthTab,
    loginPortal,
    submitRegistrationRequest,
    setSurfaceMode,
    defaultBranchName,
  } = useApp();

  const [loginForm, setLoginForm] = useState({
    identifier: '',
    password: '',
  });
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const requestableRoles = (db?.userGroups || []).filter(
    (g) => g.name !== 'Super Admin' && g.active !== false
  );

  const [regForm, setRegForm] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    password: '',
    requestedRole: requestableRoles.find((r) => r.name === 'Teacher')?.name || requestableRoles[0]?.name || 'Teacher',
    preferredBranch: defaultBranchName,
    referenceNote: '',
  });
  const [regError, setRegError] = useState('');
  const [submittedRequest, setSubmittedRequest] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSubmitting(true);
    try {
      await loginPortal(loginForm.identifier, loginForm.password);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterRequest = async (e) => {
    e.preventDefault();
    setRegError('');
    setSubmitting(true);
    try {
      const created = await submitRegistrationRequest(regForm);
      setSubmittedRequest(created);
      setRegForm({
        fullName: '',
        username: '',
        email: '',
        phone: '',
        password: '',
        requestedRole: requestableRoles[0]?.name || 'Teacher',
        preferredBranch: defaultBranchName,
        referenceNote: '',
      });
    } catch (err) {
      setRegError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFillAccount = (userObj) => {
    setAuthTab('login');
    setLoginError('');
    setLoginForm({
      identifier: userObj.username,
      password: userObj.password || 'password123',
    });
  };

  const pendingCount = (db?.registrationRequests || []).filter(
    (r) => r.status === 'Pending Approval'
  ).length;

  return (
    <div className="flex-1 bg-slate-100 py-10 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-5xl w-full grid lg:grid-cols-12 bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        {/* Left Governance Info Panel */}
        <div className="lg:col-span-5 bg-slate-900 text-white p-7 sm:p-9 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <button
              type="button"
              onClick={() => setSurfaceMode('website')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Public School Website
            </button>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-ems-primary text-white flex items-center justify-center shadow">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-extrabold text-lg leading-tight">
                  {db?.schoolInfo?.name || 'Education Management System'}
                </h1>
                <p className="text-xs text-amber-400 font-semibold">
                  Controlled Role &amp; Registration Governance
                </p>
              </div>
            </div>

            {/* 3-Step Security Workflow */}
            <div className="space-y-3 pt-1">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-xs font-extrabold text-amber-300">
                  1. Roles Created by Super Admin
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                  Only <strong>Super Admin</strong> creates institutional roles ({db?.userGroups?.length || 9} active) and configures module permissions.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-xs font-extrabold text-sky-300">
                  2. Registration Submitted on Request
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                  Teachers, Students, Staff, Guardians &amp; Accountants submit an account registration request here.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-xs font-extrabold text-emerald-300">
                  3. Admin Approves → User Added
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                  <strong>Admin</strong> (or Super Admin) reviews pending requests ({pendingCount} waiting) and approves them to add the user to active accounts.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Credential Fillers for Verification */}
          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-bold text-slate-200 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Approved Accounts (Click to Fill)
              </span>
              <span>Pass: password123</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-40 overflow-y-auto pr-1">
              {(db?.users || []).slice(0, 8).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => quickFillAccount(u)}
                  className="text-left px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-ems-primary border border-slate-700 transition cursor-pointer"
                >
                  <div className="text-[11px] font-bold text-white truncate">{u.group}</div>
                  <div className="text-[10px] text-slate-300 font-mono truncate">@{u.username}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Auth & Registration Request Forms */}
        <div className="lg:col-span-7 p-7 sm:p-10">
          {/* Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200 mb-7">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setLoginError('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                authTab === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LogIn className="w-4 h-4 text-ems-primary" />
              Sign In (Approved Users)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setRegError('');
                setSubmittedRequest(null);
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                authTab === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <UserPlus className="w-4 h-4 text-emerald-600" />
              Request Registration
            </button>
          </div>

          {authTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Sign In to EMS Portal</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your approved username or email. New users must submit a registration request and receive Admin approval first.
                </p>
              </div>

              {loginError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{loginError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Username or Official Email *
                </label>
                <input
                  required
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                  placeholder="e.g., superadmin, admin, or teacher.farhana"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password *
                </label>
                <input
                  required
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="Enter your password"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white font-extrabold text-sm shadow-sm transition cursor-pointer"
              >
                {submitting ? 'Signing In...' : 'Sign In to Authorized Role Workspace'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className="text-xs font-bold text-ems-primary hover:underline cursor-pointer"
                >
                  Don&apos;t have an account yet? Submit a Registration Request for Admin Approval →
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Account Registration Request
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Select a role created by Super Admin and submit your details. Once an <strong>Admin</strong> approves your request, your account is automatically added to active users.
                </p>
              </div>

              {submittedRequest && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    Registration Request Submitted ({submittedRequest.id})
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Request for <strong>{submittedRequest.fullName}</strong> (@{submittedRequest.username}) as{' '}
                    <strong>{submittedRequest.requestedRole}</strong> is now{' '}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                      <Clock className="w-3 h-3" /> Pending Admin Approval
                    </span>
                    . Sign in as <strong>Admin</strong> or <strong>Super Admin</strong> to approve &amp; add this user!
                  </p>
                </div>
              )}

              {regError && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>{regError}</span>
                </div>
              )}

              <form onSubmit={handleRegisterRequest} className="grid sm:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    placeholder="e.g., Mr. Tanvir Ahmed"
                    value={regForm.fullName}
                    onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Desired Username *</label>
                  <input
                    required
                    placeholder="e.g., teacher.tanvir"
                    value={regForm.username}
                    onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email Address *</label>
                  <input
                    required
                    type="email"
                    placeholder="tanvir@greenfieldacademy.edu"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Mobile / SMS Phone *</label>
                  <input
                    required
                    placeholder="+1 (703) 555-0499"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Set Password *</label>
                  <input
                    required
                    type="password"
                    placeholder="Create login password"
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block font-bold text-emerald-800 mb-1">
                    Requested Role (Super Admin Roles) *
                  </label>
                  <select
                    value={regForm.requestedRole}
                    onChange={(e) => setRegForm({ ...regForm, requestedRole: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/40 text-sm font-bold text-slate-900"
                  >
                    {requestableRoles.map((role) => (
                      <option key={role.id} value={role.name}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    Preferred School Branch / Campus
                  </label>
                  <select
                    value={regForm.preferredBranch}
                    onChange={(e) => setRegForm({ ...regForm, preferredBranch: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm"
                  >
                    {(db?.branches || []).map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">
                    ID / Verification Note for Admin *
                  </label>
                  <input
                    required
                    placeholder="e.g., Mathematics Faculty ID EMP-2026-012 or Student Roll #904"
                    value={regForm.referenceNote}
                    onChange={(e) => setRegForm({ ...regForm, referenceNote: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div className="sm:col-span-2 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {submitting ? 'Submitting Request...' : 'Submit Registration Request to Admin'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
