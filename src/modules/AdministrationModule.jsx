import React, { useState } from 'react';
import { Plus, Trash2, Check, ShieldAlert, Grid } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ADMIN_TABS = [
  { id: 'userGroups', label: '1. User Group Setup' },
  { id: 'users', label: '2. System User Setup' },
  { id: 'authorization', label: '3. User Authorization' },
  { id: 'classes', label: '4. Class Setup' },
  { id: 'sections', label: '5. Section Setup' },
  { id: 'studentGroups', label: '6. Student Group Setup' },
  { id: 'subjects', label: '7. Subject Setup' },
  { id: 'designations', label: '8. Staff Designation Setup' },
  { id: 'routines', label: '9. Student Routine Setup' },
  { id: 'halls', label: '10. Student Hall Setup' },
  { id: 'seatPlans', label: '11. Student Seat Setup' },
];

const MODULE_KEYS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'administration', label: 'Administration' },
  { key: 'students', label: 'Student Admission' },
  { key: 'employees', label: 'Teacher / Staff HR' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'results', label: 'Exam & Result' },
  { key: 'accounts', label: 'Accounts & Fees' },
  { key: 'reports', label: '14 Reports' },
  { key: 'sms', label: 'Parent SMS' },
  { key: 'operations', label: 'Library / Docs' },
  { key: 'cms', label: 'Website CMS' },
];

const SCHEMA_CONFIG = {
  userGroups: {
    title: 'System User Group Setup',
    fields: [
      { name: 'name', label: 'Group Name', placeholder: 'e.g., Vice Principal' },
      { name: 'code', label: 'Group Code', placeholder: 'e.g., VICE_PRINCIPAL' },
      { name: 'description', label: 'Access Scope Description', placeholder: 'Describe group responsibilities' },
    ],
  },
  users: {
    title: 'System User Setup',
    fields: [
      { name: 'username', label: 'Username', placeholder: 'e.g., teacher.alex' },
      { name: 'fullName', label: 'Full Name', placeholder: 'e.g., Alex Morgan' },
      { name: 'email', label: 'Email', placeholder: 'alex@greenfieldacademy.edu' },
      { name: 'group', label: 'User Group', type: 'select', optionsFrom: 'userGroups', optionKey: 'name' },
      { name: 'status', label: 'Status', type: 'select', staticOptions: ['Active', 'Suspended'] },
    ],
  },
  classes: {
    title: 'Class Setup',
    fields: [
      { name: 'name', label: 'Class Name', placeholder: 'e.g., Class 11' },
      { name: 'numericValue', label: 'Numeric Code', type: 'number', placeholder: '11' },
      { name: 'monthlyTuition', label: 'Monthly Tuition ($)', type: 'number', placeholder: '190' },
      { name: 'admissionFee', label: 'Admission Fee ($)', type: 'number', placeholder: '350' },
      { name: 'examFee', label: 'Exam Fee ($)', type: 'number', placeholder: '70' },
      { name: 'capacity', label: 'Seat Capacity', type: 'number', placeholder: '80' },
    ],
  },
  sections: {
    title: 'Section Setup',
    fields: [
      { name: 'name', label: 'Section Name', placeholder: 'e.g., Section C' },
      { name: 'className', label: 'Class', type: 'select', optionsFrom: 'classes', optionKey: 'name' },
      { name: 'roomNo', label: 'Classroom No', placeholder: 'Room 304' },
      { name: 'classTeacher', label: 'Class Teacher', placeholder: 'Dr. Farhana Rahman' },
      { name: 'capacity', label: 'Section Capacity', type: 'number', placeholder: '40' },
    ],
  },
  studentGroups: {
    title: 'Student Group Setup',
    fields: [
      { name: 'name', label: 'Student Group Name', placeholder: 'e.g., Pre-Engineering' },
      { name: 'code', label: 'Code', placeholder: 'ENG' },
      { name: 'applicableClasses', label: 'Applicable Classes', placeholder: 'Class 9, Class 10' },
      { name: 'description', label: 'Curriculum Track', placeholder: 'Specialized academic stream' },
    ],
  },
  subjects: {
    title: 'Subject Setup',
    fields: [
      { name: 'code', label: 'Subject Code', placeholder: 'BIO-106' },
      { name: 'name', label: 'Subject Name', placeholder: 'Biology' },
      { name: 'className', label: 'Class', type: 'select', optionsFrom: 'classes', optionKey: 'name' },
      { name: 'group', label: 'Group', placeholder: 'Science' },
      { name: 'writtenMax', label: 'Written Max', type: 'number', placeholder: '50' },
      { name: 'mcqMax', label: 'MCQ Max', type: 'number', placeholder: '25' },
      { name: 'practicalMax', label: 'Practical Max', type: 'number', placeholder: '25' },
      { name: 'fullMarks', label: 'Full Marks', type: 'number', placeholder: '100' },
      { name: 'passMarks', label: 'Pass Marks', type: 'number', placeholder: '33' },
    ],
  },
  designations: {
    title: 'Staff / Employee Designation Setup',
    fields: [
      { name: 'title', label: 'Designation Title', placeholder: 'e.g., Vice Principal' },
      { name: 'category', label: 'Category', type: 'select', staticOptions: ['Administration', 'Faculty', 'Academic Support', 'Finance', 'Staff'] },
      { name: 'grade', label: 'Pay Grade', placeholder: 'Grade-2' },
      { name: 'basePayScale', label: 'Salary Scale', placeholder: '$4,200 - $5,200' },
    ],
  },
  routines: {
    title: 'Student Routine Setup',
    fields: [
      { name: 'className', label: 'Class', type: 'select', optionsFrom: 'classes', optionKey: 'name' },
      { name: 'section', label: 'Section', staticOptions: ['Section A', 'Section B', 'Section C'], type: 'select' },
      { name: 'day', label: 'Day of Week', type: 'select', staticOptions: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
      { name: 'period', label: 'Period / Time Slot', placeholder: '3rd (10:30 - 11:20)' },
      { name: 'subject', label: 'Subject', type: 'select', optionsFrom: 'subjects', optionKey: 'name' },
      { name: 'teacher', label: 'Assigned Teacher', placeholder: 'Dr. Farhana Rahman' },
      { name: 'room', label: 'Room / Lab', placeholder: 'Room 301' },
    ],
  },
  halls: {
    title: 'Student Hall Setup (Exam & Residence Halls)',
    fields: [
      { name: 'name', label: 'Hall Name', placeholder: 'Curie Science Hall C' },
      { name: 'type', label: 'Hall Type', type: 'select', staticOptions: ['Exam Hall', 'Exam & Assembly Hall', 'Student Residence / Hostel'] },
      { name: 'building', label: 'Building / Wing', placeholder: 'West Wing - 1st Floor' },
      { name: 'totalRows', label: 'Rows', type: 'number', placeholder: '6' },
      { name: 'colsPerRow', label: 'Seats per Row', type: 'number', placeholder: '6' },
      { name: 'capacity', label: 'Total Seat Capacity', type: 'number', placeholder: '36' },
      { name: 'supervisor', label: 'Hall Supervisor', placeholder: 'Mr. Tariqul Islam' },
    ],
  },
  seatPlans: {
    title: 'Student Seat Setup (Exam & Hall Seat Allocation)',
    fields: [
      { name: 'examName', label: 'Exam Name', type: 'select', optionsFrom: 'exams', optionKey: 'name' },
      { name: 'studentName', label: 'Student Name', placeholder: 'Anika Tabassum' },
      { name: 'rollNo', label: 'Roll No', placeholder: '801' },
      { name: 'className', label: 'Class', type: 'select', optionsFrom: 'classes', optionKey: 'name' },
      { name: 'hallName', label: 'Hall', type: 'select', optionsFrom: 'halls', optionKey: 'name' },
      { name: 'roomNo', label: 'Room Code', placeholder: 'Hall-A1' },
      { name: 'rowNo', label: 'Row', placeholder: 'Row 3' },
      { name: 'colNo', label: 'Column', placeholder: 'Col 1' },
      { name: 'seatLabel', label: 'Seat Tag', placeholder: 'A1-R3C1' },
    ],
  },
};

export default function AdministrationModule() {
  const { db, setDb, createRecord, deleteRecord, apiPut, notify } = useApp();
  const [activeTab, setActiveTab] = useState('userGroups');
  const [formState, setFormState] = useState({});

  if (!db) return null;

  const handleTogglePermission = async (roleName, modKey) => {
    if (roleName === 'Super Admin' && modKey === 'administration') {
      notify('Super Admin must retain Administration access', 'info');
      return;
    }
    const nextAuth = {
      ...db.authorizations,
      [roleName]: {
        ...(db.authorizations[roleName] || {}),
        [modKey]: !db.authorizations?.[roleName]?.[modKey],
      },
    };
    const saved = await apiPut('/api/authorizations', nextAuth);
    setDb((prev) => ({ ...prev, authorizations: saved }));
    notify(`Updated ${roleName} → ${modKey} permission`);
  };

  const currentConfig = SCHEMA_CONFIG[activeTab];

  const handleAddRecord = async (e) => {
    e.preventDefault();
    const payload = {};
    for (const f of currentConfig.fields) {
      let val = formState[f.name];
      if (val === undefined || val === '') {
        if (f.staticOptions) val = f.staticOptions[0];
        else if (f.optionsFrom) val = db[f.optionsFrom]?.[0]?.[f.optionKey] || '';
        else val = '';
      }
      payload[f.name] = f.type === 'number' ? Number(val || 0) : val;
    }
    if (activeTab === 'userGroups') payload.active = true;
    if (activeTab === 'users') payload.lastLogin = 'Never';
    if (activeTab === 'classes') payload.status = 'Active';

    await createRecord(activeTab, payload, `Added new item to ${currentConfig.title}`);
    setFormState({});
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Administration Module</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Configure all 11 foundational institutional setups: User Groups, Users, Authorization Matrix, Classes, Sections, Groups, Subjects, Designations, Routines, Halls &amp; Seats.
        </p>
      </div>

      {/* 11 Sub-module Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
        {ADMIN_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setFormState({});
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-ems-primary text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 3: Interactive Role × Module Authorization Matrix */}
      {activeTab === 'authorization' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                System User Authorization Setup (9 Roles × 11 Modules)
              </h2>
              <p className="text-xs text-slate-500">
                Click any cell to grant or revoke live module access for each of the 9 user types.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              <ShieldAlert className="w-3.5 h-3.5" /> Live RBAC Enforcement
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200">
                  <th className="text-left p-3 font-bold text-slate-700">User Group / Role</th>
                  {MODULE_KEYS.map((m) => (
                    <th key={m.key} className="p-2.5 text-center font-bold text-slate-700">
                      {m.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Object.keys(db.authorizations || {}).map((roleName) => (
                  <tr key={roleName} className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900 whitespace-nowrap">{roleName}</td>
                    {MODULE_KEYS.map((m) => {
                      const allowed = Boolean(db.authorizations?.[roleName]?.[m.key]);
                      return (
                        <td key={m.key} className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleTogglePermission(roleName, m.key)}
                            className={`w-7 h-7 rounded-lg inline-flex items-center justify-center font-bold transition cursor-pointer ${
                              allowed
                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                            }`}
                            title={`${roleName}: Toggle ${m.label}`}
                          >
                            {allowed ? <Check className="w-4 h-4" /> : '—'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Generic Schema-Driven Setup Builder + Data Table */
        <div className="space-y-6">
          <form
            onSubmit={handleAddRecord}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">Add New — {currentConfig.title}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {currentConfig.fields.map((field) => {
                const options = field.staticOptions
                  ? field.staticOptions
                  : field.optionsFrom
                  ? (db[field.optionsFrom] || []).map((o) => o[field.optionKey])
                  : null;
                return (
                  <div key={field.name}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {field.label}
                    </label>
                    {options ? (
                      <select
                        value={formState[field.name] ?? options[0] ?? ''}
                        onChange={(e) =>
                          setFormState({ ...formState, [field.name]: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        {options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        required
                        type={field.type || 'text'}
                        placeholder={field.placeholder || ''}
                        value={formState[field.name] || ''}
                        onChange={(e) =>
                          setFormState({ ...formState, [field.name]: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Save Setup Entry
              </button>
            </div>
          </form>

          {/* Visual Hall Seating Grid when on Tab 11 (Student Seat Setup) */}
          {activeTab === 'seatPlans' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Grid className="w-4 h-4 text-ems-primary" />
                Visual Exam Hall Seat Map Preview
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                {(db.seatPlans || []).map((sp) => (
                  <div
                    key={sp.id}
                    className="p-3 rounded-xl bg-ems-primary-soft/60 border border-ems-primary-soft flex items-center justify-between"
                  >
                    <div>
                      <div className="text-[11px] font-bold text-ems-primary">{sp.seatLabel}</div>
                      <div className="text-xs font-bold text-slate-900">{sp.studentName}</div>
                      <div className="text-[11px] text-slate-500">
                        Roll {sp.rollNo} • {sp.className}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white text-[10px] font-semibold text-slate-600 border border-slate-200">
                      {sp.rowNo}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Records Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">
                Configured Records ({(db[activeTab] || []).length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left">
                    <th className="p-3.5 font-bold text-slate-600">ID</th>
                    {currentConfig.fields.map((f) => (
                      <th key={f.name} className="p-3.5 font-bold text-slate-600">
                        {f.label}
                      </th>
                    ))}
                    <th className="p-3.5 text-right font-bold text-slate-600">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(db[activeTab] || []).map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="p-3.5 font-mono font-semibold text-slate-500">{row.id}</td>
                      {currentConfig.fields.map((f) => (
                        <td key={f.name} className="p-3.5 text-slate-800 font-medium">
                          {String(row[f.name] ?? '—')}
                        </td>
                      ))}
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            deleteRecord(activeTab, row.id, `Removed ${row.id}`)
                          }
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
