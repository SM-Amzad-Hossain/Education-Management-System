import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  DollarSign,
  Eye,
  Globe,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const INITIAL_EMP_FORM = {
  personal: {
    fullName: '',
    category: 'Teacher',
    designation: 'Assistant Teacher',
    department: 'Mathematics',
    dob: '1991-05-10',
    gender: 'Female',
    bloodGroup: 'A+',
    phone: '',
    email: '',
    address: '',
    joiningDate: '2026-11-28',
    basicSalary: 3200,
    showOnWebsite: true,
    bio: '',
  },
  family: {
    fatherName: '',
    motherName: '',
    spouseName: '',
    spouseOccupation: '',
    dependents: 0,
    emergencyContactName: '',
    emergencyContactPhone: '',
  },
  academicDegree: {
    degree: 'M.Sc. in Education',
    institution: '',
    board: '',
    year: '2018',
    result: 'CGPA 3.85/4.00',
    major: '',
  },
  professional: {
    previousOrg: '',
    experienceYears: 5,
    subjectsTaught: '',
    employmentType: 'Permanent',
    bankAccount: '',
  },
  training: {
    trainings: '',
    certifications: '',
    ictSkills: '',
    languages: 'English',
  },
};

export default function EmployeeModule() {
  const { db, setDb, createRecord, updateRecord, deleteRecord, apiPost, notify } = useApp();
  const [subTab, setSubTab] = useState('directory');
  const [formSection, setFormSection] = useState('personal');
  const [catFilter, setCatFilter] = useState('All');
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [form, setForm] = useState(INITIAL_EMP_FORM);

  if (!db) return null;

  const employees =
    catFilter === 'All'
      ? db.employees
      : db.employees.filter((e) => e.personal?.category === catFilter);

  const updateGroup = (group, key, value) => {
    setForm((prev) => ({
      ...prev,
      [group]: { ...prev[group], [key]: value },
    }));
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    const nextNum = String(db.employees.length + 1).padStart(3, '0');
    const newId = `EMP-2026-${nextNum}`;
    const payload = {
      id: newId,
      personal: {
        ...form.personal,
        basicSalary: Number(form.personal.basicSalary || 3000),
      },
      family: form.family,
      academic: [form.academicDegree],
      professional: {
        ...form.professional,
        experienceYears: Number(form.professional.experienceYears || 0),
      },
      training: form.training,
    };

    await createRecord('employees', payload, `Onboarded ${form.personal.fullName} (${newId})`);
    setForm(INITIAL_EMP_FORM);
    setSubTab('directory');
  };

  const toggleShowOnWebsite = async (emp) => {
    await updateRecord(
      'employees',
      emp.id,
      {
        personal: {
          ...emp.personal,
          showOnWebsite: !emp.personal.showOnWebsite,
        },
      },
      `Updated public website profile visibility for ${emp.personal.fullName}`
    );
  };

  const handlePaySalary = async (payrollId) => {
    const res = await apiPost(`/api/payrolls/${payrollId}/pay`);
    setDb((prev) => ({
      ...prev,
      payrolls: res.payrolls,
      expenses: res.expenses,
    }));
    notify(`Salary disbursed & Expense Voucher posted to Accounts!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Employee / Teacher / Staff HR &amp; Payroll
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Complete 5-part HR records: Personal, Family, Academic, Professional, and Skills/Training Information + Payroll.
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
            <Users className="w-4 h-4" /> Directory ({db.employees.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('onboard')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'onboard'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <UserPlus className="w-4 h-4" /> Add Employee (5-Part)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('payroll')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'payroll'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <DollarSign className="w-4 h-4" /> Payroll Sheet
          </button>
        </div>
      </div>

      {/* TAB 1: DIRECTORY */}
      {subTab === 'directory' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-slate-200 flex flex-wrap gap-2 items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Teacher', 'Admin', 'Staff', 'Librarian', 'Accountant', 'Front Desk'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      catFilter === cat
                        ? 'bg-ems-primary text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Emp ID</th>
                  <th className="p-3.5 font-bold text-slate-600">Name &amp; Designation</th>
                  <th className="p-3.5 font-bold text-slate-600">Category / Dept</th>
                  <th className="p-3.5 font-bold text-slate-600">Contact</th>
                  <th className="p-3.5 font-bold text-slate-600">Salary</th>
                  <th className="p-3.5 font-bold text-slate-600">Website Profile</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70">
                    <td className="p-3.5 font-mono font-bold text-ems-primary">{emp.id}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{emp.personal?.fullName}</div>
                      <div className="text-slate-500">{emp.personal?.designation}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-ems-primary-soft text-ems-primary font-bold">
                        {emp.personal?.category}
                      </span>
                      <div className="text-slate-500 mt-0.5">{emp.personal?.department}</div>
                    </td>
                    <td className="p-3.5">
                      <div>{emp.personal?.email}</div>
                      <div className="text-slate-500">{emp.personal?.phone}</div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-800">
                      ${Number(emp.personal?.basicSalary || 0).toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => toggleShowOnWebsite(emp)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          emp.personal?.showOnWebsite
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Globe className="w-3 h-3" />
                        {emp.personal?.showOnWebsite ? 'Shown on Web' : 'Internal Only'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => setSelectedEmp(emp)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-ems-primary hover:text-white font-semibold cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> 5-Part Dossier
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecord('employees', emp.id, `Removed ${emp.id}`)}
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

      {/* TAB 2: 5-PART EMPLOYEE ONBOARDING */}
      {subTab === 'onboard' && (
        <form
          onSubmit={handleAddEmployee}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-6"
        >
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
            {[
              { id: 'personal', label: '1. Personal Info' },
              { id: 'family', label: '2. Family Info' },
              { id: 'academicDegree', label: '3. Academic Info' },
              { id: 'professional', label: '4. Professional Info' },
              { id: 'training', label: '5. Skills / Training' },
            ].map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setFormSection(sec.id)}
                className={`p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  formSection === sec.id
                    ? 'bg-ems-primary text-white border-ems-primary'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          {formSection === 'personal' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  required
                  value={form.personal.fullName}
                  onChange={(e) => updateGroup('personal', 'fullName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                <select
                  value={form.personal.category}
                  onChange={(e) => updateGroup('personal', 'category', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  {['Teacher', 'Staff', 'Admin', 'Librarian', 'Accountant', 'Front Desk'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                <select
                  value={form.personal.designation}
                  onChange={(e) => updateGroup('personal', 'designation', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  {db.designations.map((d) => (
                    <option key={d.id} value={d.title}>
                      {d.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <input
                  value={form.personal.department}
                  onChange={(e) => updateGroup('personal', 'department', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone *</label>
                <input
                  required
                  value={form.personal.phone}
                  onChange={(e) => updateGroup('personal', 'phone', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email *</label>
                <input
                  required
                  type="email"
                  value={form.personal.email}
                  onChange={(e) => updateGroup('personal', 'email', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Basic Monthly Salary ($)</label>
                <input
                  type="number"
                  value={form.personal.basicSalary}
                  onChange={(e) => updateGroup('personal', 'basicSalary', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Short Faculty Bio (For Website)</label>
                <input
                  value={form.personal.bio}
                  onChange={(e) => updateGroup('personal', 'bio', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {formSection === 'family' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Father’s Name</label>
                <input
                  value={form.family.fatherName}
                  onChange={(e) => updateGroup('family', 'fatherName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mother’s Name</label>
                <input
                  value={form.family.motherName}
                  onChange={(e) => updateGroup('family', 'motherName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Spouse Name</label>
                <input
                  value={form.family.spouseName}
                  onChange={(e) => updateGroup('family', 'spouseName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Contact Name</label>
                <input
                  value={form.family.emergencyContactName}
                  onChange={(e) => updateGroup('family', 'emergencyContactName', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Contact Phone</label>
                <input
                  value={form.family.emergencyContactPhone}
                  onChange={(e) => updateGroup('family', 'emergencyContactPhone', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {formSection === 'academicDegree' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Highest Degree Title</label>
                <input
                  value={form.academicDegree.degree}
                  onChange={(e) => updateGroup('academicDegree', 'degree', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">University / Institution</label>
                <input
                  value={form.academicDegree.institution}
                  onChange={(e) => updateGroup('academicDegree', 'institution', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Passing Year</label>
                <input
                  value={form.academicDegree.year}
                  onChange={(e) => updateGroup('academicDegree', 'year', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CGPA / Division</label>
                <input
                  value={form.academicDegree.result}
                  onChange={(e) => updateGroup('academicDegree', 'result', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Major / Specialization</label>
                <input
                  value={form.academicDegree.major}
                  onChange={(e) => updateGroup('academicDegree', 'major', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {formSection === 'professional' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Previous Institution</label>
                <input
                  value={form.professional.previousOrg}
                  onChange={(e) => updateGroup('professional', 'previousOrg', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Years of Experience</label>
                <input
                  type="number"
                  value={form.professional.experienceYears}
                  onChange={(e) => updateGroup('professional', 'experienceYears', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subjects Taught</label>
                <input
                  value={form.professional.subjectsTaught}
                  onChange={(e) => updateGroup('professional', 'subjectsTaught', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Salary Bank A/C</label>
                <input
                  value={form.professional.bankAccount}
                  onChange={(e) => updateGroup('professional', 'bankAccount', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          {formSection === 'training' && (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pedagogical / Technical Trainings</label>
                <input
                  value={form.training.trainings}
                  onChange={(e) => updateGroup('training', 'trainings', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Licenses &amp; Certifications</label>
                <input
                  value={form.training.certifications}
                  onChange={(e) => updateGroup('training', 'certifications', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ICT &amp; Lab Skills</label>
                <input
                  value={form.training.ictSkills}
                  onChange={(e) => updateGroup('training', 'ictSkills', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Languages Spoken</label>
                <input
                  value={form.training.languages}
                  onChange={(e) => updateGroup('training', 'languages', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-slate-200">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold cursor-pointer"
            >
              Save 5-Part Employee Record
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: PAYROLL MANAGEMENT */}
      {subTab === 'payroll' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-sm text-slate-900">
              Payroll &amp; Salary Disbursement Ledger
            </h2>
            <p className="text-xs text-slate-500">
              Disbursing a pending salary automatically posts a Faculty &amp; Staff Payroll Expense Voucher in Accounts!
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Month</th>
                  <th className="p-3.5 font-bold text-slate-600">Employee</th>
                  <th className="p-3.5 font-bold text-slate-600">Basic</th>
                  <th className="p-3.5 font-bold text-slate-600">Allowance</th>
                  <th className="p-3.5 font-bold text-slate-600">Deduction</th>
                  <th className="p-3.5 font-bold text-slate-600">Net Salary</th>
                  <th className="p-3.5 font-bold text-slate-600">Status</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(db.payrolls || []).map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 font-semibold">{p.month}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{p.employeeName}</div>
                      <div className="text-slate-500">{p.designation}</div>
                    </td>
                    <td className="p-3.5">${p.basicSalary.toLocaleString()}</td>
                    <td className="p-3.5 text-emerald-600">+${p.allowance}</td>
                    <td className="p-3.5 text-rose-600">-${p.deduction}</td>
                    <td className="p-3.5 font-extrabold text-slate-900">
                      ${p.netSalary.toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          p.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {p.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => handlePaySalary(p.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Pay Salary
                        </button>
                      ) : (
                        <span className="text-slate-400">Paid {p.paidDate}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5-Part Employee Dossier Modal */}
      <Modal
        open={Boolean(selectedEmp)}
        onClose={() => setSelectedEmp(null)}
        title={`Employee HR Dossier — ${selectedEmp?.personal?.fullName || ''}`}
        subtitle={`${selectedEmp?.id || ''} • ${selectedEmp?.personal?.designation || ''}`}
        printable
      >
        {selectedEmp && (
          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold uppercase text-ems-primary">1. Personal Information</div>
              <div><strong>Category:</strong> {selectedEmp.personal.category}</div>
              <div><strong>Department:</strong> {selectedEmp.personal.department}</div>
              <div><strong>Email:</strong> {selectedEmp.personal.email}</div>
              <div><strong>Phone:</strong> {selectedEmp.personal.phone}</div>
              <div><strong>Joining Date:</strong> {selectedEmp.personal.joiningDate}</div>
              <div><strong>Basic Salary:</strong> ${selectedEmp.personal.basicSalary}</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold uppercase text-ems-primary">2. Family Information</div>
              <div><strong>Father:</strong> {selectedEmp.family?.fatherName}</div>
              <div><strong>Mother:</strong> {selectedEmp.family?.motherName}</div>
              <div><strong>Spouse:</strong> {selectedEmp.family?.spouseName}</div>
              <div><strong>Dependents:</strong> {selectedEmp.family?.dependents}</div>
              <div><strong>Emergency Contact:</strong> {selectedEmp.family?.emergencyContactName} ({selectedEmp.family?.emergencyContactPhone})</div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold uppercase text-ems-primary">3. Academic Information</div>
              {(selectedEmp.academic || []).map((a, idx) => (
                <div key={idx} className="pb-1">
                  <strong>{a.degree}</strong> — {a.institution} ({a.year}, {a.result})
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold uppercase text-ems-primary">4. Professional Information</div>
              <div><strong>Previous Org:</strong> {selectedEmp.professional?.previousOrg}</div>
              <div><strong>Experience:</strong> {selectedEmp.professional?.experienceYears} Years</div>
              <div><strong>Subjects:</strong> {selectedEmp.professional?.subjectsTaught}</div>
              <div><strong>Bank A/C:</strong> {selectedEmp.professional?.bankAccount}</div>
            </div>

            <div className="sm:col-span-2 p-4 rounded-xl border border-slate-200 space-y-1.5">
              <div className="font-bold uppercase text-ems-primary">5. Skills / Training Information</div>
              <div><strong>Trainings:</strong> {selectedEmp.training?.trainings}</div>
              <div><strong>Certifications:</strong> {selectedEmp.training?.certifications}</div>
              <div><strong>ICT Skills:</strong> {selectedEmp.training?.ictSkills}</div>
              <div><strong>Languages:</strong> {selectedEmp.training?.languages}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
