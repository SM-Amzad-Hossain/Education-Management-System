import React, { useState } from 'react';
import { Bell, Pin, Search, Calendar, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../Modal';

export default function NoticeboardView() {
  const { db } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedNotice, setSelectedNotice] = useState(null);

  const notices = (db?.notices || []).filter((n) => n.publishedOnWebsite);
  const categories = ['All', ...Array.from(new Set(notices.map((n) => n.category)))];

  const filtered = notices
    .filter((n) => (category === 'All' ? true : n.category === category))
    .filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
            Synced From Backend Software
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">School Noticeboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Official academic circulars, examination schedules, admission announcements, and holiday notices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search notices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-hidden focus:border-ems-primary"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            No notices match your filter criteria.
          </div>
        ) : (
          filtered.map((notice) => (
            <div
              key={notice.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {notice.pinned && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-ems-primary-soft text-ems-primary">
                    {notice.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" /> {notice.publishDate}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <User className="w-3.5 h-3.5" /> {notice.author}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900">{notice.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{notice.summary || notice.content}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNotice(notice)}
                className="shrink-0 px-4 py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold hover:bg-ems-primary-hover transition cursor-pointer"
              >
                Read &amp; Print Circular
              </button>
            </div>
          ))
        )}
      </div>

      <Modal
        open={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title="Official School Circular"
        subtitle={selectedNotice?.id}
        printable
      >
        {selectedNotice && (
          <div className="space-y-5 border border-slate-200 rounded-xl p-6">
            <div className="text-center border-b border-slate-200 pb-4">
              <div className="text-xl font-extrabold text-slate-900">{db?.schoolInfo?.name}</div>
              <div className="text-xs text-slate-500">{db?.schoolInfo?.address}</div>
              <div className="mt-2 inline-block px-3 py-1 rounded-full bg-slate-100 text-xs font-bold uppercase tracking-wider text-slate-700">
                OFFICIAL NOTICE • {selectedNotice.category}
              </div>
            </div>
            <div className="flex justify-between text-xs text-slate-500">
              <span>Ref No: {selectedNotice.id}</span>
              <span>Date: {selectedNotice.publishDate}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">{selectedNotice.title}</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {selectedNotice.content}
            </p>
            <div className="pt-8 flex justify-end">
              <div className="text-right">
                <div className="font-bold text-sm text-slate-900">{selectedNotice.author}</div>
                <div className="text-xs text-slate-500">{db?.schoolInfo?.name}</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
