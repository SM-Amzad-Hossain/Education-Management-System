import React, { useState } from 'react';
import { CheckCircle2, Printer, Send, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdmissionFormView() {
  const { db, setDb, activeBranch, defaultBranchName, apiPost, notify } = useApp();
  const [submittedRef, setSubmittedRef] = useState(null);
  const [form, setForm] = useState({
    preferredBranch:
      activeBranch && activeBranch !== 'All'
        ? activeBranch
        : db?.branches?.[0]?.name || 'Ashburn Main Campus (HQ)',
    applicantName: '',
    dob: '2013-05-15',
    gender: 'Female',
    bloodGroup: 'O+',
    applyingClass: 'Class 8',
    preferredGroup: 'General',
    previousSchool: '',
    healthNotes: '',
    skillsSummary: '',
    guardianName: '',
    guardianRelation: 'Father',
    guardianPhone: '',
    guardianEmail: '',
    address: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await apiPost('/api/public/admissions', form);
      setDb((prev) => ({
        ...prev,
        onlineAdmissions: [created, ...(prev.onlineAdmissions || [])],
      }));
      setSubmittedRef(created);
      notify(`Admission application ${created.id} submitted to Front Desk!`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 no-print">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
            Online &amp; Manual / Offline Admission
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Student Admission Form</h1>
          <p className="text-sm text-slate-500 mt-1">
            Submit online for instant Front Desk processing or print this form for manual campus submission.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print Offline Form
        </button>
      </div>

      {submittedRef && (
        <div className="mb-8 p-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-4 no-print">
          <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-emerald-950 text-base">
              Application Received — Reference ID: <span className="underline">{submittedRef.id}</span>
            </h3>
            <p className="text-sm text-emerald-800">
              Thank you, <strong>{submittedRef.guardianName}</strong>! The admission form for{' '}
              <strong>{submittedRef.applicantName}</strong> ({submittedRef.applyingClass}) is now live in the Backend ERP Admission Queue for Front Desk / Admin approval &amp; SMS confirmation.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-8 print-area"
      >
        {/* Printable Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">{db?.schoolInfo?.name}</h2>
            <p className="text-xs text-slate-500">
              {db?.schoolInfo?.address} • Session {db?.schoolInfo?.academicYear}
            </p>
          </div>
          <div className="w-24 h-28 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center text-[10px] text-center text-slate-400 p-2">
            Passport Photo (For Offline Print)
          </div>
        </div>

        {/* 1. Personal Info */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-ems-primary mb-4 flex items-center gap-2">
            <FileText className="w-4 h-4" /> 1. Student Personal &amp; Academic Information
          </h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold text-emerald-800 mb-1">
                Preferred School Branch / Campus *
              </label>
              <select
                value={form.preferredBranch || defaultBranchName}
                onChange={(e) => setForm({ ...form, preferredBranch: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/40 text-sm font-semibold text-slate-900"
              >
                {(db?.branches || []).map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.code} — {b.name} ({b.address})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name of Applicant *</label>
              <input
                required
                value={form.applicantName}
                onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                placeholder="e.g., Aydin Rahman"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth *</label>
              <input
                type="date"
                required
                value={form.dob}
                onChange={(e) => setForm({ ...form, dob: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Gender *</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
              <select
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Applying For Class *</label>
              <select
                value={form.applyingClass}
                onChange={(e) => setForm({ ...form, applyingClass: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                {(db?.classes || []).map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student Group</label>
              <select
                value={form.preferredGroup}
                onChange={(e) => setForm({ ...form, preferredGroup: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                {(db?.studentGroups || []).map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Previous School Attended</label>
              <input
                value={form.previousSchool}
                onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                placeholder="Name of previous school"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>

        {/* 2. Health & Personal Skills */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-ems-primary mb-4">
            2. Health Information &amp; Personal Skills / Achievements
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Health / Medical / Allergy Notes
              </label>
              <input
                value={form.healthNotes}
                onChange={(e) => setForm({ ...form, healthNotes: e.target.value })}
                placeholder="e.g., Vision normal, no allergies, vaccinations up to date"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Skills, Co-Curricular &amp; Achievements
              </label>
              <input
                value={form.skillsSummary}
                onChange={(e) => setForm({ ...form, skillsSummary: e.target.value })}
                placeholder="e.g., Debate, Coding, Chess, Athletics"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>

        {/* 3. Guardian Information */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-ems-primary mb-4">
            3. Guardian &amp; SMS Contact Information
          </h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name *</label>
              <input
                required
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Relationship *</label>
              <select
                value={form.guardianRelation}
                onChange={(e) => setForm({ ...form, guardianRelation: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              >
                <option>Father</option>
                <option>Mother</option>
                <option>Legal Guardian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Guardian Mobile (For SMS Confirmation) *
              </label>
              <input
                required
                value={form.guardianPhone}
                onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                placeholder="+1 (703) 555-0190"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Email *</label>
              <input
                type="email"
                required
                value={form.guardianEmail}
                onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                placeholder="guardian@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Residential Address *</label>
              <input
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Street, City, State, ZIP"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200 no-print">
          <p className="text-xs text-slate-500">
            Upon approval, an automated Admission Confirmation SMS is dispatched to the guardian’s mobile.
          </p>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-sm font-bold shadow-md transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Submit Admission Application
          </button>
        </div>
      </form>
    </div>
  );
}
