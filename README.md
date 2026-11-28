# Education Management System (EMS) & Dynamic School Website

> *"Education is the backbone of a nation."* — Complete web-based **Education Management System** with an integrated **Dynamic Public School Website**, **9 Role-Based User Portals**, **12 Default Themes**, **35+ Default Languages (+ Unlimited Custom Languages)**, **Automated Parent SMS Service**, and **14 Institutional Reports**.

---

## Core Objectives

1. **Error-Free Student Admission Information** — Replaces manual admission registers with a structured 4-part digital dossier (Personal, Health, Skills & Achievements, Guardian) and an online website application queue.
2. **Error-Free Teacher / Employee / Staff HR Information** — Structured 5-part employee profiles (Personal, Family, Academic, Professional, Skills/Training) integrated with monthly payroll disbursement.
3. **Trouble-Free Digital Attendance System** — Daily Student and Teacher/Staff attendance rosters with holiday calendar awareness, leave approvals, and automatic absentee SMS alerts.
4. **Accurate Examination & Result Processing** — Subject-wise marks entry with automatic Letter Grade/GPA calculation, **Ranking Based On Total Marks**, and **Individual Subject-Wise Ranking**.
5. **Transparent Financial & Accounting Ledger** — Debit/Credit Head setup, Income & Expense vouchers, Bank Deposit & Withdrawal tracking, and integrated Online Student Fee Payment.

---

## 9 Role-Based User Types

Switch instantaneously among all 9 user roles from the top command bar (with live RBAC enforcement configurable in *Administration → System User Authorization Setup*):

1. **Super Admin** — Unrestricted system setup, RBAC matrix, and full ERP governance
2. **Admin** — School operations, admissions, HR, academics, CMS, and reports
3. **Teacher** — Routines, daily student attendance, exam result entry, rankings, and leaves
4. **Student** — Self-service portal for routines, attendance, results, online fee payment, ID & Admit Card
5. **Front Desk** — Online admission queue approval, student admission, contact inbox, and notices
6. **Staff** — Attendance check-in, leave management, notices, and payroll status
7. **Librarian** — Book catalog, student/faculty issue & return circulation, and overdue tracking
8. **Guardian** — Ward attendance monitoring, exam merit rankings, SMS inbox, and online fee payment
9. **Accountant** — Chart of Debit/Credit heads, Income/Expense vouchers, Bank ledger, payroll, and financial reports

---

## Modules Overview

### Backend ERP Modules
- **Administration (11 Setups):** System User Group, System User, System User Authorization Matrix, Class, Section, Student Group, Subject, Staff Designation, Student Routine, Student Hall, and Student Seat Setup.
- **Student Admission:** 4-Part Admission Form (Personal, Health, Personal Skilled & Achievement, Guardian) + Website Applications Queue.
- **Employee / Teacher / Staff:** 5-Part HR Onboarding (Personal, Family, Academic, Professional, Skills/Training) + Monthly Payroll Sheet.
- **Attendance:** Student Attendance, Teacher/Staff Attendance, Leave Management, and Holiday Setup.
- **Result:** Student Exam Setup, Exam Routine Setup, Student Exam Result Entry, Ranking Based On Total Marks, and Individual Subject-Wise Ranking.
- **Accounts:** Student Fees & Online Payment Gateway, Income, Expense, Bank Deposit, Withdraw from Bank, Credit Head Setup, and Debit Head Setup.
- **Reports (All 14 Necessary Reports):**
  1. Student Daily Attendance
  2. Student’s Result (Official Marksheet)
  3. Student Details
  4. Teacher / Staff Attendance
  5. Student List Report (For Each Class)
  6. Class Wise Student Routine
  7. Teacher Details Report
  8. Teacher / Staff List
  9. All Income By Date
  10. Head Wise Income By Month
  11. Head Wise Monthly Income by Financial Year
  12. All Expense By Date
  13. Head Wise Expense By Month
  14. Head Wise Monthly Expense By Year
- **Parents SMS Service (`[SMS Charge Applicable]`):**
  - Admission Information Confirmation
  - Student Attendance Report Each Day (If Not Come)
  - Student Attendance Report Each Exam (If Not Come)
  - Exam Date Information
  - Exam Date Cancel Information
  - Exam Result Send to Guardian
  - Parent Meeting Invitation
- **Operations & Auto-Generated Documents:** Library Management, Inventory Management, Printable Student ID Card, Exam Admit Card, and Studentship Certificate.

### Dynamic Frontend Website
- **Home:** Hero banner, live institutional stats, Objectives, 9 Role Portals, 12 Key Features & 19 Key Benefits.
- **Noticeboard:** Live circulars published from Backend CMS.
- **Event List:** Events created by Admin in Frontend Website Settings.
- **School Gallery:** Photo gallery displaying images allowed by Admin (`allowedOnWebsite`), with category filters and lightbox.
- **Admission Form:** Online/Printable admission form synced directly with Backend Front Desk Queue.
- **Teacher Profiles:** Faculty profiles with academic credentials, subjects taught, and contact details.
- **Contact Page:** Campus contact directory + interactive viewer inquiry form synced with Backend Inbox.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start unified Express API + Vite server in development (binds 0.0.0.0:3000)
npm run dev

# Build production bundle & run production server
npm run build
npm start
```
