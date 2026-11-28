import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { getDb, saveDb, resetDb } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_COLLECTIONS = new Set([
  'branches',
  'branchTransfers',
  'userGroups',
  'users',
  'classes',
  'sections',
  'studentGroups',
  'subjects',
  'designations',
  'routines',
  'halls',
  'seatPlans',
  'students',
  'employees',
  'holidays',
  'leaves',
  'studentAttendance',
  'staffAttendance',
  'exams',
  'examRoutines',
  'examResults',
  'creditHeads',
  'debitHeads',
  'incomes',
  'expenses',
  'bankTransactions',
  'studentFees',
  'payrolls',
  'smsTemplates',
  'smsLogs',
  'books',
  'bookIssues',
  'inventory',
  'notices',
  'events',
  'gallery',
  'onlineAdmissions',
  'contactInquiries',
]);

export function computeGrade(total, fullMarks = 100, attendance = 'Present') {
  if (attendance === 'Absent') {
    return { letterGrade: 'F', gradePoint: 0.0 };
  }
  const pct = fullMarks > 0 ? (total / fullMarks) * 100 : 0;
  if (pct >= 80) return { letterGrade: 'A+', gradePoint: 5.0 };
  if (pct >= 70) return { letterGrade: 'A', gradePoint: 4.0 };
  if (pct >= 60) return { letterGrade: 'A-', gradePoint: 3.5 };
  if (pct >= 50) return { letterGrade: 'B', gradePoint: 3.0 };
  if (pct >= 40) return { letterGrade: 'C', gradePoint: 2.0 };
  if (pct >= 33) return { letterGrade: 'D', gradePoint: 1.0 };
  return { letterGrade: 'F', gradePoint: 0.0 };
}

function nowTimestamp() {
  const d = new Date();
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mi = String(d.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function todayStr() {
  return '2026-11-28';
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  // Ensure iframe preview compatibility and permissive host handling
  app.use((req, res, next) => {
    res.removeHeader('X-Frame-Options');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.use(express.json({ limit: '5mb' }));

  // Health & Bootstrap
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: nowTimestamp() });
  });

  app.get('/api/bootstrap', (_req, res) => {
    res.json(getDb());
  });

  app.post('/api/reset', (_req, res) => {
    const db = resetDb();
    res.json({ message: 'Database reset to demo seed data', db });
  });

  // Update school info / settings / SMS recharge
  app.put('/api/school-info', (req, res) => {
    const db = getDb();
    db.schoolInfo = { ...db.schoolInfo, ...req.body };
    saveDb(db);
    res.json(db.schoolInfo);
  });

  // Update Role Authorization Matrix
  app.put('/api/authorizations', (req, res) => {
    const db = getDb();
    db.authorizations = { ...db.authorizations, ...req.body };
    saveDb(db);
    res.json(db.authorizations);
  });

  // Generic Collection CRUD
  app.post('/api/collection/:name', (req, res) => {
    const { name } = req.params;
    if (!ALLOWED_COLLECTIONS.has(name)) {
      return res.status(400).json({ error: `Unknown collection: ${name}` });
    }
    const db = getDb();
    const item = {
      id: req.body.id || `${name.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-5)}`,
      ...req.body,
    };
    db[name].unshift(item);
    saveDb(db);
    res.status(201).json(item);
  });

  app.put('/api/collection/:name/:id', (req, res) => {
    const { name, id } = req.params;
    if (!ALLOWED_COLLECTIONS.has(name)) {
      return res.status(400).json({ error: `Unknown collection: ${name}` });
    }
    const db = getDb();
    const idx = db[name].findIndex((x) => x.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Record not found' });
    }
    db[name][idx] = { ...db[name][idx], ...req.body, id };
    saveDb(db);
    res.json(db[name][idx]);
  });

  app.delete('/api/collection/:name/:id', (req, res) => {
    const { name, id } = req.params;
    if (!ALLOWED_COLLECTIONS.has(name)) {
      return res.status(400).json({ error: `Unknown collection: ${name}` });
    }
    const db = getDb();
    db[name] = db[name].filter((x) => x.id !== id);
    saveDb(db);
    res.json({ deleted: id });
  });

  // Bulk Student Attendance + Optional Auto-SMS to Absent Students' Guardians
  app.post('/api/attendance/students/bulk', (req, res) => {
    const { date, records = [], sendAbsentSms = false } = req.body;
    const db = getDb();
    let smsSentCount = 0;

    for (const rec of records) {
      const existingIdx = db.studentAttendance.findIndex(
        (a) => a.date === date && a.studentId === rec.studentId
      );
      const entry = {
        id: existingIdx >= 0 ? db.studentAttendance[existingIdx].id : `SA-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date,
        studentId: rec.studentId,
        studentName: rec.studentName,
        rollNo: rec.rollNo,
        className: rec.className,
        section: rec.section,
        status: rec.status,
        remarks: rec.remarks || '',
      };
      if (existingIdx >= 0) {
        db.studentAttendance[existingIdx] = entry;
      } else {
        db.studentAttendance.unshift(entry);
      }

      if (sendAbsentSms && rec.status === 'Absent') {
        const stu = db.students.find((s) => s.id === rec.studentId);
        if (stu) {
          const guardianName = stu.guardian?.guardianName || stu.guardian?.fatherName || 'Guardian';
          const phone = stu.guardian?.smsNumber || stu.guardian?.guardianPhone || 'N/A';
          const msg = `Dear ${guardianName}, Attendance Alert: Your ward ${rec.studentName} (Roll ${rec.rollNo}, ${rec.className}) was marked ABSENT on ${date}. Please contact Front Desk if unplanned.`;
          db.smsLogs.unshift({
            id: `SMS-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            sentAt: nowTimestamp(),
            category: 'Student Attendance Report Each Day (If Not Come)',
            studentName: rec.studentName,
            guardianName,
            phone,
            message: msg,
            charge: db.schoolInfo.smsRatePerMsg,
            status: 'Delivered',
          });
          db.schoolInfo.smsCredits = Math.max(0, db.schoolInfo.smsCredits - 1);
          smsSentCount += 1;
        }
      }
    }

    saveDb(db);
    res.json({ saved: records.length, smsSentCount, studentAttendance: db.studentAttendance, smsLogs: db.smsLogs, schoolInfo: db.schoolInfo });
  });

  // Bulk Teacher / Staff Attendance
  app.post('/api/attendance/staff/bulk', (req, res) => {
    const { date, records = [] } = req.body;
    const db = getDb();
    for (const rec of records) {
      const existingIdx = db.staffAttendance.findIndex(
        (a) => a.date === date && a.employeeId === rec.employeeId
      );
      const entry = {
        id: existingIdx >= 0 ? db.staffAttendance[existingIdx].id : `STA-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date,
        employeeId: rec.employeeId,
        employeeName: rec.employeeName,
        category: rec.category,
        designation: rec.designation,
        checkIn: rec.checkIn || '08:00 AM',
        checkOut: rec.checkOut || '04:00 PM',
        status: rec.status,
        remarks: rec.remarks || '',
      };
      if (existingIdx >= 0) {
        db.staffAttendance[existingIdx] = entry;
      } else {
        db.staffAttendance.unshift(entry);
      }
    }
    saveDb(db);
    res.json({ saved: records.length, staffAttendance: db.staffAttendance });
  });

  // Bulk Exam Result Entry with Automatic Grade & Exam-Absent SMS Option
  app.post('/api/results/bulk', (req, res) => {
    const { examName, className, section, subject, fullMarks = 100, entries = [], sendExamAbsentSms = false } = req.body;
    const db = getDb();
    let smsSentCount = 0;

    for (const item of entries) {
      const written = item.attendance === 'Absent' ? 0 : Number(item.written || 0);
      const mcq = item.attendance === 'Absent' ? 0 : Number(item.mcq || 0);
      const practical = item.attendance === 'Absent' ? 0 : Number(item.practical || 0);
      const total = written + mcq + practical;
      const { letterGrade, gradePoint } = computeGrade(total, fullMarks, item.attendance || 'Present');

      const idx = db.examResults.findIndex(
        (r) => r.examName === examName && r.studentId === item.studentId && r.subject === subject
      );
      const record = {
        id: idx >= 0 ? db.examResults[idx].id : `RES-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        examName,
        studentId: item.studentId,
        studentName: item.studentName,
        rollNo: item.rollNo,
        className,
        section: item.section || section,
        subject,
        written,
        mcq,
        practical,
        total,
        letterGrade,
        gradePoint,
        attendance: item.attendance || 'Present',
      };
      if (idx >= 0) {
        db.examResults[idx] = record;
      } else {
        db.examResults.push(record);
      }

      if (sendExamAbsentSms && item.attendance === 'Absent') {
        const stu = db.students.find((s) => s.id === item.studentId);
        if (stu) {
          const guardianName = stu.guardian?.guardianName || 'Guardian';
          const phone = stu.guardian?.smsNumber || stu.guardian?.guardianPhone || 'N/A';
          db.smsLogs.unshift({
            id: `SMS-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            sentAt: nowTimestamp(),
            category: 'Student Attendance Report Each Exam (If Not Come)',
            studentName: item.studentName,
            guardianName,
            phone,
            message: `URGENT EXAM ALERT: Dear ${guardianName}, ${item.studentName} (Roll ${item.rollNo}) was ABSENT in ${subject} exam (${examName}). Contact Exam Cell immediately.`,
            charge: db.schoolInfo.smsRatePerMsg,
            status: 'Delivered',
          });
          db.schoolInfo.smsCredits = Math.max(0, db.schoolInfo.smsCredits - 1);
          smsSentCount += 1;
        }
      }
    }

    saveDb(db);
    res.json({ saved: entries.length, smsSentCount, examResults: db.examResults, smsLogs: db.smsLogs, schoolInfo: db.schoolInfo });
  });

  // Online Fee Payment / Counter Fee Payment -> Auto-posts Income Voucher
  app.post('/api/fees/:id/pay', (req, res) => {
    const { id } = req.params;
    const { paymentMethod = 'Online Card Payment' } = req.body;
    const db = getDb();
    const fee = db.studentFees.find((f) => f.id === id);
    if (!fee) return res.status(404).json({ error: 'Fee invoice not found' });
    if (fee.status === 'Paid') return res.json({ fee, incomes: db.incomes });

    const receiptNo = `RCPT-${Math.floor(1000 + Math.random() * 9000)}`;
    fee.status = 'Paid';
    fee.paidDate = todayStr();
    fee.paymentMethod = paymentMethod;
    fee.receiptNo = receiptNo;

    const headName = fee.feeTitle.toLowerCase().includes('exam')
      ? 'Examination & Assessment Fees'
      : 'Monthly Tuition Fees';

    db.incomes.unshift({
      id: `INC-${Date.now().toString().slice(-6)}`,
      date: todayStr(),
      financialYear: db.schoolInfo.financialYear,
      headName,
      payer: `${fee.studentName} (${fee.studentId})`,
      paymentMethod,
      voucherNo: receiptNo,
      amount: Number(fee.amount),
      description: `${fee.feeTitle} — ${fee.className}`,
    });

    saveDb(db);
    res.json({ fee, incomes: db.incomes, studentFees: db.studentFees });
  });

  // Staff Payroll Disbursement -> Auto-posts Expense Voucher
  app.post('/api/payrolls/:id/pay', (req, res) => {
    const { id } = req.params;
    const db = getDb();
    const payroll = db.payrolls.find((p) => p.id === id);
    if (!payroll) return res.status(404).json({ error: 'Payroll record not found' });
    if (payroll.status === 'Paid') return res.json({ payroll, expenses: db.expenses });

    payroll.status = 'Paid';
    payroll.paidDate = todayStr();

    db.expenses.unshift({
      id: `EXP-${Date.now().toString().slice(-6)}`,
      date: todayStr(),
      financialYear: db.schoolInfo.financialYear,
      headName: 'Faculty & Staff Payroll',
      payee: `${payroll.employeeName} (${payroll.designation})`,
      paymentMethod: 'Bank Transfer',
      voucherNo: `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
      amount: Number(payroll.netSalary),
      description: `Salary Disbursement for ${payroll.month}`,
    });

    saveDb(db);
    res.json({ payroll, payrolls: db.payrolls, expenses: db.expenses });
  });

  // SMS Service Dispatch (Single or Bulk)
  app.post('/api/sms/send', (req, res) => {
    const { messages = [] } = req.body;
    const db = getDb();
    const rate = Number(db.schoolInfo.smsRatePerMsg || 0.02);
    const created = [];

    for (const m of messages) {
      const entry = {
        id: `SMS-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sentAt: nowTimestamp(),
        category: m.category,
        studentName: m.studentName || 'All Selected Students',
        guardianName: m.guardianName || 'Guardian',
        phone: m.phone || 'N/A',
        message: m.message,
        charge: rate,
        status: 'Delivered',
      };
      db.smsLogs.unshift(entry);
      created.push(entry);
      db.schoolInfo.smsCredits = Math.max(0, db.schoolInfo.smsCredits - 1);
    }

    saveDb(db);
    res.json({ sent: created.length, smsLogs: db.smsLogs, schoolInfo: db.schoolInfo });
  });

  // Library Book Issue & Return
  app.post('/api/library/issue', (req, res) => {
    const { bookId, borrowerId, borrowerName, dueDate } = req.body;
    const db = getDb();
    const book = db.books.find((b) => b.id === bookId);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.availableCopies <= 0) return res.status(400).json({ error: 'No copies currently available' });

    book.availableCopies -= 1;
    const issue = {
      id: `ISS-${Date.now().toString().slice(-5)}`,
      bookId: book.id,
      bookTitle: book.title,
      borrowerId,
      borrowerName,
      issueDate: todayStr(),
      dueDate: dueDate || '2026-12-12',
      returnDate: '',
      status: 'Issued',
      fine: 0,
    };
    db.bookIssues.unshift(issue);
    saveDb(db);
    res.json({ issue, books: db.books, bookIssues: db.bookIssues });
  });

  app.post('/api/library/return/:id', (req, res) => {
    const { id } = req.params;
    const db = getDb();
    const issue = db.bookIssues.find((i) => i.id === id);
    if (!issue) return res.status(404).json({ error: 'Issue record not found' });
    if (issue.status !== 'Returned') {
      issue.status = 'Returned';
      issue.returnDate = todayStr();
      const book = db.books.find((b) => b.id === issue.bookId);
      if (book && book.availableCopies < book.totalCopies) {
        book.availableCopies += 1;
      }
    }
    saveDb(db);
    res.json({ issue, books: db.books, bookIssues: db.bookIssues });
  });

  // Approve Online Admission Application -> Enroll Student + Send Confirmation SMS
  app.post('/api/admissions/:id/approve', (req, res) => {
    const { id } = req.params;
    const { sendSms = true, section = 'Section A' } = req.body || {};
    const db = getDb();
    const appRec = db.onlineAdmissions.find((a) => a.id === id);
    if (!appRec) return res.status(404).json({ error: 'Application not found' });
    if (appRec.status === 'Approved & Enrolled') {
      return res.json({ application: appRec, students: db.students, smsLogs: db.smsLogs });
    }

    const nextNum = String(db.students.length + 1).padStart(3, '0');
    const studentId = `STU-2026-${nextNum}`;
    const classDigits = (appRec.applyingClass.match(/\d+/) || ['8'])[0];
    const rollNo = `${classDigits}${String(db.students.length + 10).slice(-2)}`;

    const newStudent = {
      id: studentId,
      rollNo,
      branchName: appRec.preferredBranch || 'Ashburn Main Campus (HQ)',
      personal: {
        fullName: appRec.applicantName,
        dob: appRec.dob,
        gender: appRec.gender,
        bloodGroup: appRec.bloodGroup || 'O+',
        religion: 'Not Specified',
        nationality: 'American',
        className: appRec.applyingClass,
        section,
        group: appRec.preferredGroup || 'General',
        email: appRec.guardianEmail,
        phone: appRec.guardianPhone,
        presentAddress: appRec.address,
        permanentAddress: appRec.address,
        admissionDate: todayStr(),
        status: 'Active',
      },
      health: {
        height: 'N/A',
        weight: 'N/A',
        vision: '6/6 Normal',
        allergies: 'None reported',
        chronicConditions: 'None',
        vaccinationStatus: 'Verified',
        doctorPhone: '',
        medicalNotes: appRec.healthNotes || 'Cleared on admission',
      },
      skills: {
        skills: appRec.skillsSummary || 'General Academics',
        achievements: '',
        clubs: '',
        sports: '',
      },
      guardian: {
        fatherName: appRec.guardianName,
        fatherOccupation: '',
        fatherPhone: appRec.guardianPhone,
        motherName: '',
        motherOccupation: '',
        motherPhone: '',
        guardianName: appRec.guardianName,
        guardianRelation: appRec.guardianRelation || 'Parent',
        guardianPhone: appRec.guardianPhone,
        guardianEmail: appRec.guardianEmail,
        smsNumber: appRec.guardianPhone,
        annualIncome: '',
      },
    };

    db.students.unshift(newStudent);
    appRec.status = 'Approved & Enrolled';
    appRec.enrolledStudentId = studentId;

    if (sendSms) {
      db.smsLogs.unshift({
        id: `SMS-${Date.now().toString().slice(-5)}`,
        sentAt: nowTimestamp(),
        category: 'Admission Information Confirmation',
        studentName: newStudent.personal.fullName,
        guardianName: appRec.guardianName,
        phone: appRec.guardianPhone,
        message: `Dear ${appRec.guardianName}, Congratulations! Admission of ${newStudent.personal.fullName} (ID: ${studentId}, Roll: ${rollNo}, ${appRec.applyingClass}) at ${db.schoolInfo.name} is confirmed!`,
        charge: db.schoolInfo.smsRatePerMsg,
        status: 'Delivered',
      });
      db.schoolInfo.smsCredits = Math.max(0, db.schoolInfo.smsCredits - 1);
    }

    saveDb(db);
    res.json({
      student: newStudent,
      application: appRec,
      students: db.students,
      onlineAdmissions: db.onlineAdmissions,
      smsLogs: db.smsLogs,
      schoolInfo: db.schoolInfo,
    });
  });

  // Inter-Branch Student or Employee Transfer
  app.post('/api/branches/transfer', (req, res) => {
    const { entityType, entityId, toBranch, reason = 'Administrative Campus Transfer', approvedBy = 'Super Admin' } = req.body;
    const db = getDb();
    if (!db.branchTransfers) db.branchTransfers = [];

    let entityName = '';
    let fromBranch = 'Ashburn Main Campus (HQ)';

    if (entityType === 'Student') {
      const stu = db.students.find((s) => s.id === entityId);
      if (!stu) return res.status(404).json({ error: 'Student not found' });
      fromBranch = stu.branchName || 'Ashburn Main Campus (HQ)';
      stu.branchName = toBranch;
      entityName = stu.personal.fullName;
    } else {
      const emp = db.employees.find((e) => e.id === entityId);
      if (!emp) return res.status(404).json({ error: 'Employee not found' });
      fromBranch = emp.branchName || 'Ashburn Main Campus (HQ)';
      emp.branchName = toBranch;
      entityName = emp.personal.fullName;
    }

    const log = {
      id: `TRF-${Date.now().toString().slice(-5)}`,
      date: todayStr(),
      entityType,
      entityId,
      entityName,
      fromBranch,
      toBranch,
      reason,
      approvedBy,
    };
    db.branchTransfers.unshift(log);
    saveDb(db);
    res.json({
      transfer: log,
      students: db.students,
      employees: db.employees,
      branchTransfers: db.branchTransfers,
    });
  });

  // Public Website Submissions
  app.post('/api/public/admissions', (req, res) => {
    const db = getDb();
    const record = {
      id: `ADM-WEB-${String(db.onlineAdmissions.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      submittedAt: nowTimestamp(),
      status: 'Pending Review',
      ...req.body,
    };
    db.onlineAdmissions.unshift(record);
    saveDb(db);
    res.status(201).json(record);
  });

  app.post('/api/public/contacts', (req, res) => {
    const db = getDb();
    const record = {
      id: `CNT-${String(db.contactInquiries.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-3)}`,
      submittedAt: nowTimestamp(),
      status: 'Unread',
      ...req.body,
    };
    db.contactInquiries.unshift(record);
    saveDb(db);
    res.status(201).json(record);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: ROOT_DIR,
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`EduSphere EMS Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
