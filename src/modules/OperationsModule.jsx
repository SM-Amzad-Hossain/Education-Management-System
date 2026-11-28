import React, { useState } from 'react';
import {
  BookOpen,
  Boxes,
  IdCard,
  Printer,
  Plus,
  RotateCcw,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function OperationsModule() {
  const { db, setDb, activeRole, createRecord, apiPost, notify } = useApp();
  const [subTab, setSubTab] = useState(
    activeRole === 'Librarian' ? 'library' : 'documents'
  );

  const [docStudentId, setDocStudentId] = useState('STU-2026-001');
  const [docType, setDocType] = useState('idCard');

  const [bookForm, setBookForm] = useState({
    isbn: '',
    title: '',
    author: '',
    category: 'Science',
    rackNo: 'R-B1',
    totalCopies: 10,
  });

  const [issueForm, setIssueForm] = useState({
    bookId: 'BK-101',
    borrowerName: 'Zara Mehjabin (Class 10)',
    dueDate: '2026-12-14',
  });

  const [invForm, setInvForm] = useState({
    itemName: '',
    category: 'Science Lab',
    location: 'Lab 2',
    quantity: 20,
    minStock: 5,
    unit: 'Units',
    condition: 'New',
  });

  if (!db) return null;

  const selectedStu =
    db.students.find((s) => s.id === docStudentId) || db.students[0];
  const seatAssignment = db.seatPlans.find((sp) => sp.studentId === selectedStu?.id);
  const stuExamRoutine = db.examRoutines.filter(
    (er) => er.className === selectedStu?.personal?.className
  );

  const handleIssueBook = async (e) => {
    e.preventDefault();
    try {
      const res = await apiPost('/api/library/issue', {
        ...issueForm,
        borrowerId: 'STU',
      });
      setDb((prev) => ({
        ...prev,
        books: res.books,
        bookIssues: res.bookIssues,
      }));
      notify(`Issued book: ${res.issue.bookTitle}`);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleReturnBook = async (id) => {
    const res = await apiPost(`/api/library/return/${id}`);
    setDb((prev) => ({
      ...prev,
      books: res.books,
      bookIssues: res.bookIssues,
    }));
    notify('Book returned to library stock!');
  };

  const isStudentOrGuardian = activeRole === 'Student' || activeRole === 'Guardian';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Auto-Generated Documents, Library &amp; Inventory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            One-click printable Student ID Cards, Admit Cards &amp; Certificates, Library Circulation, and School Asset Inventory.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('documents')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'documents'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <IdCard className="w-4 h-4" /> Auto-Generated Documents
          </button>
          <button
            type="button"
            onClick={() => setSubTab('library')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              subTab === 'library'
                ? 'bg-ems-primary text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" /> Library Management
          </button>
          {!isStudentOrGuardian && (
            <button
              type="button"
              onClick={() => setSubTab('inventory')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                subTab === 'inventory'
                  ? 'bg-ems-primary text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              <Boxes className="w-4 h-4" /> Inventory Management
            </button>
          )}
        </div>
      </div>

      {/* 1. AUTO-GENERATED DOCUMENTS */}
      {subTab === 'documents' && selectedStu && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4 no-print">
            <div className="flex flex-wrap gap-3 items-center">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Student</label>
                <select
                  value={docStudentId}
                  onChange={(e) => setDocStudentId(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                >
                  {db.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.personal.fullName} ({s.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">Document Type</label>
                <div className="inline-flex gap-1.5">
                  {[
                    { id: 'idCard', label: 'Student ID Card' },
                    { id: 'admitCard', label: 'Exam Admit Card' },
                    { id: 'certificate', label: 'Studentship Certificate' },
                  ].map((dt) => (
                    <button
                      key={dt.id}
                      type="button"
                      onClick={() => setDocType(dt.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        docType === dt.id
                          ? 'bg-ems-primary text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {dt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Print / Download Document
            </button>
          </div>

          <div className="print-area flex justify-center">
            {docType === 'idCard' && (
              <div className="w-full max-w-sm bg-white rounded-3xl border-2 border-slate-300 overflow-hidden shadow-xl">
                <div className="bg-ems-primary text-white p-5 text-center">
                  <GraduationCap className="w-8 h-8 mx-auto mb-1" />
                  <div className="font-extrabold text-sm">{db.schoolInfo.name}</div>
                  <div className="text-[11px] opacity-85">STUDENT IDENTITY CARD • {db.schoolInfo.academicYear}</div>
                </div>
                <div className="p-6 text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-ems-primary-soft text-ems-primary font-extrabold text-2xl flex items-center justify-center mx-auto border border-ems-primary-soft">
                    {selectedStu.personal.fullName
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900">
                      {selectedStu.personal.fullName}
                    </div>
                    <div className="text-xs font-mono font-bold text-ems-primary">
                      {selectedStu.id} • Roll #{selectedStu.rollNo}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-left text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <div><strong>Class:</strong> {selectedStu.personal.className}</div>
                    <div><strong>Section:</strong> {selectedStu.personal.section}</div>
                    <div><strong>Group:</strong> {selectedStu.personal.group}</div>
                    <div><strong>Blood:</strong> {selectedStu.personal.bloodGroup}</div>
                    <div className="col-span-2">
                      <strong>Emergency:</strong> {selectedStu.guardian?.smsNumber}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {docType === 'admitCard' && (
              <div className="w-full max-w-3xl bg-white rounded-2xl border-2 border-slate-800 p-8 space-y-5 text-xs">
                <div className="text-center border-b-2 border-slate-800 pb-4">
                  <div className="text-xl font-extrabold text-slate-900">{db.schoolInfo.name}</div>
                  <div className="text-slate-500">{db.schoolInfo.address}</div>
                  <div className="mt-2 inline-block px-4 py-1 rounded bg-slate-900 text-white font-bold uppercase tracking-wider">
                    EXAMINATION ADMIT CARD — ANNUAL FINAL EXAMINATION 2026
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div><strong>Candidate:</strong> {selectedStu.personal.fullName}</div>
                  <div><strong>Student ID:</strong> {selectedStu.id}</div>
                  <div><strong>Roll No:</strong> #{selectedStu.rollNo}</div>
                  <div><strong>Class &amp; Section:</strong> {selectedStu.personal.className} ({selectedStu.personal.section})</div>
                  <div><strong>Assigned Hall:</strong> {seatAssignment?.hallName || 'Main Hall A'}</div>
                  <div><strong>Seat Number:</strong> {seatAssignment?.seatLabel || 'A1-R1C1'}</div>
                </div>

                <table className="w-full border border-slate-300">
                  <thead className="bg-slate-100">
                    <tr className="text-left border-b border-slate-300">
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Time</th>
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5">Exam Hall</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {stuExamRoutine.map((er) => (
                      <tr key={er.id}>
                        <td className="p-2.5 font-bold">{er.date}</td>
                        <td className="p-2.5">{er.time}</td>
                        <td className="p-2.5 font-bold">{er.subject}</td>
                        <td className="p-2.5">{er.hallName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="pt-8 flex justify-between text-xs font-bold">
                  <span>Candidate Signature</span>
                  <span>Controller of Examinations • {db.schoolInfo.principalName}</span>
                </div>
              </div>
            )}

            {docType === 'certificate' && (
              <div className="w-full max-w-3xl bg-white rounded-2xl border-4 border-double border-slate-700 p-10 space-y-6 text-center">
                <div>
                  <div className="text-2xl font-extrabold text-slate-900">{db.schoolInfo.name}</div>
                  <div className="text-xs text-slate-500">{db.schoolInfo.address}</div>
                </div>
                <div className="inline-block px-5 py-1.5 rounded-full bg-ems-primary-soft text-ems-primary font-extrabold text-sm uppercase tracking-widest">
                  Bonafide Studentship &amp; Testimonial Certificate
                </div>
                <p className="text-sm text-slate-700 leading-loose text-left">
                  This is to certify that <strong>{selectedStu.personal.fullName}</strong> (Student ID:{' '}
                  <strong>{selectedStu.id}</strong>, Roll No: <strong>#{selectedStu.rollNo}</strong>), child of{' '}
                  <strong>{selectedStu.guardian?.fatherName}</strong> and{' '}
                  <strong>{selectedStu.guardian?.motherName || 'Parent'}</strong>, is a regular bonafide student of{' '}
                  <strong>{selectedStu.personal.className}</strong> ({selectedStu.personal.group} Track) during the{' '}
                  <strong>{db.schoolInfo.academicYear}</strong> academic session. According to institutional records, their date of birth is{' '}
                  <strong>{selectedStu.personal.dob}</strong> and their moral character and academic conduct are exemplary.
                </p>
                <div className="pt-10 flex justify-between text-xs font-bold text-slate-800">
                  <span>Date: 2026-11-28</span>
                  <span>{db.schoolInfo.principalName} — Principal</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. LIBRARY MANAGEMENT */}
      {subTab === 'library' && (
        <div className="space-y-6">
          {!isStudentOrGuardian && (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Add Book */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const copies = Number(bookForm.totalCopies || 5);
                  await createRecord(
                    'books',
                    { ...bookForm, totalCopies: copies, availableCopies: copies },
                    `Added "${bookForm.title}" to Library Catalog`
                  );
                  setBookForm({ ...bookForm, isbn: '', title: '', author: '' });
                }}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs"
              >
                <h2 className="font-bold text-sm text-slate-900">Add Book to Catalog</h2>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Book Title *"
                    value={bookForm.title}
                    onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                    className="col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    required
                    placeholder="Author *"
                    value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    placeholder="ISBN"
                    value={bookForm.isbn}
                    onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> Add Book
                </button>
              </form>

              {/* Issue Book */}
              <form
                onSubmit={handleIssueBook}
                className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs"
              >
                <h2 className="font-bold text-sm text-slate-900">Issue Book to Student / Teacher</h2>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={issueForm.bookId}
                    onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
                    className="col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  >
                    {db.books.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} (Available: {b.availableCopies}/{b.totalCopies})
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Borrower Name *"
                    value={issueForm.borrowerName}
                    onChange={(e) => setIssueForm({ ...issueForm, borrowerName: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    type="date"
                    value={issueForm.dueDate}
                    onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                >
                  Issue Selected Book
                </button>
              </form>
            </div>
          )}

          {/* Circulation Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-6 py-4 border-b border-slate-200 font-bold text-sm">
              Active Book Issues &amp; Returns
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5">Book Title</th>
                  <th className="p-3.5">Borrower</th>
                  <th className="p-3.5">Issue → Due Date</th>
                  <th className="p-3.5">Status</th>
                  {!isStudentOrGuardian && <th className="p-3.5 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.bookIssues.map((iss) => (
                  <tr key={iss.id}>
                    <td className="p-3.5 font-bold text-slate-900">{iss.bookTitle}</td>
                    <td className="p-3.5">{iss.borrowerName}</td>
                    <td className="p-3.5 text-slate-500">
                      {iss.issueDate} → {iss.dueDate}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          iss.status === 'Returned'
                            ? 'bg-emerald-100 text-emerald-800'
                            : iss.status === 'Overdue'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {iss.status}
                      </span>
                    </td>
                    {!isStudentOrGuardian && (
                      <td className="p-3.5 text-right">
                        {iss.status !== 'Returned' && (
                          <button
                            type="button"
                            onClick={() => handleReturnBook(iss.id)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white font-bold cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" /> Mark Returned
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

      {/* 3. INVENTORY MANAGEMENT */}
      {subTab === 'inventory' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord(
                'inventory',
                {
                  ...invForm,
                  quantity: Number(invForm.quantity),
                  minStock: Number(invForm.minStock),
                  lastUpdated: '2026-11-28',
                },
                `Added inventory item ${invForm.itemName}`
              );
              setInvForm({ ...invForm, itemName: '' });
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-4 gap-3.5 shadow-2xs"
          >
            <input
              required
              placeholder="Asset / Item Name *"
              value={invForm.itemName}
              onChange={(e) => setInvForm({ ...invForm, itemName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <input
              placeholder="Category (Science Lab / IT)"
              value={invForm.category}
              onChange={(e) => setInvForm({ ...invForm, category: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <input
              type="number"
              placeholder="Quantity"
              value={invForm.quantity}
              onChange={(e) => setInvForm({ ...invForm, quantity: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="py-2 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              + Add Inventory Stock
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5">Item Name</th>
                  <th className="p-3.5">Category &amp; Location</th>
                  <th className="p-3.5">In Stock</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.inventory.map((item) => {
                  const low = item.quantity <= item.minStock;
                  return (
                    <tr key={item.id}>
                      <td className="p-3.5 font-bold text-slate-900">{item.itemName}</td>
                      <td className="p-3.5 text-slate-600">
                        {item.category} • {item.location}
                      </td>
                      <td className="p-3.5 font-extrabold">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold ${
                            low
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {low ? 'Low Stock — Reorder' : item.condition}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
