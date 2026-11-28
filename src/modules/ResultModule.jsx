import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Calendar,
  FileEdit,
  Trophy,
  Medal,
  Plus,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

function gradeFromScore(total) {
  if (total >= 80) return { grade: 'A+', gpa: 5.0 };
  if (total >= 70) return { grade: 'A', gpa: 4.0 };
  if (total >= 60) return { grade: 'A-', gpa: 3.5 };
  if (total >= 50) return { grade: 'B', gpa: 3.0 };
  if (total >= 40) return { grade: 'C', gpa: 2.0 };
  if (total >= 33) return { grade: 'D', gpa: 1.0 };
  return { grade: 'F', gpa: 0.0 };
}

export default function ResultModule() {
  const { db, setDb, activeRole, createRecord, updateRecord, apiPost, notify } = useApp();
  const [subTab, setSubTab] = useState('totalRanking');

  // Filters for Entry & Rankings
  const [selectedExam, setSelectedExam] = useState('Mid-Term Examination 2026');
  const [selectedClass, setSelectedClass] = useState('Class 10');
  const [selectedSubject, setSelectedSubject] = useState('Physics');
  const [sendExamAbsentSms, setSendExamAbsentSms] = useState(true);
  const [marksState, setMarksState] = useState({});

  // Setup forms
  const [examForm, setExamForm] = useState({
    name: '',
    academicYear: '2026-2027',
    term: 'Second Term',
    startDate: '2027-03-10',
    endDate: '2027-03-22',
    gradingScale: '5.00 GPA Scale (A+ = 80-100)',
    status: 'Scheduled',
  });

  const [routineForm, setRoutineForm] = useState({
    examName: 'Annual Final Examination 2026',
    className: 'Class 10',
    subject: 'Physics',
    date: '2026-12-13',
    time: '09:30 AM - 12:30 PM',
    hallName: 'Heritage Main Auditorium Hall A',
    invigilator: 'Dr. Farhana Rahman',
    status: 'Scheduled',
  });

  const classSubjects = useMemo(
    () => (db?.subjects || []).filter((s) => s.className === selectedClass),
    [db, selectedClass]
  );

  useEffect(() => {
    if (classSubjects.length > 0 && !classSubjects.some((s) => s.name === selectedSubject)) {
      setSelectedSubject(classSubjects[0].name);
    }
  }, [classSubjects, selectedSubject]);

  const studentsInClass = useMemo(
    () => (db?.students || []).filter((s) => s.personal?.className === selectedClass),
    [db, selectedClass]
  );

  useEffect(() => {
    if (!db) return;
    const map = {};
    for (const stu of studentsInClass) {
      const existing = db.examResults.find(
        (r) =>
          r.examName === selectedExam &&
          r.studentId === stu.id &&
          r.subject === selectedSubject
      );
      map[stu.id] = {
        written: existing?.written ?? 45,
        mcq: existing?.mcq ?? 22,
        practical: existing?.practical ?? 22,
        attendance: existing?.attendance || 'Present',
      };
    }
    setMarksState(map);
  }, [db, selectedExam, selectedClass, selectedSubject, studentsInClass]);

  // Compute Ranking Based On Total Marks
  const totalRankings = useMemo(() => {
    if (!db) return [];
    const results = db.examResults.filter(
      (r) => r.examName === selectedExam && r.className === selectedClass
    );
    const byStudent = new Map();
    for (const r of results) {
      if (!byStudent.has(r.studentId)) {
        byStudent.set(r.studentId, {
          studentId: r.studentId,
          studentName: r.studentName,
          rollNo: r.rollNo,
          section: r.section,
          subjectsCount: 0,
          totalMarks: 0,
          gpaSum: 0,
          hasFail: false,
        });
      }
      const agg = byStudent.get(r.studentId);
      agg.subjectsCount += 1;
      agg.totalMarks += Number(r.total || 0);
      agg.gpaSum += Number(r.gradePoint || 0);
      if (r.letterGrade === 'F' || r.attendance === 'Absent') {
        agg.hasFail = true;
      }
    }
    return Array.from(byStudent.values())
      .map((item) => ({
        ...item,
        gpa: item.hasFail
          ? '0.00 (F)'
          : (item.gpaSum / Math.max(1, item.subjectsCount)).toFixed(2),
      }))
      .sort((a, b) => b.totalMarks - a.totalMarks)
      .map((item, idx) => ({ ...item, meritRank: idx + 1 }));
  }, [db, selectedExam, selectedClass]);

  // Compute Individual Subject Wise Ranking
  const subjectRankings = useMemo(() => {
    if (!db) return [];
    return db.examResults
      .filter(
        (r) =>
          r.examName === selectedExam &&
          r.className === selectedClass &&
          r.subject === selectedSubject
      )
      .slice()
      .sort((a, b) => b.total - a.total)
      .map((item, idx) => ({ ...item, subjectRank: idx + 1 }));
  }, [db, selectedExam, selectedClass, selectedSubject]);

  if (!db) return null;

  const canManageExams = !['Student', 'Guardian'].includes(activeRole);

  const handleSaveMarks = async () => {
    const entries = studentsInClass.map((stu) => ({
      studentId: stu.id,
      studentName: stu.personal.fullName,
      rollNo: stu.rollNo,
      section: stu.personal.section,
      ...marksState[stu.id],
    }));
    const res = await apiPost('/api/results/bulk', {
      examName: selectedExam,
      className: selectedClass,
      section: 'Section A',
      subject: selectedSubject,
      fullMarks: 100,
      entries,
      sendExamAbsentSms,
    });
    setDb((prev) => ({
      ...prev,
      examResults: res.examResults,
      smsLogs: res.smsLogs,
      schoolInfo: res.schoolInfo,
    }));
    notify(
      `Saved ${res.saved} subject results & recomputed rankings${
        res.smsSentCount ? ` (+${res.smsSentCount} Exam Absent SMS sent)` : '!'
      }`
    );
  };

  const handleCancelExamWithSms = async (rt) => {
    await updateRecord('examRoutines', rt.id, { status: 'Cancelled / Postponed' });
    const targetStudents = db.students.filter((s) => s.personal?.className === rt.className);
    const messages = targetStudents.map((s) => ({
      category: 'Exam Date Cancel Information',
      studentName: s.personal.fullName,
      guardianName: s.guardian?.guardianName || 'Guardian',
      phone: s.guardian?.smsNumber || s.guardian?.guardianPhone,
      message: `IMPORTANT NOTICE: Dear ${s.guardian?.guardianName}, the ${rt.subject} exam (${rt.examName}) scheduled on ${rt.date} has been cancelled/postponed. Revised date will be notified soon.`,
    }));
    if (messages.length > 0) {
      const smsRes = await apiPost('/api/sms/send', { messages });
      setDb((prev) => ({ ...prev, smsLogs: smsRes.smsLogs, schoolInfo: smsRes.schoolInfo }));
    }
    notify(`Marked exam cancelled & notified ${messages.length} guardian(s) via SMS!`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Result &amp; Examination Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Exam Setup, Exam Routine, Marks Entry, Ranking Based On Total Marks &amp; Individual Subject Wise Ranking.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'examSetup', label: '1. Exam Setup', icon: Award },
            { id: 'examRoutine', label: '2. Exam Routine', icon: Calendar },
            { id: 'marksEntry', label: '3. Result Entry', icon: FileEdit },
            { id: 'totalRanking', label: '4. Total Marks Ranking', icon: Trophy },
            { id: 'subjectRanking', label: '5. Subject Wise Ranking', icon: Medal },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-ems-primary text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Shared Exam/Class Filter Bar for Tabs 3, 4, 5 */}
      {['marksEntry', 'totalRanking', 'subjectRanking'].includes(subTab) && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-4 shadow-2xs">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Examination
            </label>
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              {db.exams.map((ex) => (
                <option key={ex.id} value={ex.name}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
            >
              {db.classes.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          {(subTab === 'marksEntry' || subTab === 'subjectRanking') && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
              >
                {classSubjects.map((sub) => (
                  <option key={sub.id} value={sub.name}>
                    {sub.name} ({sub.code})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* 1. STUDENT EXAM SETUP */}
      {subTab === 'examSetup' && (
        <div className="grid lg:grid-cols-12 gap-6">
          {canManageExams && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createRecord('exams', examForm, `Created exam ${examForm.name}`);
                setExamForm({ ...examForm, name: '' });
              }}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs"
            >
              <h2 className="text-base font-bold text-slate-900">Student Exam Setup</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Title *</label>
                <input
                  required
                  value={examForm.name}
                  onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
                  placeholder="e.g., Pre-Test Assessment 2027"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={examForm.startDate}
                    onChange={(e) => setExamForm({ ...examForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={examForm.endDate}
                    onChange={(e) => setExamForm({ ...examForm, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={examForm.status}
                  onChange={(e) => setExamForm({ ...examForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                >
                  <option>Scheduled</option>
                  <option>Published</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4 inline mr-1" /> Create Examination
              </button>
            </form>
          )}

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">Configured Examinations</h2>
            {db.exams.map((ex) => (
              <div
                key={ex.id}
                className="p-4 rounded-xl border border-slate-200 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900">{ex.name}</div>
                  <div className="text-xs text-slate-500">
                    {ex.term} • {ex.startDate} → {ex.endDate} • {ex.gradingScale}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-ems-primary-soft text-ems-primary">
                  {ex.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. EXAM ROUTINE SETUP */}
      {subTab === 'examRoutine' && (
        <div className="space-y-6">
          {canManageExams && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await createRecord('examRoutines', routineForm, 'Added Exam Routine Slot');
              }}
              className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shadow-2xs"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Exam</label>
                <select
                  value={routineForm.examName}
                  onChange={(e) => setRoutineForm({ ...routineForm, examName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  {db.exams.map((ex) => (
                    <option key={ex.id} value={ex.name}>
                      {ex.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Class</label>
                <select
                  value={routineForm.className}
                  onChange={(e) => setRoutineForm({ ...routineForm, className: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                <select
                  value={routineForm.subject}
                  onChange={(e) => setRoutineForm({ ...routineForm, subject: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  {db.subjects.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Date</label>
                <input
                  type="date"
                  value={routineForm.date}
                  onChange={(e) => setRoutineForm({ ...routineForm, date: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Time Slot</label>
                <input
                  value={routineForm.time}
                  onChange={(e) => setRoutineForm({ ...routineForm, time: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Hall</label>
                <select
                  value={routineForm.hallName}
                  onChange={(e) => setRoutineForm({ ...routineForm, hallName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                >
                  {db.halls.map((h) => (
                    <option key={h.id} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Invigilator</label>
                <input
                  value={routineForm.invigilator}
                  onChange={(e) => setRoutineForm({ ...routineForm, invigilator: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
                >
                  + Add Exam Schedule
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Date &amp; Time</th>
                  <th className="p-3.5 font-bold text-slate-600">Exam &amp; Class</th>
                  <th className="p-3.5 font-bold text-slate-600">Subject</th>
                  <th className="p-3.5 font-bold text-slate-600">Hall &amp; Invigilator</th>
                  <th className="p-3.5 font-bold text-slate-600">Status</th>
                  {canManageExams && (
                    <th className="p-3.5 text-right font-bold text-slate-600">SMS Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.examRoutines.map((rt) => (
                  <tr key={rt.id}>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{rt.date}</div>
                      <div className="text-slate-500">{rt.time}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold">{rt.examName}</div>
                      <div className="text-ems-primary font-bold">{rt.className}</div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">{rt.subject}</td>
                    <td className="p-3.5">
                      <div>{rt.hallName}</div>
                      <div className="text-slate-500">{rt.invigilator}</div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          rt.status === 'Scheduled'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {rt.status}
                      </span>
                    </td>
                    {canManageExams && (
                      <td className="p-3.5 text-right">
                        {rt.status === 'Scheduled' && (
                          <button
                            type="button"
                            onClick={() => handleCancelExamWithSms(rt)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" /> Cancel &amp; SMS Parents
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. STUDENT EXAM RESULT ENTRY */}
      {subTab === 'marksEntry' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-left">
                  <th className="p-3 font-bold text-slate-600">Roll</th>
                  <th className="p-3 font-bold text-slate-600">Student</th>
                  <th className="p-3 font-bold text-slate-600">Exam Attendance</th>
                  <th className="p-3 font-bold text-slate-600">Written</th>
                  <th className="p-3 font-bold text-slate-600">MCQ</th>
                  <th className="p-3 font-bold text-slate-600">Practical</th>
                  <th className="p-3 font-bold text-slate-600">Total</th>
                  <th className="p-3 font-bold text-slate-600">Auto Grade / GPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentsInClass.map((stu) => {
                  const row = marksState[stu.id] || {
                    written: 0,
                    mcq: 0,
                    practical: 0,
                    attendance: 'Present',
                  };
                  const total =
                    row.attendance === 'Absent'
                      ? 0
                      : Number(row.written || 0) +
                        Number(row.mcq || 0) +
                        Number(row.practical || 0);
                  const { grade, gpa } =
                    row.attendance === 'Absent'
                      ? { grade: 'F', gpa: 0.0 }
                      : gradeFromScore(total);

                  return (
                    <tr key={stu.id}>
                      <td className="p-3 font-mono font-bold">#{stu.rollNo}</td>
                      <td className="p-3 font-bold text-slate-900">{stu.personal.fullName}</td>
                      <td className="p-3">
                        <select
                          disabled={!canManageExams}
                          value={row.attendance}
                          onChange={(e) =>
                            setMarksState({
                              ...marksState,
                              [stu.id]: { ...row, attendance: e.target.value },
                            })
                          }
                          className="px-2.5 py-1 rounded-lg border border-slate-300 font-semibold"
                        >
                          <option>Present</option>
                          <option>Absent</option>
                        </select>
                      </td>
                      {['written', 'mcq', 'practical'].map((part) => (
                        <td key={part} className="p-3">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            disabled={!canManageExams || row.attendance === 'Absent'}
                            value={row.attendance === 'Absent' ? 0 : row[part]}
                            onChange={(e) =>
                              setMarksState({
                                ...marksState,
                                [stu.id]: { ...row, [part]: Number(e.target.value) },
                              })
                            }
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold"
                          />
                        </td>
                      ))}
                      <td className="p-3 font-extrabold text-slate-900 text-sm">{total}</td>
                      <td className="p-3">
                        <span
                          className={`px-2.5 py-1 rounded-full font-bold ${
                            grade === 'F'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {grade} ({gpa.toFixed(2)})
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {canManageExams && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={sendExamAbsentSms}
                  onChange={(e) => setSendExamAbsentSms(e.target.checked)}
                />
                Auto-send “Student Attendance Report Each Exam (If Not Come)” SMS to Absent Candidates [SMS Charge Applicable]
              </label>
              <button
                type="button"
                onClick={handleSaveMarks}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" /> Save Subject Marks &amp; Update Rankings
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. RANKING BASED ON TOTAL MARKS */}
      {subTab === 'totalRanking' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900">
                Merit Ranking Based On Total Marks — {selectedExam} ({selectedClass})
              </h2>
              <p className="text-xs text-slate-500">
                Automatically ranked by aggregate score across all examined subjects.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-4 font-bold text-slate-600">Merit Rank</th>
                  <th className="p-4 font-bold text-slate-600">Roll No</th>
                  <th className="p-4 font-bold text-slate-600">Student Name</th>
                  <th className="p-4 font-bold text-slate-600">Subjects Evaluated</th>
                  <th className="p-4 font-bold text-slate-600">Aggregate Total Marks</th>
                  <th className="p-4 font-bold text-slate-600">Overall GPA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {totalRankings.map((row) => (
                  <tr key={row.studentId} className="hover:bg-slate-50/70">
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center justify-center px-3 py-1 rounded-full font-extrabold ${
                          row.meritRank === 1
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : row.meritRank === 2
                            ? 'bg-slate-200 text-slate-800'
                            : row.meritRank === 3
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        Rank #{row.meritRank}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold">#{row.rollNo}</td>
                    <td className="p-4 font-bold text-slate-900 text-sm">{row.studentName}</td>
                    <td className="p-4 text-slate-600">{row.subjectsCount} Subjects</td>
                    <td className="p-4 font-extrabold text-ems-primary text-sm">
                      {row.totalMarks} / {row.subjectsCount * 100}
                    </td>
                    <td className="p-4 font-bold text-emerald-700">{row.gpa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. INDIVIDUAL SUBJECT WISE RANKING */}
      {subTab === 'subjectRanking' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-base text-slate-900">
              Individual Subject Wise Ranking — {selectedSubject} ({selectedClass})
            </h2>
            <p className="text-xs text-slate-500">
              Subject-specific merit standings for {selectedExam}.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-4 font-bold text-slate-600">Subject Rank</th>
                  <th className="p-4 font-bold text-slate-600">Roll</th>
                  <th className="p-4 font-bold text-slate-600">Student Name</th>
                  <th className="p-4 font-bold text-slate-600">Written / MCQ / Practical</th>
                  <th className="p-4 font-bold text-slate-600">Subject Total</th>
                  <th className="p-4 font-bold text-slate-600">Letter Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjectRankings.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full bg-ems-primary-soft text-ems-primary font-extrabold">
                        #{row.subjectRank} in {selectedSubject}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold">#{row.rollNo}</td>
                    <td className="p-4 font-bold text-slate-900">{row.studentName}</td>
                    <td className="p-4 text-slate-600">
                      W: {row.written} • M: {row.mcq} • P: {row.practical}
                    </td>
                    <td className="p-4 font-extrabold text-slate-900 text-sm">{row.total} / 100</td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold ${
                          row.letterGrade === 'F'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {row.letterGrade} ({Number(row.gradePoint).toFixed(2)})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
