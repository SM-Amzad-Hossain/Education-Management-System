import React from 'react';
import { BookOpen, Layers, ShieldCheck, FileSpreadsheet, MessageSquare, Globe } from 'lucide-react';

export default function DocsView() {
  return (
    <div className="max-w-[1150px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
          Well Documentation &amp; System Guide
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">
          Education Management System Documentation
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Complete architectural &amp; operational guide covering all 9 User Roles, 8 Core ERP Modules, 14 Reports, Parent SMS Automation, and Dynamic Website Integration.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-ems-primary font-bold">
            <ShieldCheck className="w-5 h-5" />
            <h2>1. 9 Role-Based User Types &amp; Authorization</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Use the top Role Switcher at any time to experience tailored permissions for:
            <strong> Super Admin, Admin, Teacher, Student, Front Desk, Staff, Librarian, Guardian, and Accountant</strong>.
            Super Admin can customize module permissions dynamically under <em>Administration → System User Authorization Setup</em>.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-ems-primary font-bold">
            <Globe className="w-5 h-5" />
            <h2>2. 12 Default Themes &amp; 33+ Languages</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Includes 12 curated color palettes (including Midnight Dark Mode) and 35 built-in languages (including RTL layout support for Arabic, Urdu, and Persian), plus a <strong>+ Custom Language</strong> builder for unlimited regional translations.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-ems-primary font-bold">
            <Layers className="w-5 h-5" />
            <h2>3. End-to-End ERP Modules</h2>
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed">
            <li>• <strong>Administration (11 Setups):</strong> User Groups, Users, Authorization, Classes, Sections, Groups, Subjects, Designations, Routines, Halls &amp; Exam Seat Plans.</li>
            <li>• <strong>Student Admission (4 Tabs):</strong> Personal, Health, Skills &amp; Achievements, Guardian Info + Online Form Queue.</li>
            <li>• <strong>Employee / Teacher / Staff (5 Tabs):</strong> Personal, Family, Academic, Professional, Training + Monthly Payroll.</li>
            <li>• <strong>Attendance:</strong> Holiday Setup, Leave Approvals, Daily Student &amp; Staff Attendance.</li>
            <li>• <strong>Result:</strong> Exam Setup, Exam Routine, Marks Entry, Total Marks Ranking &amp; Subject-Wise Ranking.</li>
            <li>• <strong>Accounts:</strong> Debit/Credit Heads, Income, Expense, Bank Deposit/Withdraw &amp; Online Fee Payment.</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <div className="flex items-center gap-2 text-ems-primary font-bold">
            <FileSpreadsheet className="w-5 h-5" />
            <h2>4. 14 Printable Reports &amp; Parent SMS Service</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every academic and accounting ledger feeds into <strong>14 dedicated printable &amp; CSV-exportable reports</strong> (Daily Attendance, Student Result, Student Details, Class Lists, Routines, Teacher Details, Income/Expense by Date, Head-Wise by Month, and 12-Month Financial Year Pivot Tables).
          </p>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
            <MessageSquare className="w-4 h-4 shrink-0" />
            <span>Parent SMS Service [SMS Charge Applicable]: Supports all 7 automated &amp; bulk guardian notifications!</span>
          </div>
        </div>
      </div>
    </div>
  );
}
