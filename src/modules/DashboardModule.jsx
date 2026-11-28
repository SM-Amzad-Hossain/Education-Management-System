import React from 'react';
import {
  Users,
  UserCheck,
  DollarSign,
  Award,
  MessageSquare,
  BookOpen,
  FileText,
  Calendar,
  ArrowUpRight,
  Landmark,
  Shield,
  RotateCcw,
  GitBranch,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DashboardModule() {
  const {
    db,
    setDb,
    activeRole,
    activeUser,
    activeBranch,
    matchesBranch,
    setPortalModule,
    themes,
    themeId,
    setThemeId,
    apiPost,
    notify,
  } = useApp();

  if (!db) return null;

  const scopedStudents = db.students.filter((s) => matchesBranch(s.branchName));
  const scopedEmployees = db.employees.filter((e) => matchesBranch(e.branchName));
  const totalStudents = scopedStudents.length;
  const totalEmployees = scopedEmployees.length;
  const todayRecords = db.studentAttendance.filter((a) => a.date === '2026-11-28');
  const presentToday = todayRecords.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const attendanceRate = todayRecords.length
    ? Math.round((presentToday / todayRecords.length) * 100)
    : 100;

  const totalIncome = db.incomes
    .filter((i) => matchesBranch(i.branchName))
    .reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalExpense = db.expenses
    .filter((e) => matchesBranch(e.branchName))
    .reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalDeposits = db.bankTransactions
    .filter((b) => b.type === 'Deposit')
    .reduce((s, b) => s + Number(b.amount || 0), 0);
  const totalWithdrawals = db.bankTransactions
    .filter((b) => b.type === 'Withdraw')
    .reduce((s, b) => s + Number(b.amount || 0), 0);
  const bankBalance = totalDeposits - totalWithdrawals;

  const pendingAdmissions = db.onlineAdmissions.filter((a) => a.status === 'Pending Review').length;
  const pendingRegRequests = (db.registrationRequests || []).filter(
    (r) => r.status === 'Pending Approval'
  ).length;
  const unpaidFees = db.studentFees.filter((f) => f.status === 'Unpaid');

  // Linked Student / Guardian view spotlight (STU-2026-001 Ariyan Hossain)
  const wardStudent = db.students.find((s) => s.id === 'STU-2026-001') || db.students[0];
  const wardResults = db.examResults.filter(
    (r) => r.studentId === wardStudent?.id && r.examName === 'Mid-Term Examination 2026'
  );
  const wardTotalMarks = wardResults.reduce((s, r) => s + r.total, 0);

  const handleResetDemo = async () => {
    const res = await apiPost('/api/reset');
    setDb(res.db);
    notify('Demo database restored to fresh initial state!');
  };

  const auth = db.authorizations?.[activeRole] || {};

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ems-primary-soft text-ems-primary text-xs font-bold">
              <Shield className="w-3.5 h-3.5" /> Active Portal: {activeRole}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <GitBranch className="w-3.5 h-3.5" />{' '}
              {activeBranch === 'All'
                ? `All ${db.branches?.length || 3} Branches (Consolidated)`
                : activeBranch}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Welcome back, {activeUser?.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {db.schoolInfo.name} • Academic Year {db.schoolInfo.academicYear} • Financial Year {db.schoolInfo.financialYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {auth.branches && (
            <button
              type="button"
              onClick={() => setPortalModule('branches')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
            >
              <GitBranch className="w-3.5 h-3.5" /> Multi-Branch Campuses ({db.branches?.length || 3})
            </button>
          )}
          {activeRole === 'Super Admin' && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          )}
          {auth.reports && (
            <button
              type="button"
              onClick={() => setPortalModule('reports')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ems-primary text-white text-xs font-bold hover:bg-ems-primary-hover cursor-pointer"
            >
              Open 14 Reports Center <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Pending Account Registration Requests Alert for Admin / Super Admin */}
      {(activeRole === 'Super Admin' || activeRole === 'Admin') && pendingRegRequests > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm text-amber-950">
                {pendingRegRequests} Account Registration Request{pendingRegRequests > 1 ? 's' : ''} Awaiting Admin Approval
              </h2>
              <p className="text-xs text-amber-800">
                Review requested roles and click <strong>Approve &amp; Add</strong> to activate their ERP login accounts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPortalModule('administration')}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold shrink-0 cursor-pointer"
          >
            Review &amp; Approve Requests →
          </button>
        </div>
      )}

      {/* Student / Guardian Personalized Card when in Student or Guardian Role */}
      {(activeRole === 'Student' || activeRole === 'Guardian') && wardStudent && (
        <div className="bg-ems-sidebar text-white rounded-2xl p-6 shadow-lg grid md:grid-cols-4 gap-4 items-center">
          <div className="md:col-span-2 space-y-1">
            <span className="text-xs uppercase tracking-wider text-amber-400 font-bold">
              {activeRole === 'Guardian' ? 'Linked Ward Academic Summary' : 'My Student Profile'}
            </span>
            <h2 className="text-xl font-extrabold">
              {wardStudent.personal.fullName} ({wardStudent.id})
            </h2>
            <p className="text-xs text-slate-300">
              {wardStudent.personal.className} • {wardStudent.personal.section} • Roll #{wardStudent.rollNo} • Group: {wardStudent.personal.group}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/10">
            <div className="text-xs text-slate-300">Mid-Term Aggregate</div>
            <div className="text-xl font-extrabold text-amber-400">{wardTotalMarks} / 500 (GPA 5.00)</div>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setPortalModule('accounts')}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Pay Due Fees Online
            </button>
            <button
              type="button"
              onClick={() => setPortalModule('operations')}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs cursor-pointer"
            >
              Download ID &amp; Admit Card
            </button>
          </div>
        </div>
      )}

      {/* Key Institutional KPI Grid */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Enrolled Students</span>
            <div className="w-9 h-9 rounded-xl bg-ems-primary-soft text-ems-primary flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{totalStudents}</div>
          <div className="text-xs text-emerald-600 font-semibold mt-1">
            +{pendingAdmissions} Online Applications Pending
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Today’s Attendance</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{attendanceRate}%</div>
          <div className="text-xs text-slate-500 mt-1">
            {presentToday}/{todayRecords.length} Present • {totalEmployees} Teachers &amp; Staff
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Net Operating Surplus</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            ${(totalIncome - totalExpense).toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Income ${totalIncome.toLocaleString()} • Exp ${totalExpense.toLocaleString()}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Bank &amp; SMS Balance</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Landmark className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">
            ${bankBalance.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            SMS Credits: {db.schoolInfo.smsCredits} • Unpaid Fees: {unpaidFees.length}
          </div>
        </div>
      </div>

      {/* Middle Section: Module Quick Launchers + 12 Default Themes Switcher */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Authorized Modules Launcher */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            Authorized Modules for {activeRole}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Controlled dynamically via Administration → System User Authorization Setup
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { key: 'administration', title: 'Administration (11 Setups)', desc: 'Users, Roles, Classes, Routines, Halls & Seats', icon: Shield },
              { key: 'students', title: 'Student Admission', desc: '4-Part Student Profiles & Online Queue', icon: Users },
              { key: 'employees', title: 'Teacher / Employee / Staff', desc: '5-Part HR Profiles & Staff Payroll', icon: BookOpen },
              { key: 'attendance', title: 'Digital Attendance', desc: 'Holidays, Leaves, Student & Staff Attendance', icon: Calendar },
              { key: 'results', title: 'Exam & Result Rankings', desc: 'Marks Entry, Total & Subject-Wise Rank', icon: Award },
              { key: 'accounts', title: 'Accounts & Fee Payment', desc: 'Debit/Credit, Income/Expense, Bank & Fees', icon: DollarSign },
              { key: 'reports', title: '14 Necessary Reports', desc: 'Printable Attendance, Result & Ledger Reports', icon: FileText },
              { key: 'sms', title: 'Parents SMS Service', desc: '7 Automated & Bulk SMS Alerts to Guardians', icon: MessageSquare },
            ]
              .filter((m) => auth[m.key])
              .map((mod) => {
                const Icon = mod.icon;
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => setPortalModule(mod.key)}
                    className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 hover:border-ems-primary hover:bg-ems-primary-soft/40 text-left transition cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-lg bg-ems-primary-soft text-ems-primary flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{mod.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{mod.desc}</div>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        {/* 12 Default Themes Visual Selector */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-1">12 Built-in Default Themes</h2>
            <p className="text-xs text-slate-500 mb-4">
              Click any palette to restyle both the ERP Software and Frontend Website immediately.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {themes.map((th) => {
                const active = th.id === themeId;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setThemeId(th.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs font-semibold transition cursor-pointer ${
                      active
                        ? 'border-ems-primary bg-ems-primary-soft text-ems-primary ring-1 ring-ems-primary'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                      style={{ backgroundColor: th.primary }}
                    />
                    <span className="truncate">{th.name.replace(/^\d+\.\s*/, '')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <strong>Recent Guardian SMS Activity:</strong> {db.smsLogs[0]?.category} sent to{' '}
            {db.smsLogs[0]?.guardianName} ({db.smsLogs[0]?.sentAt}).
          </div>
        </div>
      </div>
    </div>
  );
}
