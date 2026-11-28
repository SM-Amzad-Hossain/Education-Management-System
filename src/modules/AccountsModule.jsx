import React, { useState } from 'react';
import {
  CreditCard,
  TrendingUp,
  TrendingDown,
  Landmark,
  ArrowDownCircle,
  ArrowUpCircle,
  Plus,
  CheckCircle2,
  Printer,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Modal from '../components/Modal';

export default function AccountsModule() {
  const { db, setDb, activeRole, createRecord, deleteRecord, apiPost, notify } = useApp();
  const [subTab, setSubTab] = useState(
    activeRole === 'Student' || activeRole === 'Guardian' ? 'studentFees' : 'income'
  );
  const [payingFee, setPayingFee] = useState(null);
  const [paymentChannel, setPaymentChannel] = useState('Online Card (Visa •••• 4242)');
  const [receiptModal, setReceiptModal] = useState(null);

  const [incomeForm, setIncomeForm] = useState({
    date: '2026-11-28',
    financialYear: '2026-2027',
    headName: 'Monthly Tuition Fees',
    payer: '',
    paymentMethod: 'Bank Transfer',
    voucherNo: 'RV-1080',
    amount: '',
    description: '',
  });

  const [expenseForm, setExpenseForm] = useState({
    date: '2026-11-28',
    financialYear: '2026-2027',
    headName: 'Campus Utilities & Fiber Internet',
    payee: '',
    paymentMethod: 'Check',
    voucherNo: 'PV-2060',
    amount: '',
    description: '',
  });

  const [bankForm, setBankForm] = useState({
    date: '2026-11-28',
    bankName: 'City National Bank',
    accountNo: '0041-8892-110',
    referenceNo: '',
    actor: 'Mahmudul Hasan',
    amount: '',
    remarks: '',
  });

  const [headForm, setHeadForm] = useState({ code: '', name: '', description: '' });

  if (!db) return null;

  const isRestrictedPayer = activeRole === 'Student' || activeRole === 'Guardian';

  const totalIncome = db.incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalExpense = db.expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const totalDeposits = db.bankTransactions
    .filter((b) => b.type === 'Deposit')
    .reduce((s, b) => s + Number(b.amount || 0), 0);
  const totalWithdrawals = db.bankTransactions
    .filter((b) => b.type === 'Withdraw')
    .reduce((s, b) => s + Number(b.amount || 0), 0);
  const bankBalance = totalDeposits - totalWithdrawals;

  const handleConfirmOnlinePayment = async (e) => {
    e.preventDefault();
    if (!payingFee) return;
    const res = await apiPost(`/api/fees/${payingFee.id}/pay`, {
      paymentMethod: paymentChannel,
    });
    setDb((prev) => ({
      ...prev,
      studentFees: res.studentFees,
      incomes: res.incomes,
    }));
    setPayingFee(null);
    setReceiptModal(res.fee);
    notify(`Online payment completed! Receipt ${res.fee.receiptNo} generated.`);
  };

  const handleBankTransaction = async (e, type) => {
    e.preventDefault();
    const amt = Number(bankForm.amount || 0);
    if (type === 'Withdraw' && amt > bankBalance) {
      notify('Insufficient bank balance for this withdrawal!', 'error');
      return;
    }
    await createRecord(
      'bankTransactions',
      {
        ...bankForm,
        type,
        amount: amt,
        referenceNo:
          bankForm.referenceNo ||
          `${type === 'Deposit' ? 'DEP' : 'CHK'}-${Math.floor(10000 + Math.random() * 90000)}`,
      },
      `Recorded Bank ${type} of $${amt.toLocaleString()}`
    );
    setBankForm({ ...bankForm, referenceNo: '', amount: '', remarks: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Accounts, Banking &amp; Online Fee Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Error-free Debit/Credit Heads, Income, Expense, Bank Deposit, Withdraw from Bank &amp; Integrated Online Fee Payment.
          </p>
        </div>
      </div>

      {/* Financial Summary Cards */}
      {!isRestrictedPayer && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-xs font-bold text-slate-500 uppercase">Total Income</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
              ${totalIncome.toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-xs font-bold text-slate-500 uppercase">Total Expense</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1">
              ${totalExpense.toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-xs font-bold text-slate-500 uppercase">Net Cash Surplus</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              ${(totalIncome - totalExpense).toLocaleString()}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
            <div className="text-xs font-bold text-slate-500 uppercase">Net Bank Balance</div>
            <div className="text-2xl font-extrabold text-ems-primary mt-1">
              ${bankBalance.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
        {[
          { id: 'studentFees', label: 'Student Fees & Online Pay', icon: CreditCard, publicForStudent: true },
          { id: 'income', label: 'Income Ledger', icon: TrendingUp },
          { id: 'expense', label: 'Expense Ledger', icon: TrendingDown },
          { id: 'bankDeposit', label: 'Bank Deposit', icon: ArrowDownCircle },
          { id: 'bankWithdraw', label: 'Withdraw from Bank', icon: ArrowUpCircle },
          { id: 'creditHeads', label: 'Credit Head Setup', icon: Landmark },
          { id: 'debitHeads', label: 'Debit Head Setup', icon: Landmark },
        ]
          .filter((t) => (isRestrictedPayer ? t.publicForStudent : true))
          .map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  subTab === tab.id
                    ? 'bg-ems-primary text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            );
          })}
      </div>

      {/* 1. STUDENT FEES & ONLINE PAYMENT */}
      {subTab === 'studentFees' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-sm text-slate-900">
                Student Fees Invoices &amp; Online Payment Gateway
              </h2>
              <p className="text-xs text-slate-500">
                Pay fees online via Card, Mobile Wallet, or Net Banking — automatically records an Income Voucher and generates a Receipt!
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Invoice</th>
                  <th className="p-3.5 font-bold text-slate-600">Student</th>
                  <th className="p-3.5 font-bold text-slate-600">Fee Description</th>
                  <th className="p-3.5 font-bold text-slate-600">Due Date</th>
                  <th className="p-3.5 font-bold text-slate-600">Amount</th>
                  <th className="p-3.5 font-bold text-slate-600">Status</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.studentFees.map((fee) => (
                  <tr key={fee.id}>
                    <td className="p-3.5 font-mono font-bold text-ems-primary">{fee.id}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{fee.studentName}</div>
                      <div className="text-slate-500">{fee.className}</div>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-800">{fee.feeTitle}</td>
                    <td className="p-3.5 text-slate-500">{fee.dueDate}</td>
                    <td className="p-3.5 font-extrabold text-slate-900">${fee.amount}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          fee.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {fee.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {fee.status === 'Unpaid' ? (
                        <button
                          type="button"
                          onClick={() => setPayingFee(fee)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white font-bold cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Pay Online Now
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReceiptModal(fee)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" /> Receipt ({fee.receiptNo})
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. INCOME */}
      {subTab === 'income' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord(
                'incomes',
                { ...incomeForm, amount: Number(incomeForm.amount) },
                'Income voucher recorded!'
              );
              setIncomeForm({ ...incomeForm, payer: '', amount: '', description: '' });
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shadow-2xs"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={incomeForm.date}
                onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Credit Head *</label>
              <select
                value={incomeForm.headName}
                onChange={(e) => setIncomeForm({ ...incomeForm, headName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                {db.creditHeads.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payer / Source *</label>
              <input
                required
                value={incomeForm.payer}
                onChange={(e) => setIncomeForm({ ...incomeForm, payer: e.target.value })}
                placeholder="Student / Sponsor Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ($) *</label>
              <input
                type="number"
                required
                min={1}
                value={incomeForm.amount}
                onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                placeholder="1500"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <input
                value={incomeForm.description}
                onChange={(e) => setIncomeForm({ ...incomeForm, description: e.target.value })}
                placeholder="Voucher narration"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 inline mr-1" /> Post Income
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Date &amp; Voucher</th>
                  <th className="p-3.5 font-bold text-slate-600">Credit Head</th>
                  <th className="p-3.5 font-bold text-slate-600">Payer</th>
                  <th className="p-3.5 font-bold text-slate-600">Description</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.incomes.map((inc) => (
                  <tr key={inc.id}>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{inc.date}</div>
                      <div className="font-mono text-slate-400">{inc.voucherNo}</div>
                    </td>
                    <td className="p-3.5 font-bold text-emerald-700">{inc.headName}</td>
                    <td className="p-3.5 font-semibold">{inc.payer}</td>
                    <td className="p-3.5 text-slate-500">{inc.description}</td>
                    <td className="p-3.5 text-right font-extrabold text-emerald-700">
                      +${Number(inc.amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. EXPENSE */}
      {subTab === 'expense' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord(
                'expenses',
                { ...expenseForm, amount: Number(expenseForm.amount) },
                'Expense voucher recorded!'
              );
              setExpenseForm({ ...expenseForm, payee: '', amount: '', description: '' });
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shadow-2xs"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Debit Head *</label>
              <select
                value={expenseForm.headName}
                onChange={(e) => setExpenseForm({ ...expenseForm, headName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                {db.debitHeads.map((h) => (
                  <option key={h.id} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payee / Vendor *</label>
              <input
                required
                value={expenseForm.payee}
                onChange={(e) => setExpenseForm({ ...expenseForm, payee: e.target.value })}
                placeholder="Supplier / Utility Name"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ($) *</label>
              <input
                type="number"
                required
                min={1}
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                placeholder="850"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <input
                value={expenseForm.description}
                onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                placeholder="Expense narration"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 inline mr-1" /> Post Expense
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Date &amp; Voucher</th>
                  <th className="p-3.5 font-bold text-slate-600">Debit Head</th>
                  <th className="p-3.5 font-bold text-slate-600">Payee</th>
                  <th className="p-3.5 font-bold text-slate-600">Description</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.expenses.map((exp) => (
                  <tr key={exp.id}>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{exp.date}</div>
                      <div className="font-mono text-slate-400">{exp.voucherNo}</div>
                    </td>
                    <td className="p-3.5 font-bold text-rose-700">{exp.headName}</td>
                    <td className="p-3.5 font-semibold">{exp.payee}</td>
                    <td className="p-3.5 text-slate-500">{exp.description}</td>
                    <td className="p-3.5 text-right font-extrabold text-rose-700">
                      -${Number(exp.amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4 & 5. BANK DEPOSIT / WITHDRAW FROM BANK */}
      {(subTab === 'bankDeposit' || subTab === 'bankWithdraw') && (
        <div className="space-y-6">
          <form
            onSubmit={(e) =>
              handleBankTransaction(e, subTab === 'bankDeposit' ? 'Deposit' : 'Withdraw')
            }
            className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shadow-2xs"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name</label>
              <select
                value={bankForm.bankName}
                onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option>City National Bank</option>
                <option>Trust Heritage Bank</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Account No</label>
              <input
                value={bankForm.accountNo}
                onChange={(e) => setBankForm({ ...bankForm, accountNo: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                value={bankForm.date}
                onChange={(e) => setBankForm({ ...bankForm, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ($) *</label>
              <input
                type="number"
                required
                min={1}
                value={bankForm.amount}
                onChange={(e) => setBankForm({ ...bankForm, amount: e.target.value })}
                placeholder="5000"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {subTab === 'bankDeposit' ? 'Deposit Slip / Remarks' : 'Cheque No & Purpose'}
              </label>
              <input
                value={bankForm.remarks}
                onChange={(e) => setBankForm({ ...bankForm, remarks: e.target.value })}
                placeholder="Transaction details"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-xs font-bold cursor-pointer"
              >
                {subTab === 'bankDeposit' ? '+ Record Bank Deposit' : '− Withdraw from Bank'}
              </button>
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-3.5 font-bold text-slate-600">Date &amp; Ref</th>
                  <th className="p-3.5 font-bold text-slate-600">Type</th>
                  <th className="p-3.5 font-bold text-slate-600">Bank &amp; Account</th>
                  <th className="p-3.5 font-bold text-slate-600">Remarks</th>
                  <th className="p-3.5 text-right font-bold text-slate-600">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {db.bankTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="p-3.5">
                      <div className="font-bold">{tx.date}</div>
                      <div className="font-mono text-slate-400">{tx.referenceNo}</div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold ${
                          tx.type === 'Deposit'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold">{tx.bankName}</div>
                      <div className="text-slate-500">{tx.accountNo}</div>
                    </td>
                    <td className="p-3.5 text-slate-600">{tx.remarks}</td>
                    <td className="p-3.5 text-right font-extrabold text-slate-900">
                      ${Number(tx.amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6 & 7. CREDIT HEAD / DEBIT HEAD SETUP */}
      {(subTab === 'creditHeads' || subTab === 'debitHeads') && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord(subTab, headForm, `Added ${headForm.name}`);
              setHeadForm({ code: '', name: '', description: '' });
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-2xs"
          >
            <h2 className="text-base font-bold text-slate-900">
              {subTab === 'creditHeads' ? 'Credit Head Setup (Income)' : 'Debit Head Setup (Expense)'}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Account Code *</label>
              <input
                required
                value={headForm.code}
                onChange={(e) => setHeadForm({ ...headForm, code: e.target.value })}
                placeholder={subTab === 'creditHeads' ? 'INC-106' : 'EXP-207'}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Head Name *</label>
              <input
                required
                value={headForm.name}
                onChange={(e) => setHeadForm({ ...headForm, name: e.target.value })}
                placeholder="Head title"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <input
                value={headForm.description}
                onChange={(e) => setHeadForm({ ...headForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              Save Account Head
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs">
            <h2 className="text-base font-bold text-slate-900">Configured Chart of Heads</h2>
            {db[subTab].map((h) => (
              <div
                key={h.id}
                className="p-4 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-ems-primary mr-2">{h.code}</span>
                  <span className="font-bold text-slate-900 text-sm">{h.name}</span>
                  <p className="text-slate-500 mt-0.5">{h.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRecord(subTab, h.id, 'Removed head')}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Online Payment Gateway Checkout Modal */}
      <Modal
        open={Boolean(payingFee)}
        onClose={() => setPayingFee(null)}
        title="Integrated Online Fee Payment Gateway"
        subtitle={payingFee ? `${payingFee.studentName} • ${payingFee.feeTitle}` : ''}
        maxWidth="max-w-md"
      >
        {payingFee && (
          <form onSubmit={handleConfirmOnlinePayment} className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Payable Amount</div>
                <div className="text-2xl font-extrabold text-slate-900">${payingFee.amount}.00</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                256-Bit SSL
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Payment Method
              </label>
              <select
                value={paymentChannel}
                onChange={(e) => setPaymentChannel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option>Online Card (Visa •••• 4242)</option>
                <option>Mastercard (•••• 8819)</option>
                <option>Mobile Wallet / Instant Pay</option>
                <option>ACH / Net Banking</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Confirm &amp; Pay ${payingFee.amount}.00
            </button>
          </form>
        )}
      </Modal>

      {/* Printable Official Fee Receipt Modal */}
      <Modal
        open={Boolean(receiptModal)}
        onClose={() => setReceiptModal(null)}
        title="Official Fee Payment Receipt"
        subtitle={receiptModal?.receiptNo}
        maxWidth="max-w-lg"
        printable
      >
        {receiptModal && (
          <div className="border border-slate-300 rounded-xl p-6 space-y-4 text-xs">
            <div className="text-center border-b border-slate-200 pb-3">
              <div className="text-lg font-extrabold text-slate-900">{db.schoolInfo.name}</div>
              <div className="text-slate-500">{db.schoolInfo.address}</div>
              <div className="mt-2 inline-block px-3 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                PAID FEE RECEIPT • {receiptModal.receiptNo}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><strong>Student:</strong> {receiptModal.studentName}</div>
              <div><strong>Class:</strong> {receiptModal.className}</div>
              <div><strong>Invoice ID:</strong> {receiptModal.id}</div>
              <div><strong>Paid Date:</strong> {receiptModal.paidDate}</div>
              <div className="col-span-2"><strong>Fee Head:</strong> {receiptModal.feeTitle}</div>
              <div className="col-span-2"><strong>Payment Channel:</strong> {receiptModal.paymentMethod}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex justify-between text-sm font-extrabold">
              <span>Total Paid</span>
              <span>${receiptModal.amount}.00</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
