import React, { useState } from 'react';
import {
  LayoutDashboard,
  Shield,
  Users,
  Briefcase,
  CalendarCheck,
  Award,
  DollarSign,
  FileSpreadsheet,
  MessageSquare,
  BookOpen,
  Globe,
  GraduationCap,
  GitBranch,
  Menu,
  X,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import TopUtilityBar from './components/TopUtilityBar';
import AuthPortalScreen from './components/AuthPortalScreen';
import PublicLayout from './components/PublicWebsite/PublicLayout';

import DashboardModule from './modules/DashboardModule';
import BranchModule from './modules/BranchModule';
import AdministrationModule from './modules/AdministrationModule';
import StudentModule from './modules/StudentModule';
import EmployeeModule from './modules/EmployeeModule';
import AttendanceModule from './modules/AttendanceModule';
import ResultModule from './modules/ResultModule';
import AccountsModule from './modules/AccountsModule';
import ReportsModule from './modules/ReportsModule';
import SmsServiceModule from './modules/SmsServiceModule';
import OperationsModule from './modules/OperationsModule';
import WebsiteCmsModule from './modules/WebsiteCmsModule';

const PORTAL_NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'branches', label: 'Multi-Branch Campuses', icon: GitBranch },
  { id: 'administration', label: 'Administration', icon: Shield },
  { id: 'students', label: 'Student Admission', icon: Users },
  { id: 'employees', label: 'Employee / Teacher / Staff', icon: Briefcase },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'results', label: 'Result & Rankings', icon: Award },
  { id: 'accounts', label: 'Accounts & Fees', icon: DollarSign },
  { id: 'reports', label: 'Reports (14)', icon: FileSpreadsheet },
  { id: 'sms', label: 'Parents SMS Service', icon: MessageSquare },
  { id: 'operations', label: 'Library, Inventory & Docs', icon: BookOpen },
  { id: 'cms', label: 'Frontend Website CMS', icon: Globe },
];

function AppShell() {
  const {
    db,
    loading,
    error,
    surfaceMode,
    setSurfaceMode,
    portalModule,
    setPortalModule,
    authUser,
    logoutPortal,
    activeRole,
    activeUser,
    toast,
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center mx-auto animate-pulse">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div className="font-bold text-sm">Loading Education Management System...</div>
        </div>
      </div>
    );
  }

  if (error || !db) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-rose-200 p-6 max-w-md text-center space-y-2">
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
          <div className="font-bold text-slate-900">Unable to reach EMS Backend</div>
          <p className="text-xs text-slate-500">{error}</p>
        </div>
      </div>
    );
  }

  const roleAuth = db.authorizations?.[activeRole] || { dashboard: true };
  const allowedNav = PORTAL_NAV.filter((item) => roleAuth[item.id]);

  const renderActiveModule = () => {
    if (!roleAuth[portalModule]) {
      return <DashboardModule />;
    }
    switch (portalModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'branches':
        return <BranchModule />;
      case 'administration':
        return <AdministrationModule />;
      case 'students':
        return <StudentModule />;
      case 'employees':
        return <EmployeeModule />;
      case 'attendance':
        return <AttendanceModule />;
      case 'results':
        return <ResultModule />;
      case 'accounts':
        return <AccountsModule />;
      case 'reports':
        return <ReportsModule />;
      case 'sms':
        return <SmsServiceModule />;
      case 'operations':
        return <OperationsModule />;
      case 'cms':
        return <WebsiteCmsModule />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <TopUtilityBar />

      {surfaceMode === 'website' ? (
        <PublicLayout />
      ) : !authUser ? (
        <AuthPortalScreen />
      ) : (
        <div className="flex-1 flex min-h-[calc(100vh-41px)]">
          {/* ERP Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-30 w-68 bg-ems-sidebar text-slate-200 flex flex-col border-r border-slate-800 transition-transform lg:static lg:translate-x-0 no-print ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-ems-primary text-white flex items-center justify-center shrink-0 shadow">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <div className="font-extrabold text-sm text-white truncate">
                    {db.schoolInfo.name}
                  </div>
                  <div className="text-[11px] text-amber-400 font-semibold">
                    EMS Portal • {activeRole}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Active User Badge */}
            <div className="px-4 py-3 bg-ems-sidebar-surface/70 border-b border-slate-800/80 text-xs">
              <div className="font-bold text-white truncate">{activeUser?.fullName}</div>
              <div className="text-slate-400 truncate">{activeUser?.email}</div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {allowedNav.map((item) => {
                const Icon = item.icon;
                const active = portalModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setPortalModule(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-ems-primary text-white shadow-sm'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-800/80 space-y-2">
              <button
                type="button"
                onClick={() => setSurfaceMode('website')}
                className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition cursor-pointer"
              >
                ← Visit Public School Website
              </button>
              <button
                type="button"
                onClick={logoutPortal}
                className="w-full py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-bold text-rose-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out ({activeRole})
              </button>
            </div>
          </aside>

          {/* Main ERP Workspace */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between no-print">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-800"
              >
                <Menu className="w-5 h-5" /> Open ERP Modules
              </button>
              <span className="text-xs font-bold text-ems-primary">{activeRole}</span>
            </div>

            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
              {renderActiveModule()}
            </main>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 no-print">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold border ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-100 border-rose-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
