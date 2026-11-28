import React, { useState } from 'react';
import {
  UserPlus,
  Users,
  CheckCircle2,
  Eye,
  Trash2,
  Search,
  HeartPulse,
  Trophy,
  ShieldCheck,
  Inbox,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const INITIAL_STUDENT_FORM = {
  rollNo: '',
  personal: {
    fullName: '',
    dob: '2012-04-15',
    gender: 'Male',
    bloodGroup: 'O+',
    religion: 'Islam',
    nationality: 'American',
    className: 'Class 9',
    section: 'Section A',
    group: 'Science',
    email: '',
    phone: '',
    presentAddress: '',
    permanentAddress: '',
    admissionDate: '2026-11-28',
    status: 'Active',
  },
  health: {
    height: '160 cm',
    weight: '50 kg',
    vision: '6/6 Normal',
    allergies: 'None',
    chronicConditions: 'None',
    vaccinationStatus: 'Fully Immunized',
    doctorPhone: '',
    medicalNotes: '',
  },
  skills: {
    skills: '',
    achievements: '',
    clubs: '',
    sports: '',
  },
  guardian: {
    fatherName: '',
    fatherOccupation: '',
    fatherPhone: '',
    motherName: '',
    motherOccupation: '',
    motherPhone: '',
    guardianName: '',
    guardianRelation: 'Father',
    guardianPhone: '',
    guardianEmail: '',
    smsNumber: '',
    annualIncome: '',
  },
};

export default function StudentModule() {
  const {
    db,
    setDb,
    activeBranch,
    defaultBranchName,
    matchesBranch,
    createRecord,
    deleteRecord,
    apiPost,
    notify,
  } = useApp();
  const [subTab, setSubTab] = useState('directory');
  const [formSection, setFormSection] = useState('personal');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('All');
  const [selectedBranchForAdmit, setSelectedBranchForAdmit] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [sendSmsOnAdmit, setSendSmsOnAdmit] = useState(true);
  const [form, setForm] = useState(INITIAL_STUDENT_FORM);

  if (!db) return null;

  const filteredStudents = db.students
    .filter((s) => matchesBranch(s.branchName))
    .filter((s) => (classFilter === 'All' ? true : s.personal?.className === classFilter))
    .filter(
      (s) =>
        s.personal?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase()) ||
        String(s.rollNo).includes(search)
    );

  const pendingWebCount = (db.onlineAdmissions || []).filter(
    (a) => a.status === 'Pending Review'
  ).length;

  const updateNested = (group, key, value) => {
    setForm((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: value },
    }));
  };

  const handleAdmitStudent = async (e) => {
    e.preventDefault();
    const nextNum = String(db.students.length + 1).padStart(3, '0');
    const newId = `STU-2026-${nextNum}`;
    const roll = form.rollNo || `${(form.personal.className.match(/\d+/) || ['9'])[0]}${nextNum.slice(-2)}`;

    const targetBranch =
      selectedBranchForAdmit ||
      (activeBranch !== 'All' ? activeBranch : defaultBranchName);

    const created = await createRecord(
      'students',
      {
        id: newId,
        rollNo: roll,
        branchName: targetBranch,
        ...form,
      },
      `Enrolled student ${form.personal.fullName} (${newId}) at ${targetBranch}`
    );

    if (sendSmsOnAdmit) {
      const gName = form.guardian.guardianName || form.guardian.fatherName || 'Guardian';
      const phone = form.guardian.smsNumber || form.guardian.guardianPhone || form.guardian.fatherPhone || 'N/A';
      const smsRes = await apiPost('/api/sms/send', {
        messages: [
          {
            category: 'Admission Information Confirmation',
            studentName: created.personal.fullName,
            guardianName: gName,
            phone,
            message: `Dear ${gName}, Admission of ${created.personal.fullName} (ID: ${newId}, Roll: ${roll}, ${created.personal.className}) at ${db.schoolInfo.name} is confirmed!`,
          },
        ],
      });
      setDb((prev) => ({ ...prev, smsLogs: smsRes.smsLogs, schoolInfo: smsRes.schoolInfo }));
    }

    setForm(INITIAL_STUDENT_FORM);
    setSubTab('directory');
  };

  const handleApproveOnline = async (appId) => {
    const res = await apiPost(`/api/admissions/${appId}/approve`, { sendSms: true });
    setDb((prev) => ({
      ...prev,
      students: res.students,
      onlineAdmissions: res.onlineAdmissions,
      smsLogs: res.smsLogs,
      schoolInfo: res.schoolInfo,
    }));
    notify(`Approved & Enrolled ${res.student.personal.fullName} + Dispatched Confirmation SMS!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Student Admission &amp; Smart Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Error-free 4-part student admission dossier: Personal Info, Health Info, Personal Skills &amp; Achievement, and Guardian Info.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('directory')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'directory'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Users className="w-4 h-4" /> Student Directory ({db.students.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('admit')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'admit'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <UserPlus className="w-4 h-4" /> New Admission (4-Part)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('onlineQueue')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'onlineQueue'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Inbox className="w-4 h-4" /> Website Applications ({pendingWebCount})
          </button>
        </div>
      </div>

      {/* TAB 1: STUDENT DIRECTORY */}
      {subTab === 'directory' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, ID, roll..."
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs w-64"
              />
            </div>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="All">All Classes</option>
              {db.classes.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Student ID &amp; Roll</th>
                  <th className="p-3.5 font-bold text-slate-600">Full Name</th>
                  <th className="p-3.5 font-bold text-slate-600">Class / Section / Group</th>
                  <th className="p-3.5 font-bold text-slate-600">Health &amp; Blood</th>
                  <th className="p-3.5 font-bold text-slate-600">Guardian &amp; SMS Mobile</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((stu) => (
                  <tr key={stu.id} className="hover:bg-slate-50/70">
                    <td className="p-3.5">
                      <div className="font-mono font-bold text-ems-primary">{stu.id}</div>
                      <div className="text-slate-500">Roll #{stu.rollNo}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{stu.personal?.fullName}</div>
                      <div className="text-slate-500">
                        {stu.personal?.gender} • DOB: {stu.personal?.dob}
                      </div>
                      <div className="mt-1 inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        {stu.branchName || defaultBranchName}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-ems-primary-soft text-ems-primary font-bold">
                        {stu.personal?.className}
                      </span>{' '}
                      <span className="text-slate-600">
                        • {stu.personal?.section} ({stu.personal?.group})
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-rose-700">
                        Blood: {stu.personal?.bloodGroup}
                      </div>
                      <div className="text-slate-500 truncate max-w-[160px]">
                        Allergy: {stu.health?.allergies || 'None'}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">{stu.guardian?.guardianName}</div>
                      <div className="text-slate-500">{stu.guardian?.smsNumber || stu.guardian?.guardianPhone}</div>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(stu)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-ems-primary hover:text-white text-slate-700 font-semibold transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Full 4-Part Dossier
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecord('students', stu.id, `Removed student ${stu.id}`)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: 4-PART STUDENT ADMISSION FORM */}
      {subTab === 'admit' && (
        <form
          onSubmit={handleAdmitStudent}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6"
        >
          {/* Target School Branch Selector */}
          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-extrabold text-emerald-950">
                Assign Admission to School Branch / Campus
              </div>
              <div className="text-[11px] text-emerald-700">
                Uses shared academic classes, sections, and fee structure across your selected branch
              </div>
            </div>
            <select
              value={
                selectedBranchForAdmit ||
                (activeBranch !== 'All' ? activeBranch : defaultBranchName)
              }
              onChange={(e) => setSelectedBranchForAdmit(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-white text-xs font-bold text-slate-900"
            >
              {(db.branches || []).map((b) => (
                <option key={b.id} value={b.name}>
                  {b.code} — {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4-Section Sub-Nav */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {[
              { id: 'personal', label: '1. Personal Information', icon: Users },
              { id: 'health', label: '2. Health Information', icon: HeartPulse },
              { id: 'skills', label: '3. Personal Skilled & Achievement', icon: Trophy },
              { id: 'guardian', label: '4. Guardian Information', icon: ShieldCheck },
            ].map((sec) => {
              const Icon = sec.icon;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setFormSection(sec.id)}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    formSection === sec.id
                      ? 'bg-ems-primary text-white border-ems-primary'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>

          {/* Section 1: Personal Information */}
          {formSection === 'personal' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student Full Name *</label>
                <input
                  required
                  value={form.personal.fullName}
                  onChange={(e) => updateNested('personal', 'fullName', e.target.value)}
                  placeholder="Full Legal Name"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Roll Number</label>
                <input
                  value={form.rollNo}
                  onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                  placeholder="Auto-generated if blank"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth *</label>
                <input
                  type="date"
                  value={form.personal.dob}
                  onChange={(e) => updateNested('personal', 'dob', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  value={form.personal.gender}
                  onChange={(e) => updateNested('personal', 'gender', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                <select
                  value={form.personal.bloodGroup}
                  onChange={(e) => updateNested('personal', 'bloodGroup', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                <select
                  value={form.personal.className}
                  onChange={(e) => updateNested('personal', 'className', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Section</label>
                <select
                  value={form.personal.section}
                  onChange={(e) => updateNested('personal', 'section', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option>Section A</option>
                  <option>Section B</option>
                  <option>Section C</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student Group</label>
                <select
                  value={form.personal.group}
                  onChange={(e) => updateNested('personal', 'group', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  {db.studentGroups.map((g) => (
                    <option key={g.id} value={g.name}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Student Phone / Email</label>
                <input
                  value={form.personal.email}
                  onChange={(e) => updateNested('personal', 'email', e.target.value)}
                  placeholder="student@greenfieldacademy.edu"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Present Residential Address</label>
                <input
                  value={form.personal.presentAddress}
                  onChange={(e) => {
                    updateNested('personal', 'presentAddress', e.target.value);
                    updateNested('personal', 'permanentAddress', e.target.value);
                  }}
                  placeholder="House, Street, City, State"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {/* Section 2: Health Information */}
          {formSection === 'health' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Height</label>
                <input
                  value={form.health.height}
                  onChange={(e) => updateNested('health', 'height', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Weight</label>
                <input
                  value={form.health.weight}
                  onChange={(e) => updateNested('health', 'weight', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vision Check</label>
                <input
                  value={form.health.vision}
                  onChange={(e) => updateNested('health', 'vision', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Allergies</label>
                <input
                  value={form.health.allergies}
                  onChange={(e) => updateNested('health', 'allergies', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vaccination Status</label>
                <input
                  value={form.health.vaccinationStatus}
                  onChange={(e) => updateNested('health', 'vaccinationStatus', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Family Physician Phone</label>
                <input
                  value={form.health.doctorPhone}
                  onChange={(e) => updateNested('health', 'doctorPhone', e.target.value)}
                  placeholder="+1 (703) 555-0900"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Medical Instructions</label>
                <input
                  value={form.health.medicalNotes}
                  onChange={(e) => updateNested('health', 'medicalNotes', e.target.value)}
                  placeholder="Any special health or dietary precautions"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {/* Section 3: Personal Skilled & Achievement */}
          {formSection === 'skills' && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Personal Talents &amp; Skills</label>
                <input
                  value={form.skills.skills}
                  onChange={(e) => updateNested('skills', 'skills', e.target.value)}
                  placeholder="e.g., Coding, Robotics, Public Speaking, Violin"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Awards &amp; Achievements</label>
                <input
                  value={form.skills.achievements}
                  onChange={(e) => updateNested('skills', 'achievements', e.target.value)}
                  placeholder="e.g., Regional Math Olympiad Winner"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Clubs &amp; Societies</label>
                <input
                  value={form.skills.clubs}
                  onChange={(e) => updateNested('skills', 'clubs', e.target.value)}
                  placeholder="e.g., Debate Club, Science Club"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Sports &amp; Athletics</label>
                <input
                  value={form.skills.sports}
                  onChange={(e) => updateNested('skills', 'sports', e.target.value)}
                  placeholder="e.g., Soccer, Swimming, Badminton"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {/* Section 4: Guardian Information */}
          {formSection === 'guardian' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Father’s Name</label>
                <input
                  value={form.guardian.fatherName}
                  onChange={(e) => updateNested('guardian', 'fatherName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Father’s Occupation</label>
                <input
                  value={form.guardian.fatherOccupation}
                  onChange={(e) => updateNested('guardian', 'fatherOccupation', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mother’s Name</label>
                <input
                  value={form.guardian.motherName}
                  onChange={(e) => updateNested('guardian', 'motherName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Guardian Name *</label>
                <input
                  value={form.guardian.guardianName}
                  onChange={(e) => updateNested('guardian', 'guardianName', e.target.value)}
                  placeholder="Name for SMS notifications"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian SMS Phone *</label>
                <input
                  value={form.guardian.smsNumber}
                  onChange={(e) => {
                    updateNested('guardian', 'smsNumber', e.target.value);
                    updateNested('guardian', 'guardianPhone', e.target.value);
                  }}
                  placeholder="+17035550199"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Email</label>
                <input
                  value={form.guardian.guardianEmail}
                  onChange={(e) => updateNested('guardian', 'guardianEmail', e.target.value)}
                  placeholder="parent@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={sendSmsOnAdmit}
                onChange={(e) => setSendSmsOnAdmit(e.target.checked)}
              />
              Auto-send “Admission Information Confirmation” SMS to Guardian [SMS Charge Applicable]
            </label>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold shadow-sm cursor-pointer"
            >
              Complete 4-Part Student Admission
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: WEBSITE ONLINE ADMISSION QUEUE */}
      {subTab === 'onlineQueue' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-sm text-slate-900">
              Frontend Website Admission Form Submissions
            </h2>
            <p className="text-xs text-slate-500">
              Applications submitted on the public Admission Form appear here for one-click enrollment + automated guardian SMS confirmation.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {(db.onlineAdmissions || []).map((app) => (
              <div key={app.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ems-primary">{app.id}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        app.status === 'Approved & Enrolled'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {app.status}
                    </span>
                    <span className="text-xs text-slate-400">{app.submittedAt}</span>
                  </div>
                  <div className="text-base font-bold text-slate-900">
                    {app.applicantName} → Applying for {app.applyingClass} ({app.preferredGroup})
                  </div>
                  <div className="text-xs text-slate-600">
                    Guardian: <strong>{app.guardianName}</strong> ({app.guardianRelation}) • {app.guardianPhone} • {app.guardianEmail}
                  </div>
                  <div className="text-xs text-slate-500">
                    Health: {app.healthNotes || 'Normal'} | Skills: {app.skillsSummary || 'N/A'}
                  </div>
                </div>

                {app.status !== 'Approved & Enrolled' ? (
                  <button
                    type="button"
                    onClick={() => handleApproveOnline(app.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve, Enroll &amp; Send SMS
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700">
                    Enrolled ({app.enrolledStudentId})
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Full 4-Part Student Dossier Modal */}
      <Modal
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={`Student Dossier — ${selectedStudent?.personal?.fullName || ''}`}
        subtitle={`${selectedStudent?.id || ''} • Roll #${selectedStudent?.rollNo || ''}`}
        printable
      >
        {selectedStudent && (
          <div className="space-y-5 text-xs">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold uppercase text-ems-primary">1. Personal Information</div>
                <div><strong>Name:</strong> {selectedStudent.personal.fullName}</div>
                <div><strong>Class / Section:</strong> {selectedStudent.personal.className} ({selectedStudent.personal.section})</div>
                <div><strong>Group:</strong> {selectedStudent.personal.group}</div>
                <div><strong>DOB &amp; Gender:</strong> {selectedStudent.personal.dob} • {selectedStudent.personal.gender}</div>
                <div><strong>Blood Group:</strong> {selectedStudent.personal.bloodGroup}</div>
                <div><strong>Address:</strong> {selectedStudent.personal.presentAddress}</div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold uppercase text-rose-600">2. Health Information</div>
                <div><strong>Height / Weight:</strong> {selectedStudent.health?.height} / {selectedStudent.health?.weight}</div>
                <div><strong>Vision:</strong> {selectedStudent.health?.vision}</div>
                <div><strong>Allergies:</strong> {selectedStudent.health?.allergies}</div>
                <div><strong>Vaccination:</strong> {selectedStudent.health?.vaccinationStatus}</div>
                <div><strong>Medical Notes:</strong> {selectedStudent.health?.medicalNotes}</div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold uppercase text-amber-600">3. Personal Skills &amp; Achievement</div>
                <div><strong>Skills:</strong> {selectedStudent.skills?.skills || '—'}</div>
                <div><strong>Achievements:</strong> {selectedStudent.skills?.achievements || '—'}</div>
                <div><strong>Clubs:</strong> {selectedStudent.skills?.clubs || '—'}</div>
                <div><strong>Sports:</strong> {selectedStudent.skills?.sports || '—'}</div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                <div className="font-bold uppercase text-emerald-700">4. Guardian Information</div>
                <div><strong>Father:</strong> {selectedStudent.guardian?.fatherName} ({selectedStudent.guardian?.fatherOccupation})</div>
                <div><strong>Mother:</strong> {selectedStudent.guardian?.motherName} ({selectedStudent.guardian?.motherOccupation})</div>
                <div><strong>Primary Guardian:</strong> {selectedStudent.guardian?.guardianName}</div>
                <div><strong>SMS Mobile:</strong> {selectedStudent.guardian?.smsNumber}</div>
                <div><strong>Email:</strong> {selectedStudent.guardian?.guardianEmail}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
