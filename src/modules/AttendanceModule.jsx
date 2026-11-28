import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  UserCheck,
  CalendarOff,
  FileClock,
  Send,
  Check,
  X,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AttendanceModule() {
  const { db, setDb, activeRole, createRecord, updateRecord, deleteRecord, apiPost, notify } =
    useApp();
  const [subTab, setSubTab] = useState('studentAtt');

  // Student Attendance state
  const [attDate, setAttDate] = useState('2026-11-28');
  const [attClass, setAttClass] = useState('Class 10');
  const [attSection, setAttSection] = useState('Section A');
  const [sendAbsentSms, setSendAbsentSms] = useState(true);
  const [rosterMap, setRosterMap] = useState({});

  // Staff Attendance state
  const [staffDate, setStaffDate] = useState('2026-11-28');
  const [staffMap, setStaffMap] = useState({});

  // Leave form
  const [leaveForm, setLeaveForm] = useState({
    applicantName: '',
    applicantRole: 'Student',
    leaveType: 'Medical Leave',
    startDate: '2026-12-01',
    endDate: '2026-12-02',
    days: 2,
    reason: '',
  });

  // Holiday form
  const [holForm, setHolForm] = useState({
    title: '',
    startDate: '2026-12-24',
    endDate: '2026-12-25',
    type: 'Academic Vacation',
    description: '',
  });

  const classStudents = (db?.students || []).filter(
    (s) => s.personal?.className === attClass && s.personal?.section === attSection
  );

  useEffect(() => {
    if (!db) return;
    const next = {};
    for (const s of classStudents) {
      const existing = db.studentAttendance.find(
        (a) => a.date === attDate && a.studentId === s.id
      );
      next[s.id] = {
        status: existing?.status || 'Present',
        remarks: existing?.remarks || '',
      };
    }
    setRosterMap(next);
  }, [db, attDate, attClass, attSection]);

  useEffect(() => {
    if (!db) return;
    const next = {};
    for (const emp of db.employees) {
      const existing = db.staffAttendance.find(
        (a) => a.date === staffDate && a.employeeId === emp.id
      );
      next[emp.id] = {
        status: existing?.status || 'Present',
        checkIn: existing?.checkIn || '08:00 AM',
        checkOut: existing?.checkOut || '04:00 PM',
        remarks: existing?.remarks || '',
      };
    }
    setStaffMap(next);
  }, [db, staffDate]);

  if (!db) return null;

  const holidayOnSelectedDate = db.holidays.find(
    (h) => attDate >= h.startDate && attDate <= h.endDate
  );

  const handleSaveStudentAttendance = async () => {
    const records = classStudents.map((s) => ({
      studentId: s.id,
      studentName: s.personal.fullName,
      rollNo: s.rollNo,
      className: attClass,
      section: attSection,
      status: rosterMap[s.id]?.status || 'Present',
      remarks: rosterMap[s.id]?.remarks || '',
    }));

    const res = await apiPost('/api/attendance/students/bulk', {
      date: attDate,
      records,
      sendAbsentSms,
    });
    setDb((prev) => ({
      ...prev,
      studentAttendance: res.studentAttendance,
      smsLogs: res.smsLogs,
      schoolInfo: res.schoolInfo,
    }));
    notify(
      `Saved ${res.saved} student attendance records${
        res.smsSentCount > 0 ? ` + Dispatched ${res.smsSentCount} Absent SMS Alert(s)!` : '!'
      }`
    );
  };

  const handleSaveStaffAttendance = async () => {
    const records = db.employees.map((emp) => ({
      employeeId: emp.id,
      employeeName: emp.personal.fullName,
      category: emp.personal.category,
      designation: emp.personal.designation,
      status: staffMap[emp.id]?.status || 'Present',
      checkIn: staffMap[emp.id]?.checkIn || '08:00 AM',
      checkOut: staffMap[emp.id]?.checkOut || '04:00 PM',
      remarks: staffMap[emp.id]?.remarks || '',
    }));
    const res = await apiPost('/api/attendance/staff/bulk', {
      date: staffDate,
      records,
    });
    setDb((prev) => ({ ...prev, staffAttendance: res.staffAttendance }));
    notify(`Saved daily attendance for ${res.saved} teachers & staff!`);
  };

  const handleCreateLeave = async (e) => {
    e.preventDefault();
    await createRecord(
      'leaves',
      {
        ...leaveForm,
        days: Number(leaveForm.days || 1),
        status: 'Pending',
        appliedOn: '2026-11-28',
      },
      'Leave application submitted!'
    );
    setLeaveForm({ ...leaveForm, applicantName: '', reason: '' });
  };

  const handleCreateHoliday = async (e) => {
    e.preventDefault();
    await createRecord('holidays', holForm, `Added holiday: ${holForm.title}`);
    setHolForm({ ...holForm, title: '', description: '' });
  };

  const canEditAttendance = !['Student', 'Guardian', 'Staff'].includes(activeRole);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Digital Attendance System</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Trouble-free Student Attendance, Teacher / Staff Attendance, Leave Management &amp; Holiday Calendar Setup.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'studentAtt', label: '1. Student Attendance', icon: CalendarCheck },
            { id: 'staffAtt', label: '2. Teacher / Staff Attendance', icon: UserCheck },
            { id: 'leaves', label: '3. Leave Management', icon: FileClock },
            { id: 'holidays', label: '4. Holiday Setup', icon: CalendarOff },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-ems-primary text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. STUDENT ATTENDANCE */}
      {subTab === 'studentAtt' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Attendance Date</label>
                <input
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                <select
                  value={attClass}
                  onChange={(e) => setAttClass(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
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
                  value={attSection}
                  onChange={(e) => setAttSection(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option>Section A</option>
                  <option>Section B</option>
                </select>
              </div>
            </div>

            {canEditAttendance && (
              <button
                type="button"
                onClick={() => {
                  const allP = {};
                  classStudents.forEach((s) => {
                    allP[s.id] = { status: 'Present', remarks: 'On time' };
                  });
                  setRosterMap(allP);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Mark All Present
              </button>
            )}
          </div>

          {holidayOnSelectedDate && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
              Holiday Notice: <strong>{holidayOnSelectedDate.title}</strong> ({holidayOnSelectedDate.description}) falls on {attDate}.
            </div>
          )}

          {classStudents.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No students enrolled in {attClass} — {attSection}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-left">
                    <th className="p-3 font-bold text-slate-600">Roll</th>
                    <th className="p-3 font-bold text-slate-600">Student Name</th>
                    <th className="p-3 font-bold text-slate-600">Guardian SMS Number</th>
                    <th className="p-3 font-bold text-slate-600">Attendance Status</th>
                    <th className="p-3 font-bold text-slate-600">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classStudents.map((stu) => {
                    const cur = rosterMap[stu.id]?.status || 'Present';
                    return (
                      <tr key={stu.id}>
                        <td className="p-3 font-mono font-bold">#{stu.rollNo}</td>
                        <td className="p-3 font-bold text-slate-900">{stu.personal.fullName}</td>
                        <td className="p-3 text-slate-500">{stu.guardian?.smsNumber}</td>
                        <td className="p-3">
                          <div className="inline-flex gap-1">
                            {['Present', 'Absent', 'Late', 'Leave'].map((st) => {
                              const active = cur === st;
                              const colors = {
                                Present: 'bg-emerald-600 text-white',
                                Absent: 'bg-rose-600 text-white',
                                Late: 'bg-amber-500 text-white',
                                Leave: 'bg-sky-600 text-white',
                              };
                              return (
                                <button
                                  key={st}
                                  type="button"
                                  disabled={!canEditAttendance}
                                  onClick={() =>
                                    setRosterMap({
                                      ...rosterMap,
                                      [stu.id]: { ...rosterMap[stu.id], status: st },
                                    })
                                  }
                                  className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                                    active
                                      ? colors[st]
                                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  }`}
                                >
                                  {st}
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="p-3">
                          <input
                            disabled={!canEditAttendance}
                            value={rosterMap[stu.id]?.remarks || ''}
                            onChange={(e) =>
                              setRosterMap({
                                ...rosterMap,
                                [stu.id]: { ...rosterMap[stu.id], remarks: e.target.value },
                              })
                            }
                            placeholder="Optional note"
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 w-full text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {canEditAttendance && classStudents.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={sendAbsentSms}
                  onChange={(e) => setSendAbsentSms(e.target.checked)}
                />
                Auto-send “Student Attendance Report Each Day (If Not Come)” SMS to Absent Guardians [SMS Charge Applicable]
              </label>
              <button
                type="button"
                onClick={handleSaveStudentAttendance}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Save Attendance &amp; Trigger Absent SMS
              </button>
            </div>
          )}
        </div>
      )}

      {/* 2. TEACHER / STAFF ATTENDANCE */}
      {subTab === 'staffAtt' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Attendance Date</label>
              <input
                type="date"
                value={staffDate}
                onChange={(e) => setStaffDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold"
              />
            </div>
            {canEditAttendance && (
              <button
                type="button"
                onClick={handleSaveStaffAttendance}
                className="px-5 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold cursor-pointer"
              >
                Save Teacher / Staff Attendance
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-left">
                  <th className="p-3 font-bold text-slate-600">Employee</th>
                  <th className="p-3 font-bold text-slate-600">Category / Designation</th>
                  <th className="p-3 font-bold text-slate-600">Check-In</th>
                  <th className="p-3 font-bold text-slate-600">Check-Out</th>
                  <th className="p-3 font-bold text-slate-600">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.employees.map((emp) => {
                  const cur = staffMap[emp.id]?.status || 'Present';
                  return (
                    <tr key={emp.id}>
                      <td className="p-3 font-bold text-slate-900">{emp.personal.fullName}</td>
                      <td className="p-3 text-slate-600">
                        {emp.personal.category} • {emp.personal.designation}
                      </td>
                      <td className="p-3">
                        <input
                          value={staffMap[emp.id]?.checkIn || '08:00 AM'}
                          onChange={(e) =>
                            setStaffMap({
                              ...staffMap,
                              [emp.id]: { ...staffMap[emp.id], checkIn: e.target.value },
                            })
                          }
                          className="px-2 py-1 rounded border border-slate-200 w-24"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          value={staffMap[emp.id]?.checkOut || '04:00 PM'}
                          onChange={(e) =>
                            setStaffMap({
                              ...staffMap,
                              [emp.id]: { ...staffMap[emp.id], checkOut: e.target.value },
                            })
                          }
                          className="px-2 py-1 rounded border border-slate-200 w-24"
                        />
                      </td>
                      <td className="p-3">
                        <div className="inline-flex gap-1">
                          {['Present', 'Absent', 'Late', 'Leave'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() =>
                                setStaffMap({
                                  ...staffMap,
                                  [emp.id]: { ...staffMap[emp.id], status: st },
                                })
                              }
                              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                                cur === st
                                  ? 'bg-ems-primary text-white'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. LEAVE MANAGEMENT */}
      {subTab === 'leaves' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateLeave}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs"
          >
            <h2 className="text-base font-bold text-slate-900">Apply for Leave</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Applicant Name *</label>
              <input
                required
                value={leaveForm.applicantName}
                onChange={(e) => setLeaveForm({ ...leaveForm, applicantName: e.target.value })}
                placeholder="Student or Teacher/Staff Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                <select
                  value={leaveForm.applicantRole}
                  onChange={(e) => setLeaveForm({ ...leaveForm, applicantRole: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option>Student</option>
                  <option>Teacher</option>
                  <option>Staff</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Leave Type</label>
                <select
                  value={leaveForm.leaveType}
                  onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option>Medical Leave</option>
                  <option>Casual / Personal Leave</option>
                  <option>Family Event</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={leaveForm.endDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason *</label>
              <textarea
                rows={2}
                required
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              Submit Leave Application
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">Leave Applications Queue</h2>
            <div className="space-y-3">
              {db.leaves.map((lv) => (
                <div
                  key={lv.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{lv.applicantName}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">
                        {lv.applicantRole}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          lv.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : lv.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {lv.status}
                      </span>
                    </div>
                    <div className="text-slate-600">
                      {lv.leaveType}: {lv.startDate} → {lv.endDate}
                    </div>
                    <div className="text-slate-500">{lv.reason}</div>
                  </div>

                  {canEditAttendance && lv.status === 'Pending' && (
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          updateRecord('leaves', lv.id, { status: 'Approved' }, 'Leave Approved')
                        }
                        className="p-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                        title="Approve"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateRecord('leaves', lv.id, { status: 'Rejected' }, 'Leave Rejected')
                        }
                        className="p-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. HOLIDAY SETUP */}
      {subTab === 'holidays' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateHoliday}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs"
          >
            <h2 className="text-base font-bold text-slate-900">Add Academic Holiday</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Holiday Title *</label>
              <input
                required
                value={holForm.title}
                onChange={(e) => setHolForm({ ...holForm, title: e.target.value })}
                placeholder="e.g., Spring Break"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={holForm.startDate}
                  onChange={(e) => setHolForm({ ...holForm, startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={holForm.endDate}
                  onChange={(e) => setHolForm({ ...holForm, endDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <input
                value={holForm.description}
                onChange={(e) => setHolForm({ ...holForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Save Holiday
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">Academic Holiday Calendar</h2>
            {db.holidays.map((h) => (
              <div
                key={h.id}
                className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900">{h.title}</div>
                  <div className="text-ems-primary font-semibold mt-0.5">
                    {h.startDate} → {h.endDate} ({h.type})
                  </div>
                  <div className="text-slate-500 mt-0.5">{h.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRecord('holidays', h.id, 'Holiday removed')}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
