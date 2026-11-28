import React from 'react';
import {
  CheckCircle2,
  ArrowRight,
  Users,
  BookOpen,
  Award,
  Shield,
  Calendar,
  Bell,
  Sparkles,
  CreditCard,
  MessageSquare,
  FileCheck,
  Palette,
  Globe,
  Smartphone,
  Layers,
  GitBranch,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const OBJECTIVES = [
  'Error-free Student admission information replacing manual paper registers.',
  'Error-free Teacher, Employee & Staff HR records with academic and training history.',
  'Trouble-free digital daily & exam attendance system for the entire school.',
  'Accurate exam result processing with total marks & subject-wise merit rankings.',
  'Transparent, error-free financial, fee, payroll & bank accounting management.',
];

const KEY_FEATURES = [
  { title: 'Smart Student Management', desc: '4-part dossier covering Personal, Health, Skills & Guardian records', icon: Users },
  { title: 'Digital Attendance System', desc: 'Daily class & exam attendance with instant absentee SMS triggers', icon: FileCheck },
  { title: 'Student Fees & Online Payment', desc: 'Interactive fee checkout with auto-posted accounting receipts', icon: CreditCard },
  { title: 'Payroll & Accounts Ledger', desc: 'Debit/Credit heads, Income, Expense, Bank Deposit & Withdrawal', icon: Layers },
  { title: 'Human Resource Management', desc: '5-part Teacher/Employee/Staff records & salary disbursement', icon: Shield },
  { title: 'Exam & Ranking Engine', desc: 'Marks entry with automatic GPA, Total Rank & Subject-Wise Rank', icon: Award },
  { title: 'Automated Parent SMS', desc: '7 automated SMS alerts with transparent credit & charge tracking', icon: MessageSquare },
  { title: 'Smart Routine & Hall Seats', desc: 'Weekly class timetables, exam routines, halls & visual seat plans', icon: Calendar },
  { title: 'Auto Generated Documents', desc: 'Printable Student ID Cards, Exam Admit Cards, Transcripts & Receipts', icon: BookOpen },
  { title: 'Library & Inventory', desc: 'Book cataloging, circulation fines, lab & classroom asset stock', icon: BookOpen },
  { title: '12 Default Themes', desc: 'Instant institutional branding across 12 curated light & dark palettes', icon: Palette },
  { title: '33+ Default Languages', desc: '35 built-in global languages (with RTL) plus unlimited custom packs', icon: Globe },
];

const KEY_BENEFITS = [
  'Dedicated Customer Service',
  'Affordable Price & Fixed Plan',
  'Simple & Easy to Use Interface',
  'Built-in Tutorial & Documentation',
  'Support at Your Doorstep',
  'Integrated With Dynamic Website',
  'Customizability Empowers You',
  '100% Web-Based Cloud Application',
  'Student & Guardian Self-Service Portal',
  'Android App Companion Ready',
  'Work Seamlessly from Anywhere',
  'Real-Time Attendance Service',
  'Error-Free Transaction Management',
  'Complete Exam & Result Automation',
  'One-Click Document Downloads',
  'Role-Based Data Security',
  'Automatic Guardian SMS Messaging',
  'Smart Class & Exam Routines',
  '14 Comprehensive Printable Reports',
];

const NINE_ROLES = [
  { role: 'Super Admin', badge: 'Full System Control', desc: 'All 11 admin setups, permissions matrix & full ERP' },
  { role: 'Admin', badge: 'School Operations', desc: 'Admissions, HR, academics, CMS & 14 institutional reports' },
  { role: 'Teacher', badge: 'Faculty Workspace', desc: 'Class routine, student attendance, exam marks & rankings' },
  { role: 'Student', badge: 'Learner Portal', desc: 'My routine, results, online fee payment, ID & Admit card' },
  { role: 'Front Desk', badge: 'Reception & Admissions', desc: 'Online admission approvals, visitor inquiries & notices' },
  { role: 'Staff', badge: 'Operations Staff', desc: 'Attendance check-in, leave applications & monthly payslips' },
  { role: 'Librarian', badge: 'Library Desk', desc: 'Book catalog, student/faculty issue & return circulation' },
  { role: 'Guardian', badge: 'Parent Portal', desc: 'Ward attendance, exam merit ranks, SMS log & fee payment' },
  { role: 'Accountant', badge: 'Finance Office', desc: 'Debit/Credit heads, vouchers, bank ledger & financial reports' },
];

export default function HomeView({ onNavigate }) {
  const { db, authUser, setAuthTab, setSurfaceMode, setActiveBranch, setPortalModule, t } = useApp();

  const publishedNotices = (db?.notices || []).filter((n) => n.publishedOnWebsite).slice(0, 3);
  const upcomingEvents = (db?.events || []).filter((e) => e.publishedOnWebsite).slice(0, 3);

  const openPortalAuth = (mode = 'login') => {
    setAuthTab(mode);
    setSurfaceMode('portal');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <img
          src="/images/campus-hero.jpg"
          alt="Greenfield International Academy Campus"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/50" />

        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 py-20 lg:py-28 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {t('welcome', 'Education is the Backbone of a Nation')}
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Complete Digital School &amp;{' '}
              <span className="text-amber-400">Education Management System</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Education is the process by which minds develop at school, college, and university. Manage Student Admissions, Faculty &amp; Staff HR, Digital Attendance, Exam Rankings, Accounts, Parent SMS Alerts, and 14 Institutional Reports seamlessly in one unified platform.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSurfaceMode('portal')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white font-bold text-sm shadow-lg transition cursor-pointer"
              >
                Launch ERP Software Portal
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admission')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-sm shadow-lg transition cursor-pointer"
              >
                Apply for Admission Online
              </button>
              <button
                type="button"
                onClick={() => onNavigate('noticeboard')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-white border border-slate-700 font-semibold text-sm transition cursor-pointer"
              >
                <Bell className="w-4 h-4 text-amber-400" />
                Noticeboard
              </button>
            </div>
          </div>

          {/* Live School Metrics Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900/85 backdrop-blur-md border border-slate-700/80 rounded-2xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Live Institutional Pulse</h2>
                  <p className="text-xs text-slate-400">Synced directly with Backend EMS Database</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ● Live Sync
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
                  <div className="text-2xl font-extrabold text-white">{db?.students?.length || 0}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Active Enrolled Scholars</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
                  <div className="text-2xl font-extrabold text-amber-400">{db?.employees?.length || 0}</div>
                  <div className="text-xs text-slate-400 mt-0.5">Faculty, Admin &amp; Staff</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
                  <div className="text-2xl font-extrabold text-emerald-400">{db?.classes?.length || 0} Classes</div>
                  <div className="text-xs text-slate-400 mt-0.5">{db?.sections?.length || 0} Academic Sections</div>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/70 border border-slate-700/70">
                  <div className="text-2xl font-extrabold text-sky-400">9 Portals</div>
                  <div className="text-xs text-slate-400 mt-0.5">12 Themes • 35+ Languages</div>
                </div>
              </div>

              <div className="pt-1 space-y-2">
                <div className="text-xs font-semibold text-slate-300">
                  Controlled Access Governance (Super Admin Roles • Admin Approval):
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openPortalAuth('login')}
                    className="py-2 px-3 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-xs font-bold text-white transition cursor-pointer"
                  >
                    {authUser ? `Open Portal (${authUser.group})` : 'Sign In to Portal →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openPortalAuth('register')}
                    className="py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white transition cursor-pointer"
                  >
                    Request Registration →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Notices & Upcoming Events Strip */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Notices Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-ems-primary-soft text-ems-primary flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Official Noticeboard</h3>
                  <p className="text-xs text-slate-500">Live updates published from Backend EMS</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('noticeboard')}
                className="text-xs font-bold text-ems-primary hover:underline cursor-pointer"
              >
                View All Notices →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {publishedNotices.map((n) => (
                <div key={n.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-ems-primary-soft text-ems-primary">
                        {n.category}
                      </span>
                      <span className="text-xs text-slate-400">{n.publishDate}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('noticeboard')}
                      className="text-sm font-semibold text-slate-800 hover:text-ems-primary text-left mt-1 cursor-pointer"
                    >
                      {n.title}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Events Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Upcoming Campus Events</h3>
                  <p className="text-xs text-slate-500">Managed by Admin in Frontend Settings</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="text-xs font-bold text-ems-primary hover:underline cursor-pointer"
              >
                All Events →
              </button>
            </div>
            <div className="space-y-3">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => onNavigate('events')}
                  className="flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 transition cursor-pointer"
                >
                  <img
                    src={ev.image || '/images/campus-hero.jpg'}
                    alt={ev.title}
                    className="w-14 h-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-amber-600">
                      {ev.date} • {ev.time}
                    </div>
                    <div className="text-sm font-bold text-slate-900 truncate">{ev.title}</div>
                    <div className="text-xs text-slate-500 truncate">{ev.venue}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Objectives Section */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <img
              src="/images/smart-classroom.jpg"
              alt="Smart Classroom Learning"
              className="w-full h-80 object-cover rounded-2xl shadow-lg border border-slate-200"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
              Mission &amp; System Objectives
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Eliminating Manual Errors Across Every School Function
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Previously maintained manually with error-prone registers, every academic, administrative, attendance, examination, and accounting workflow is unified into a single source of truth:
            </p>
            <div className="space-y-2.5 pt-2">
              {OBJECTIVES.map((obj, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-slate-800">{obj}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9 User Types Interactive Role Cards */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
              Super-Admin Governed Role-Based Access Control
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {db?.userGroups?.length || 9} Dedicated User Roles
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Roles are created by <strong>Super Admin</strong>. Prospective users submit a Registration Request and are added once approved by <strong>Admin</strong>.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {NINE_ROLES.map((item, idx) => (
              <button
                key={item.role}
                type="button"
                onClick={() =>
                  openPortalAuth(item.role === 'Super Admin' ? 'login' : 'register')
                }
                className="text-left p-5 rounded-2xl border border-slate-200 hover:border-ems-primary hover:shadow-md transition bg-slate-50/60 hover:bg-white group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-ems-primary text-white text-xs font-bold">
                    {idx + 1}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-ems-primary-soft text-ems-primary">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-ems-primary transition">
                  {item.role}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features & Key Benefits */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16 space-y-14">
        {/* Multi-Branch Campus Network */}
        {(db?.branches || []).length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-600">
                  <GitBranch className="w-4 h-4" /> Unified Multi-Branch School Network
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  One EMS Software Across {db.branches.length} Active Campuses
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (authUser) {
                    setPortalModule('branches');
                  } else {
                    setAuthTab('login');
                  }
                  setSurfaceMode('portal');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
              >
                Manage Branches in ERP →
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {db.branches.map((branch) => (
                <div
                  key={branch.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between"
                >
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      {branch.code} • {branch.type}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base mt-2">
                      {branch.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 font-medium">
                      Head: {branch.branchHead}
                    </p>
                    <p className="text-xs text-slate-500 mt-2 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>{branch.address}</span>
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">
                      Capacity: {branch.capacity} Seats
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveBranch(branch.name);
                        onNavigate('admission');
                      }}
                      className="text-xs font-extrabold text-ems-primary hover:underline cursor-pointer"
                    >
                      Apply to Campus →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
              Comprehensive Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Key System Features
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {KEY_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-ems-primary-soft text-ems-primary flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{feat.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Benefits Banner */}
        <div className="bg-ems-sidebar text-white rounded-3xl p-8 sm:p-10 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Why Institutions Choose Us
              </span>
              <h3 className="text-2xl font-extrabold mt-1">19 Key Institutional Benefits</h3>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-amber-300">
              <Smartphone className="w-4 h-4" />
              Web Cloud + Student &amp; Guardian Android App Ready
            </div>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {KEY_BENEFITS.map((b) => (
              <div
                key={b}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
