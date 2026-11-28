import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  AlertCircle,
  PlusCircle,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const SMS_TYPES = [
  'Admission Information Confirmation',
  'Student Attendance Report Each Day (If Not Come)',
  'Student Attendance Report Each Exam (If Not Come)',
  'Exam Date Information',
  'Exam Date Cancel Information',
  'Exam Result Send to Guardian',
  'Parent Meeting Invitation',
];

export default function SmsServiceModule() {
  const { db, setDb, activeRole, apiPost, apiPut, notify } = useApp();
  const [selectedCategory, setSelectedCategory] = useState(SMS_TYPES[1]);
  const [targetClass, setTargetClass] = useState('Class 10');
  const [meetingDate, setMeetingDate] = useState('2026-12-02');
  const [meetingTime, setMeetingTime] = useState('10:00 AM');
  const [customNote, setCustomNote] = useState('');

  if (!db) return null;

  const isGuardian = activeRole === 'Guardian';
  const rate = db.schoolInfo.smsRatePerMsg || 0.02;

  // Build smart preview recipient list based on selected SMS Category!
  const buildBatchPreview = () => {
    const classStudents = db.students.filter((s) => s.personal?.className === targetClass);

    if (selectedCategory === 'Student Attendance Report Each Day (If Not Come)') {
      const absentees = db.studentAttendance.filter(
        (a) => a.date === '2026-11-28' && a.status === 'Absent'
      );
      return absentees.map((a) => {
        const stu = db.students.find((s) => s.id === a.studentId);
        const gName = stu?.guardian?.guardianName || 'Guardian';
        return {
          studentName: a.studentName,
          guardianName: gName,
          phone: stu?.guardian?.smsNumber || 'N/A',
          message: `Dear ${gName}, Attendance Alert: Your ward ${a.studentName} (Roll ${a.rollNo}, ${a.className}) was marked ABSENT today (2026-11-28). Please contact Front Desk if unplanned.`,
        };
      });
    }

    if (selectedCategory === 'Student Attendance Report Each Exam (If Not Come)') {
      const examAbsentees = db.examResults.filter((r) => r.attendance === 'Absent');
      return examAbsentees.map((r) => {
        const stu = db.students.find((s) => s.id === r.studentId);
        const gName = stu?.guardian?.guardianName || 'Guardian';
        return {
          studentName: r.studentName,
          guardianName: gName,
          phone: stu?.guardian?.smsNumber || 'N/A',
          message: `URGENT EXAM ALERT: Dear ${gName}, ${r.studentName} (Roll ${r.rollNo}) was ABSENT in ${r.subject} (${r.examName}). Contact Exam Cell immediately.`,
        };
      });
    }

    if (selectedCategory === 'Exam Result Send to Guardian') {
      return classStudents.map((stu) => {
        const res = db.examResults.filter(
          (r) => r.studentId === stu.id && r.examName === 'Mid-Term Examination 2026'
        );
        const total = res.reduce((s, x) => s + x.total, 0);
        const gpa = res.some((x) => x.letterGrade === 'F')
          ? '0.00 (F)'
          : (res.reduce((s, x) => s + x.gradePoint, 0) / Math.max(1, res.length)).toFixed(2);
        const gName = stu.guardian?.guardianName || 'Guardian';
        return {
          studentName: stu.personal.fullName,
          guardianName: gName,
          phone: stu.guardian?.smsNumber || 'N/A',
          message: `RESULT PUBLISHED: Dear ${gName}, ${stu.personal.fullName} scored ${total} marks (GPA: ${gpa}) in Mid-Term Examination 2026. Full marksheet is live on Guardian Portal.`,
        };
      });
    }

    return classStudents.map((stu) => {
      const gName = stu.guardian?.guardianName || 'Guardian';
      let msg = '';
      if (selectedCategory === 'Admission Information Confirmation') {
        msg = `Dear ${gName}, Admission of ${stu.personal.fullName} (ID: ${stu.id}, ${stu.personal.className}) at ${db.schoolInfo.name} is confirmed!`;
      } else if (selectedCategory === 'Exam Date Information') {
        msg = `Dear ${gName}, Annual Final Examination 2026 for ${stu.personal.className} commences on 2026-12-08 at 09:30 AM. Download Admit Card from Portal.`;
      } else if (selectedCategory === 'Exam Date Cancel Information') {
        msg = `NOTICE: Dear ${gName}, the scheduled ${stu.personal.className} assessment date has been rescheduled. ${customNote || 'Updated routine posted on Noticeboard.'}`;
      } else {
        msg = `INVITATION: Dear ${gName}, you are invited to the Parent-Teacher Meeting on ${meetingDate} at ${meetingTime} regarding ${stu.personal.fullName}. ${customNote}`;
      }
      return {
        studentName: stu.personal.fullName,
        guardianName: gName,
        phone: stu.guardian?.smsNumber || 'N/A',
        message: msg.trim(),
      };
    });
  };

  const previewRecipients = buildBatchPreview();
  const estimatedCost = (previewRecipients.length * rate).toFixed(2);

  const handleDispatchBatch = async () => {
    if (previewRecipients.length === 0) {
      notify('No matching recipients for this criteria', 'info');
      return;
    }
    const messages = previewRecipients.map((r) => ({
      ...r,
      category: selectedCategory,
    }));
    const res = await apiPost('/api/sms/send', { messages });
    setDb((prev) => ({
      ...prev,
      smsLogs: res.smsLogs,
      schoolInfo: res.schoolInfo,
    }));
    notify(`Dispatched ${res.sent} SMS message(s) to guardians ($${estimatedCost} charged)!`);
  };

  const handleTopUpCredits = async () => {
    const nextCredits = Number(db.schoolInfo.smsCredits || 0) + 500;
    const saved = await apiPut('/api/school-info', { smsCredits: nextCredits });
    setDb((prev) => ({ ...prev, schoolInfo: saved }));
    notify('Recharged +500 SMS Gateway Credits!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold mb-1">
            <AlertCircle className="w-3.5 h-3.5" /> [SMS Charge Applicable — ${rate.toFixed(2)} / SMS]
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Students Information to Parents SMS Service
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Automated &amp; bulk guardian SMS alerts for Admissions, Daily Absenteeism, Exam Absenteeism, Exam Dates, Cancellations, Results &amp; Parent Meetings.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div>
            <div className="text-xs text-slate-500">Available SMS Credits</div>
            <div className="text-xl font-extrabold text-ems-primary">
              {db.schoolInfo.smsCredits} SMS
            </div>
          </div>
          {!isGuardian && (
            <button
              type="button"
              onClick={handleTopUpCredits}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-ems-primary-soft text-ems-primary text-xs font-bold hover:bg-ems-primary hover:text-white transition cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> +500 Credits
            </button>
          )}
        </div>
      </div>

      {/* Interactive 7-Category SMS Dispatcher (Hidden for read-only Guardian view) */}
      {!isGuardian && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs">
            <h2 className="font-bold text-sm text-slate-900">1. Choose SMS Notification Service</h2>
            <div className="space-y-1.5">
              {SMS_TYPES.map((type, idx) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedCategory(type)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    selectedCategory === type
                      ? 'bg-ems-primary text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {idx + 1}. {type}
                </button>
              ))}
            </div>

            <div className="pt-2 space-y-3 border-t border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Class Cohort
                </label>
                <select
                  value={targetClass}
                  onChange={(e) => setTargetClass(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  {db.classes.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCategory === 'Parent Meeting Invitation' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Date</label>
                    <input
                      type="date"
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                    <input
                      value={meetingTime}
                      onChange={(e) => setMeetingTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Optional Additional Note
                </label>
                <input
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Optional custom remark..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Live SMS Queue Preview & Charge Calculator */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between space-y-4 shadow-2xs">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-slate-900">
                  2. Auto-Generated Guardian SMS Queue ({previewRecipients.length} Recipients)
                </h2>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  Total Charge: ${estimatedCost}
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                {previewRecipients.map((rec, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>
                        To: {rec.guardianName} (Ward: {rec.studentName})
                      </span>
                      <span className="font-mono text-ems-primary">{rec.phone}</span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{rec.message}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleDispatchBatch}
              className="w-full py-3 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Send className="w-4 h-4" /> Dispatch {previewRecipients.length} SMS to Guardians [Charge ${estimatedCost}]
            </button>
          </div>
        </div>
      )}

      {/* Sent SMS Delivery History */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-ems-primary" />
            Guardian SMS Delivery Log ({db.smsLogs.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left">
                <th className="p-3.5 font-bold text-slate-600">Sent Timestamp</th>
                <th className="p-3.5 font-bold text-slate-600">SMS Service Type</th>
                <th className="p-3.5 font-bold text-slate-600">Guardian &amp; Phone</th>
                <th className="p-3.5 font-bold text-slate-600">Message Content</th>
                <th className="p-3.5 font-bold text-slate-600">Charge</th>
                <th className="p-3.5 font-bold text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {db.smsLogs.map((log) => (
                <tr key={log.id}>
                  <td className="p-3.5 whitespace-nowrap text-slate-500">{log.sentAt}</td>
                  <td className="p-3.5 font-bold text-ems-primary">{log.category}</td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900">{log.guardianName}</div>
                    <div className="font-mono text-slate-500">{log.phone}</div>
                  </td>
                  <td className="p-3.5 text-slate-600 max-w-md">{log.message}</td>
                  <td className="p-3.5 font-semibold text-amber-700">${Number(log.charge).toFixed(2)}</td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      <CheckCircle2 className="w-3 h-3" /> {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
