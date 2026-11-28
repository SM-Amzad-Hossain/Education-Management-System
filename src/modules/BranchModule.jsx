import React, { useState } from 'react';
import {
  GitBranch,
  Building2,
  Plus,
  Copy,
  ArrowRightLeft,
  Users,
  Briefcase,
  DollarSign,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

const EMPTY_BRANCH = {
  code: '',
  name: '',
  type: 'Regional Campus',
  branchHead: '',
  phone: '',
  email: '',
  address: '',
  capacity: 400,
  established: '2026',
  sharedCurriculum: true,
  status: 'Active',
};

export default function BranchModule() {
  const {
    db,
    activeBranch,
    setActiveBranch,
    defaultBranchName,
    createRecord,
    deleteRecord,
    transferAcrossBranches,
    activeRole,
    notify,
  } = useApp();

  const branches = db.branches || [];
  const transfers = db.branchTransfers || [];

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_BRANCH);

  // Inter-Branch Transfer Form
  const [transferForm, setTransferForm] = useState({
    entityType: 'Student',
    entityId: db.students?.[0]?.id || '',
    toBranch: branches[1]?.name || branches[0]?.name || '',
    reason: 'Promoted / Relocated to Partner School Branch',
  });

  const handleOpenNew = () => {
    setForm({
      ...EMPTY_BRANCH,
      code: `GIA-BR-0${branches.length + 1}`,
    });
    setShowModal(true);
  };

  const handleCloneBranch = (branch) => {
    setForm({
      code: `${branch.code}-COPY`,
      name: `${branch.name.replace(' (HQ)', '')} — Wing II`,
      type: branch.type,
      branchHead: branch.branchHead,
      phone: branch.phone,
      email: branch.email,
      address: branch.address,
      capacity: branch.capacity,
      established: '2026',
      sharedCurriculum: true,
      status: 'Active',
    });
    setShowModal(true);
  };

  const handleSaveBranch = async (e) => {
    e.preventDefault();
    await createRecord(
      'branches',
      { ...form, capacity: Number(form.capacity) || 350 },
      `Created school branch: ${form.name}`
    );
    setShowModal(false);
  };

  const handleTransferSubmit = async (e) => {
    e.preventDefault();
    if (!transferForm.entityId || !transferForm.toBranch) return;
    await transferAcrossBranches({
      ...transferForm,
      approvedBy: activeRole,
    });
  };

  const getBranchStats = (branchName) => {
    const students = db.students.filter(
      (s) => (s.branchName || defaultBranchName) === branchName
    );
    const employees = db.employees.filter(
      (e) => (e.branchName || defaultBranchName) === branchName
    );
    const income = db.incomes
      .filter((i) => (i.branchName || defaultBranchName) === branchName)
      .reduce((s, r) => s + Number(r.amount || 0), 0);
    const expense = db.expenses
      .filter((e) => (e.branchName || defaultBranchName) === branchName)
      .reduce((s, r) => s + Number(r.amount || 0), 0);

    return {
      studentCount: students.length,
      employeeCount: employees.length,
      income,
      expense,
      surplus: income - expense,
    };
  };

  const entityOptions =
    transferForm.entityType === 'Student' ? db.students : db.employees;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
            <GitBranch className="w-3.5 h-3.5" /> Multi-Branch / Multi-Campus Architecture
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Operate Multiple School Branches in One Unified EMS
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Reuse the exact same Academic Classes ({db.classes.length}), Subjects ({db.subjects.length}),
            Grading Rules, Fee Heads, 12 Themes, and 35+ Languages across unlimited campuses — while keeping
            student admissions, staff, accounts, and KPIs filterable per branch or consolidated at HQ.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {activeBranch !== 'All' && (
            <button
              type="button"
              onClick={() => {
                setActiveBranch('All');
                notify('Switched to All Branches (Consolidated HQ View)');
              }}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
            >
              View All Consolidated ({branches.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add New School Branch
          </button>
        </div>
      </div>

      {/* Shared Multi-Branch Resource Reuse Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Active School Branches</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{branches.length} Campuses</div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">
            Active Filter: {activeBranch === 'All' ? 'All Consolidated' : activeBranch}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Shared Academic Setup</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {db.classes.length} Classes • {db.subjects.length} Subjects
          </div>
          <div className="text-[11px] text-indigo-600 font-semibold mt-1">
            Reused seamlessly across all branches
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Total Campus Seat Capacity</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {branches.reduce((s, b) => s + Number(b.capacity || 0), 0).toLocaleString()} Seats
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {db.students.length} enrolled sample records active
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-500">Inter-Branch Transfers</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{transfers.length} Logged</div>
          <div className="text-[11px] text-amber-600 font-semibold mt-1">
            Zero-reentry student &amp; teacher mobility
          </div>
        </div>
      </div>

      {/* Branch Cards Grid */}
      <div className="grid lg:grid-cols-3 gap-5">
        {branches.map((branch) => {
          const stats = getBranchStats(branch.name);
          const isSelected = activeBranch === branch.name;

          return (
            <div
              key={branch.id}
              className={`bg-white rounded-2xl border-2 p-5 flex flex-col justify-between transition shadow-xs ${
                isSelected
                  ? 'border-ems-primary ring-2 ring-indigo-500/15'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-ems-primary-soft text-ems-primary text-[11px] font-bold">
                      {branch.code} • {branch.type}
                    </span>
                    <h3 className="font-extrabold text-slate-900 text-base mt-1.5">
                      {branch.name}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    {branch.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 mb-4">
                  <div className="font-semibold text-slate-800">
                    Campus Head: {branch.branchHead}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{branch.address}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400" /> {branch.phone}
                    </span>
                    <span className="inline-flex items-center gap-1 truncate">
                      <Mail className="w-3 h-3 text-slate-400" /> {branch.email}
                    </span>
                  </div>
                </div>

                {/* Live Branch Metrics */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50 rounded-xl p-3 border border-slate-100 text-center mb-4">
                  <div>
                    <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <Users className="w-3 h-3" /> Students
                    </div>
                    <div className="font-extrabold text-slate-900 text-sm mt-0.5">
                      {stats.studentCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <Briefcase className="w-3 h-3" /> Staff
                    </div>
                    <div className="font-extrabold text-slate-900 text-sm mt-0.5">
                      {stats.employeeCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 flex items-center justify-center gap-1">
                      <DollarSign className="w-3 h-3" /> Surplus
                    </div>
                    <div
                      className={`font-extrabold text-sm mt-0.5 ${
                        stats.surplus >= 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      ${stats.surplus.toLocaleString()}
                    </div>
                  </div>
                </div>

                {branch.sharedCurriculum && (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50/70 px-3 py-1.5 rounded-lg mb-4 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Synced with Master Classes, Grading &amp; Fee Structure
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBranch(isSelected ? 'All' : branch.name);
                    notify(
                      isSelected
                        ? 'Switched back to All Branches (Consolidated)'
                        : `Scoped ERP Portal to ${branch.name}`
                    );
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white'
                      : 'bg-ems-primary text-white hover:bg-ems-primary-hover'
                  }`}
                >
                  {isSelected ? '✓ Active Branch Scope' : 'Switch to This Branch'}
                </button>
                <button
                  type="button"
                  title="Reuse / Clone Branch Template"
                  onClick={() => handleCloneBranch(branch)}
                  className="inline-flex items-center gap-1 py-2 px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Reuse
                </button>
                {branches.length > 1 && (
                  <button
                    type="button"
                    title="Remove Branch"
                    onClick={() =>
                      deleteRecord('branches', branch.id, `Removed branch ${branch.name}`)
                    }
                    className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Inter-Branch Student & Employee Mobility + Consolidated Matrix */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Transfer Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-1">
            <ArrowRightLeft className="w-5 h-5 text-ems-primary" />
            <h2 className="font-bold text-slate-900 text-base">
              Inter-Branch Student &amp; Staff Transfer
            </h2>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Move a student or faculty member between school branches instantaneously without re-entering their 4-part admission or 5-part HR records.
          </p>

          <form onSubmit={handleTransferSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Record Type</label>
              <select
                value={transferForm.entityType}
                onChange={(e) => {
                  const nextType = e.target.value;
                  const firstId =
                    nextType === 'Student'
                      ? db.students?.[0]?.id || ''
                      : db.employees?.[0]?.id || '';
                  setTransferForm({ ...transferForm, entityType: nextType, entityId: firstId });
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                <option value="Student">Student Enrollment Record</option>
                <option value="Employee">Teacher / Employee Record</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Select {transferForm.entityType}
              </label>
              <select
                value={transferForm.entityId}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, entityId: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
              >
                {entityOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.personal.fullName} ({item.id}) — Current:{' '}
                    {item.branchName || defaultBranchName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Destination School Branch
              </label>
              <select
                value={transferForm.toBranch}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, toBranch: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.code} — {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Transfer Reason / Remarks
              </label>
              <input
                required
                value={transferForm.reason}
                onChange={(e) =>
                  setTransferForm({ ...transferForm, reason: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white font-bold cursor-pointer"
            >
              Execute Inter-Branch Transfer
            </button>
          </form>
        </div>

        {/* Transfer Audit Log & Consolidated Financial Table */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2 mb-3">
              <Building2 className="w-5 h-5 text-ems-primary" /> Consolidated Multi-Branch Financial Matrix
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-left text-slate-500 border-b border-slate-200">
                    <th className="py-2.5 px-3">Branch</th>
                    <th className="py-2.5 px-3">Students</th>
                    <th className="py-2.5 px-3">Income</th>
                    <th className="py-2.5 px-3">Expense</th>
                    <th className="py-2.5 px-3">Net Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {branches.map((b) => {
                    const st = getBranchStats(b.name);
                    return (
                      <tr key={b.id}>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{b.name}</td>
                        <td className="py-2.5 px-3">{st.studentCount}</td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-700">
                          ${st.income.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-rose-600">
                          ${st.expense.toLocaleString()}
                        </td>
                        <td className="py-2.5 px-3 font-extrabold text-slate-900">
                          ${st.surplus.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2.5">
              Recent Cross-Branch Transfer Log
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {transfers.map((trf) => (
                <div
                  key={trf.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{trf.entityName}</span>{' '}
                    <span className="text-slate-500">({trf.entityType})</span>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {trf.fromBranch} → <strong className="text-ems-primary">{trf.toBranch}</strong>
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <div>{trf.date}</div>
                    <div>{trf.reason}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Clone Branch Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Create or Reuse School Branch Setup"
        subtitle="Add a new campus to operate on the same unified EMS database & curriculum"
      >
        <form onSubmit={handleSaveBranch} className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Branch Code *</label>
            <input
              required
              placeholder="e.g., GIA-ARL-04"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Campus Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            >
              <option>Main Headquarters</option>
              <option>Regional Campus</option>
              <option>Regional STEM Campus</option>
              <option>Junior &amp; Middle Campus</option>
              <option>International / Online Wing</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Branch / Campus Name *</label>
            <input
              required
              placeholder="e.g., Arlington Metro Academic Branch"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Branch Head / Principal *</label>
            <input
              required
              placeholder="e.g., Prof. Sarah Jenkins"
              value={form.branchHead}
              onChange={(e) => setForm({ ...form, branchHead: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Seat Capacity</label>
            <input
              type="number"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Branch Phone *</label>
            <input
              required
              placeholder="+1 (703) 555-0310"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Branch Email *</label>
            <input
              required
              type="email"
              placeholder="arlington@greenfieldacademy.edu"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Campus Street Address *</label>
            <input
              required
              placeholder="Full street address, city, state"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-semibold">
            <input
              type="checkbox"
              checked={form.sharedCurriculum}
              onChange={(e) => setForm({ ...form, sharedCurriculum: e.target.checked })}
            />
            Reuse Master Classes, Sections, Subjects, Grading &amp; Fee Heads for this Branch
          </label>

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-ems-primary text-white font-bold hover:bg-ems-primary-hover cursor-pointer"
            >
              Save &amp; Activate School Branch
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
