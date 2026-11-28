import React, { useState, useMemo } from 'react';
import { Printer, Download, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../context/AppContext';

const REPORT_CATALOG = [
  { id: 'r1', label: '1. Student Daily Attendance' },
  { id: 'r2', label: '2. Student’s Result' },
  { id: 'r3', label: '3. Student Details' },
  { id: 'r4', label: '4. Teacher / Staff Attendance' },
  { id: 'r5', label: '5. Student List Report (For Each Class)' },
  { id: 'r6', label: '6. Class Wise Student Routine' },
  { id: 'r7', label: '7. Teacher Details Report' },
  { id: 'r8', label: '8. Teacher / Staff List' },
  { id: 'r9', label: '9. All Income By Date' },
  { id: 'r10', label: '10. Head Wise Income By Month' },
  { id: 'r11', label: '11. Head Wise Monthly Income by Financial Year' },
  { id: 'r12', label: '12. All Expense By Date' },
  { id: 'r13', label: '13. Head Wise Expense By Month' },
  { id: 'r14', label: '14. Head Wise Monthly Expense By Year' },
];

const FY_MONTHS = [
  { key: '2026-07', short: 'Jul 26' },
  { key: '2026-08', short: 'Aug 26' },
  { key: '2026-09', short: 'Sep 26' },
  { key: '2026-10', short: 'Oct 26' },
  { key: '2026-11', short: 'Nov 26' },
  { key: '2026-12', short: 'Dec 26' },
  { key: '2027-01', short: 'Jan 27' },
  { key: '2027-02', short: 'Feb 27' },
  { key: '2027-03', short: 'Mar 27' },
  { key: '2027-04', short: 'Apr 27' },
  { key: '2027-05', short: 'May 27' },
  { key: '2027-06', short: 'Jun 27' },
];

export default function ReportsModule() {
  const { db, notify } = useApp();
  const [reportId, setReportId] = useState('r1');

  // Dynamic Report Filters
  const [dateFilter, setDateFilter] = useState('2026-11-28');
  const [classFilter, setClassFilter] = useState('Class 10');
  const [sectionFilter, setSectionFilter] = useState('Section A');
  const [studentIdFilter, setStudentIdFilter] = useState('STU-2026-001');
  const [examFilter, setExamFilter] = useState('Mid-Term Examination 2026');
  const [empIdFilter, setEmpIdFilter] = useState('EMP-2026-002');
  const [startDate, setStartDate] = useState('2026-08-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [monthFilter, setMonthFilter] = useState('2026-11');
  const [fyFilter, setFyFilter] = useState('2026-2027');

  const activeMeta = REPORT_CATALOG.find((r) => r.id === reportId) || REPORT_CATALOG[0];

  const selectedStudent = useMemo(
    () => db?.students?.find((s) => s.id === studentIdFilter) || db?.students?.[0],
    [db, studentIdFilter]
  );

  const selectedEmployee = useMemo(
    () => db?.employees?.find((e) => e.id === empIdFilter) || db?.employees?.[0],
    [db, empIdFilter]
  );

  if (!db) return null;

  const downloadCsv = (filename, headers, rows) => {
    const csvLines = [
      headers.join(','),
      ...rows.map((r) =>
        r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filename}`);
  };

  // Precomputed slices
  const r1Rows = db.studentAttendance.filter(
    (a) => a.date === dateFilter && (classFilter === 'All' ? true : a.className === classFilter)
  );
  const r2Rows = db.examResults.filter(
    (r) => r.studentId === selectedStudent?.id && r.examName === examFilter
  );
  const r4Rows = db.staffAttendance.filter((a) => a.date === dateFilter);
  const r5Rows = db.students.filter((s) =>
    classFilter === 'All' ? true : s.personal?.className === classFilter
  );
  const r6Rows = db.routines.filter(
    (rt) => rt.className === classFilter && rt.section === sectionFilter
  );
  const r9Rows = db.incomes.filter((i) => i.date >= startDate && i.date <= endDate);
  const r12Rows = db.expenses.filter((e) => e.date >= startDate && e.date <= endDate);

  // Head-wise monthly aggregations
  const r10Grouped = db.creditHeads.map((h) => {
    const matching = db.incomes.filter(
      (i) => i.headName === h.name && i.date.startsWith(monthFilter)
    );
    const sum = matching.reduce((s, x) => s + Number(x.amount || 0), 0);
    return { code: h.code, headName: h.name, count: matching.length, sum };
  });
  const r10Total = r10Grouped.reduce((s, x) => s + x.sum, 0);

  const r13Grouped = db.debitHeads.map((h) => {
    const matching = db.expenses.filter(
      (e) => e.headName === h.name && e.date.startsWith(monthFilter)
    );
    const sum = matching.reduce((s, x) => s + Number(x.amount || 0), 0);
    return { code: h.code, headName: h.name, count: matching.length, sum };
  });
  const r13Total = r13Grouped.reduce((s, x) => s + x.sum, 0);

  const handleExportActiveCsv = () => {
    if (reportId === 'r1') {
      downloadCsv(
        `student-attendance-${dateFilter}.csv`,
        ['Date', 'Roll', 'Student Name', 'Class', 'Section', 'Status', 'Remarks'],
        r1Rows.map((x) => [x.date, x.rollNo, x.studentName, x.className, x.section, x.status, x.remarks])
      );
    } else if (reportId === 'r5') {
      downloadCsv(
        `student-list-${classFilter}.csv`,
        ['Student ID', 'Roll', 'Name', 'Class', 'Section', 'Group', 'Guardian', 'Phone'],
        r5Rows.map((s) => [
          s.id,
          s.rollNo,
          s.personal.fullName,
          s.personal.className,
          s.personal.section,
          s.personal.group,
          s.guardian?.guardianName,
          s.guardian?.smsNumber,
        ])
      );
    } else if (reportId === 'r9') {
      downloadCsv(
        `income-by-date-${startDate}-to-${endDate}.csv`,
        ['Date', 'Voucher', 'Credit Head', 'Payer', 'Amount'],
        r9Rows.map((i) => [i.date, i.voucherNo, i.headName, i.payer, i.amount])
      );
    } else if (reportId === 'r12') {
      downloadCsv(
        `expense-by-date-${startDate}-to-${endDate}.csv`,
        ['Date', 'Voucher', 'Debit Head', 'Payee', 'Amount'],
        r12Rows.map((e) => [e.date, e.voucherNo, e.headName, e.payee, e.amount])
      );
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Institutional Reports Center (All 14 Necessary Reports)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Select any of the 14 academic, HR, attendance, routine, or financial accounting reports to filter, print, or export.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportActiveCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Report / PDF
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Sidebar of 14 Reports */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-3 space-y-1 shadow-2xs no-print h-fit">
          <div className="px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FileSpreadsheet className="w-4 h-4 text-ems-primary" /> 14 Standard Reports
          </div>
          {REPORT_CATALOG.map((rep) => (
            <button
              key={rep.id}
              type="button"
              onClick={() => setReportId(rep.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                reportId === rep.id
                  ? 'bg-ems-primary text-white shadow-2xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {rep.label}
            </button>
          ))}
        </div>

        {/* Right Report Viewer + Dynamic Filter Controls */}
        <div className="lg:col-span-8 space-y-4">
          {/* Dynamic Contextual Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3 items-end shadow-2xs no-print">
            {(reportId === 'r1' || reportId === 'r4') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Date</label>
                <input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                />
              </div>
            )}

            {(reportId === 'r1' || reportId === 'r5' || reportId === 'r6') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Class</label>
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {reportId !== 'r6' && <option value="All">All Classes</option>}
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {reportId === 'r6' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Section</label>
                <select
                  value={sectionFilter}
                  onChange={(e) => setSectionFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option>Section A</option>
                  <option>Section B</option>
                </select>
              </div>
            )}

            {(reportId === 'r2' || reportId === 'r3') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Student</label>
                <select
                  value={studentIdFilter}
                  onChange={(e) => setStudentIdFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {db.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.personal.fullName} ({s.id} • {s.personal.className})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {reportId === 'r2' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Exam</label>
                <select
                  value={examFilter}
                  onChange={(e) => setExamFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {db.exams.map((ex) => (
                    <option key={ex.id} value={ex.name}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {reportId === 'r7' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Teacher / Employee
                </label>
                <select
                  value={empIdFilter}
                  onChange={(e) => setEmpIdFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {db.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.personal.fullName} ({emp.personal.designation})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(reportId === 'r9' || reportId === 'r12') && (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">From Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">To Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                  />
                </div>
              </>
            )}

            {(reportId === 'r10' || reportId === 'r13') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Month (YYYY-MM)</label>
                <input
                  type="month"
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                />
              </div>
            )}

            {(reportId === 'r11' || reportId === 'r14') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Financial Year</label>
                <select
                  value={fyFilter}
                  onChange={(e) => setFyFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="2026-2027">FY 2026-2027</option>
                </select>
              </div>
            )}
          </div>

          {/* Printable Official Report Canvas */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs print-area space-y-6">
            {/* Official Letterhead */}
            <div className="border-b-2 border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">{db.schoolInfo.name}</h2>
                <p className="text-xs text-slate-500">
                  {db.schoolInfo.address} • {db.schoolInfo.phone}
                </p>
              </div>
              <div className="sm:text-right">
                <div className="inline-block px-3 py-1 rounded bg-ems-primary-soft text-ems-primary text-xs font-extrabold uppercase">
                  {activeMeta.label.replace(/^\d+\.\s*/, '')}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Generated: 2026-11-28</div>
              </div>
            </div>

            {/* R1: Student Daily Attendance */}
            {reportId === 'r1' && (
              <div className="space-y-4 text-xs">
                <div className="flex gap-4 font-bold">
                  <span>Date: {dateFilter}</span>
                  <span>Total: {r1Rows.length}</span>
                  <span className="text-emerald-700">
                    Present: {r1Rows.filter((x) => x.status === 'Present').length}
                  </span>
                  <span className="text-rose-700">
                    Absent: {r1Rows.filter((x) => x.status === 'Absent').length}
                  </span>
                </div>
                <table className="w-full border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr className="text-left border-b border-slate-200">
                      <th className="p-2.5">Roll</th>
                      <th className="p-2.5">Student Name</th>
                      <th className="p-2.5">Class / Section</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {r1Rows.map((a) => (
                      <tr key={a.id}>
                        <td className="p-2.5 font-mono">#{a.rollNo}</td>
                        <td className="p-2.5 font-bold">{a.studentName}</td>
                        <td className="p-2.5">
                          {a.className} ({a.section})
                        </td>
                        <td className="p-2.5 font-bold">{a.status}</td>
                        <td className="p-2.5 text-slate-500">{a.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* R2: Student's Result Marksheet */}
            {reportId === 'r2' && selectedStudent && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-slate-500">Student:</span>
                    <div className="font-bold">{selectedStudent.personal.fullName}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">ID / Roll:</span>
                    <div className="font-bold">
                      {selectedStudent.id} / #{selectedStudent.rollNo}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Class:</span>
                    <div className="font-bold">{selectedStudent.personal.className}</div>
                  </div>
                  <div>
                    <span className="text-slate-500">Exam:</span>
                    <div className="font-bold">{examFilter}</div>
                  </div>
                </div>

                <table className="w-full border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr className="text-left border-b border-slate-200">
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5">Written</th>
                      <th className="p-2.5">MCQ</th>
                      <th className="p-2.5">Practical</th>
                      <th className="p-2.5">Total</th>
                      <th className="p-2.5">Grade</th>
                      <th className="p-2.5">GP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {r2Rows.map((r) => (
                      <tr key={r.id}>
                        <td className="p-2.5 font-bold">{r.subject}</td>
                        <td className="p-2.5">{r.written}</td>
                        <td className="p-2.5">{r.mcq}</td>
                        <td className="p-2.5">{r.practical}</td>
                        <td className="p-2.5 font-extrabold">{r.total}</td>
                        <td className="p-2.5 font-bold">{r.letterGrade}</td>
                        <td className="p-2.5">{Number(r.gradePoint).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex justify-between items-center p-3 rounded-xl bg-ems-primary-soft/60 font-bold">
                  <span>
                    Grand Total Marks: {r2Rows.reduce((s, x) => s + x.total, 0)} /{' '}
                    {r2Rows.length * 100}
                  </span>
                  <span>
                    GPA:{' '}
                    {r2Rows.some((x) => x.letterGrade === 'F')
                      ? '0.00 (Fail)'
                      : (
                          r2Rows.reduce((s, x) => s + x.gradePoint, 0) /
                          Math.max(1, r2Rows.length)
                        ).toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* R3: Student Details Report */}
            {reportId === 'r3' && selectedStudent && (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="font-extrabold uppercase text-ems-primary">Personal Information</div>
                  <div><strong>ID &amp; Roll:</strong> {selectedStudent.id} (Roll #{selectedStudent.rollNo})</div>
                  <div><strong>Full Name:</strong> {selectedStudent.personal.fullName}</div>
                  <div><strong>Class / Section:</strong> {selectedStudent.personal.className} — {selectedStudent.personal.section}</div>
                  <div><strong>Group:</strong> {selectedStudent.personal.group}</div>
                  <div><strong>DOB / Blood:</strong> {selectedStudent.personal.dob} • {selectedStudent.personal.bloodGroup}</div>
                  <div><strong>Address:</strong> {selectedStudent.personal.presentAddress}</div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="font-extrabold uppercase text-ems-primary">Health Information</div>
                  <div><strong>Height / Weight:</strong> {selectedStudent.health?.height} / {selectedStudent.health?.weight}</div>
                  <div><strong>Vision:</strong> {selectedStudent.health?.vision}</div>
                  <div><strong>Allergies:</strong> {selectedStudent.health?.allergies}</div>
                  <div><strong>Vaccination:</strong> {selectedStudent.health?.vaccinationStatus}</div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="font-extrabold uppercase text-ems-primary">Skills &amp; Achievements</div>
                  <div><strong>Skills:</strong> {selectedStudent.skills?.skills}</div>
                  <div><strong>Achievements:</strong> {selectedStudent.skills?.achievements}</div>
                  <div><strong>Clubs / Sports:</strong> {selectedStudent.skills?.clubs} • {selectedStudent.skills?.sports}</div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="font-extrabold uppercase text-ems-primary">Guardian Information</div>
                  <div><strong>Father:</strong> {selectedStudent.guardian?.fatherName}</div>
                  <div><strong>Mother:</strong> {selectedStudent.guardian?.motherName}</div>
                  <div><strong>SMS Number:</strong> {selectedStudent.guardian?.smsNumber}</div>
                  <div><strong>Email:</strong> {selectedStudent.guardian?.guardianEmail}</div>
                </div>
              </div>
            )}

            {/* R4: Teacher / Staff Attendance */}
            {reportId === 'r4' && (
              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50">
                  <tr className="text-left border-b border-slate-200">
                    <th className="p-2.5">Employee</th>
                    <th className="p-2.5">Category / Designation</th>
                    <th className="p-2.5">Check-In</th>
                    <th className="p-2.5">Check-Out</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {r4Rows.map((a) => (
                    <tr key={a.id}>
                      <td className="p-2.5 font-bold">{a.employeeName}</td>
                      <td className="p-2.5">
                        {a.category} • {a.designation}
                      </td>
                      <td className="p-2.5">{a.checkIn}</td>
                      <td className="p-2.5">{a.checkOut}</td>
                      <td className="p-2.5 font-bold">{a.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* R5: Student List Report (For Each Class) */}
            {reportId === 'r5' && (
              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50">
                  <tr className="text-left border-b border-slate-200">
                    <th className="p-2.5">Roll</th>
                    <th className="p-2.5">Student ID</th>
                    <th className="p-2.5">Full Name</th>
                    <th className="p-2.5">Class &amp; Section</th>
                    <th className="p-2.5">Group</th>
                    <th className="p-2.5">Guardian &amp; Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {r5Rows.map((s) => (
                    <tr key={s.id}>
                      <td className="p-2.5 font-mono font-bold">#{s.rollNo}</td>
                      <td className="p-2.5 font-mono">{s.id}</td>
                      <td className="p-2.5 font-bold">{s.personal.fullName}</td>
                      <td className="p-2.5">
                        {s.personal.className} ({s.personal.section})
                      </td>
                      <td className="p-2.5">{s.personal.group}</td>
                      <td className="p-2.5">
                        {s.guardian?.guardianName} ({s.guardian?.smsNumber})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* R6: Class Wise Student Routine */}
            {reportId === 'r6' && (
              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50">
                  <tr className="text-left border-b border-slate-200">
                    <th className="p-2.5">Day</th>
                    <th className="p-2.5">Period / Time</th>
                    <th className="p-2.5">Subject</th>
                    <th className="p-2.5">Teacher</th>
                    <th className="p-2.5">Classroom</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {r6Rows.map((rt) => (
                    <tr key={rt.id}>
                      <td className="p-2.5 font-bold">{rt.day}</td>
                      <td className="p-2.5">{rt.period}</td>
                      <td className="p-2.5 font-bold text-ems-primary">{rt.subject}</td>
                      <td className="p-2.5">{rt.teacher}</td>
                      <td className="p-2.5">{rt.room}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* R7: Teacher Details Report */}
            {reportId === 'r7' && selectedEmployee && (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="font-extrabold uppercase text-ems-primary">Personal &amp; Family</div>
                  <div><strong>Name:</strong> {selectedEmployee.personal.fullName} ({selectedEmployee.id})</div>
                  <div><strong>Designation:</strong> {selectedEmployee.personal.designation}</div>
                  <div><strong>Department:</strong> {selectedEmployee.personal.department}</div>
                  <div><strong>Contact:</strong> {selectedEmployee.personal.email} • {selectedEmployee.personal.phone}</div>
                  <div><strong>Spouse / Emergency:</strong> {selectedEmployee.family?.spouseName} • {selectedEmployee.family?.emergencyContactPhone}</div>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 space-y-1.5">
                  <div className="font-extrabold uppercase text-ems-primary">Academic, Professional &amp; Training</div>
                  <div><strong>Qualifications:</strong> {selectedEmployee.academic?.map((a) => `${a.degree} (${a.institution})`).join(', ')}</div>
                  <div><strong>Experience:</strong> {selectedEmployee.professional?.experienceYears} Years ({selectedEmployee.professional?.previousOrg})</div>
                  <div><strong>Subjects:</strong> {selectedEmployee.professional?.subjectsTaught}</div>
                  <div><strong>Trainings:</strong> {selectedEmployee.training?.trainings}</div>
                </div>
              </div>
            )}

            {/* R8: Teacher / Staff List */}
            {reportId === 'r8' && (
              <table className="w-full text-xs border border-slate-200">
                <thead className="bg-slate-50">
                  <tr className="text-left border-b border-slate-200">
                    <th className="p-2.5">ID</th>
                    <th className="p-2.5">Full Name</th>
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Designation &amp; Dept</th>
                    <th className="p-2.5">Phone &amp; Email</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.employees.map((e) => (
                    <tr key={e.id}>
                      <td className="p-2.5 font-mono">{e.id}</td>
                      <td className="p-2.5 font-bold">{e.personal.fullName}</td>
                      <td className="p-2.5">{e.personal.category}</td>
                      <td className="p-2.5">
                        {e.personal.designation} ({e.personal.department})
                      </td>
                      <td className="p-2.5">
                        {e.personal.phone} • {e.personal.email}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* R9 & R12: All Income By Date / All Expense By Date */}
            {(reportId === 'r9' || reportId === 'r12') && (
              <div className="space-y-3 text-xs">
                <table className="w-full border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr className="text-left border-b border-slate-200">
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Voucher</th>
                      <th className="p-2.5">Account Head</th>
                      <th className="p-2.5">{reportId === 'r9' ? 'Payer' : 'Payee'}</th>
                      <th className="p-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(reportId === 'r9' ? r9Rows : r12Rows).map((row) => (
                      <tr key={row.id}>
                        <td className="p-2.5">{row.date}</td>
                        <td className="p-2.5 font-mono">{row.voucherNo}</td>
                        <td className="p-2.5 font-bold">{row.headName}</td>
                        <td className="p-2.5">{row.payer || row.payee}</td>
                        <td className="p-2.5 text-right font-bold">
                          ${Number(row.amount).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-3 rounded-xl bg-slate-100 flex justify-between font-extrabold text-sm">
                  <span>Grand Total ({startDate} to {endDate})</span>
                  <span>
                    $
                    {(reportId === 'r9' ? r9Rows : r12Rows)
                      .reduce((s, x) => s + Number(x.amount), 0)
                      .toLocaleString()}
                  </span>
                </div>
              </div>
            )}

            {/* R10 & R13: Head Wise Income / Expense By Month */}
            {(reportId === 'r10' || reportId === 'r13') && (
              <div className="space-y-3 text-xs">
                <table className="w-full border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr className="text-left border-b border-slate-200">
                      <th className="p-2.5">Code</th>
                      <th className="p-2.5">Account Head</th>
                      <th className="p-2.5">Vouchers in {monthFilter}</th>
                      <th className="p-2.5 text-right">Monthly Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(reportId === 'r10' ? r10Grouped : r13Grouped).map((g) => (
                      <tr key={g.code}>
                        <td className="p-2.5 font-mono">{g.code}</td>
                        <td className="p-2.5 font-bold">{g.headName}</td>
                        <td className="p-2.5">{g.count}</td>
                        <td className="p-2.5 text-right font-bold">${g.sum.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-3 rounded-xl bg-slate-100 flex justify-between font-extrabold text-sm">
                  <span>Total for {monthFilter}</span>
                  <span>${(reportId === 'r10' ? r10Total : r13Total).toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* R11 & R14: Head Wise Monthly Income / Expense by Financial Year (12-Month Matrix!) */}
            {(reportId === 'r11' || reportId === 'r14') && (
              <div className="overflow-x-auto text-[11px]">
                <table className="w-full border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr className="border-b border-slate-200 text-left">
                      <th className="p-2 font-bold">Account Head</th>
                      {FY_MONTHS.slice(0, 6).map((m) => (
                        <th key={m.key} className="p-2 text-right font-bold">
                          {m.short}
                        </th>
                      ))}
                      <th className="p-2 text-right font-extrabold bg-slate-100">FY Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(reportId === 'r11' ? db.creditHeads : db.debitHeads).map((head) => {
                      const source = reportId === 'r11' ? db.incomes : db.expenses;
                      const fyTotal = source
                        .filter((x) => x.headName === head.name && x.financialYear === fyFilter)
                        .reduce((s, x) => s + Number(x.amount), 0);
                      return (
                        <tr key={head.id}>
                          <td className="p-2 font-bold">{head.name}</td>
                          {FY_MONTHS.slice(0, 6).map((m) => {
                            const cellSum = source
                              .filter(
                                (x) => x.headName === head.name && x.date.startsWith(m.key)
                              )
                              .reduce((s, x) => s + Number(x.amount), 0);
                            return (
                              <td key={m.key} className="p-2 text-right">
                                {cellSum > 0 ? `$${cellSum.toLocaleString()}` : '—'}
                              </td>
                            );
                          })}
                          <td className="p-2 text-right font-extrabold bg-slate-50">
                            ${fyTotal.toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
