import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  Image as ImageIcon,
  Mail,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function WebsiteCmsModule() {
  const { db, createRecord, updateRecord, deleteRecord, setSurfaceMode, setPublicPage } = useApp();
  const [subTab, setSubTab] = useState('notices');

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'Academic',
    publishDate: '2026-11-28',
    author: 'Administration',
    summary: '',
    content: '',
    pinned: false,
    publishedOnWebsite: true,
  });

  const [eventForm, setEventForm] = useState({
    title: '',
    date: '2026-12-18',
    time: '10:00 AM - 02:00 PM',
    venue: 'Main Auditorium',
    category: 'Academic',
    status: 'Upcoming',
    publishedOnWebsite: true,
    image: '/images/campus-hero.jpg',
    description: '',
  });

  const [galleryForm, setGalleryForm] = useState({
    title: '',
    category: 'Campus',
    imageUrl: '/images/smart-classroom.jpg',
    caption: '',
    allowedOnWebsite: true,
    uploadedAt: '2026-11-28',
  });

  if (!db) return null;

  const previewOnFrontend = (page) => {
    setPublicPage(page);
    setSurfaceMode('website');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Frontend Website CMS &amp; Public Inquiries
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Control what appears live on the Dynamic School Website: Noticeboard, Event List, Gallery Approvals, and Contact Page Inbox.
          </p>
        </div>

        <button
          type="button"
          onClick={() => previewOnFrontend('home')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
        >
          <ExternalLink className="w-4 h-4" /> View Live Website
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'notices', label: '1. Noticeboard CMS', icon: Bell },
          { id: 'events', label: '2. Event List CMS', icon: Calendar },
          { id: 'gallery', label: '3. Gallery Website Permissions', icon: ImageIcon },
          { id: 'contacts', label: `4. Contact Page Inbox (${db.contactInquiries.length})`, icon: Mail },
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

      {/* 1. NOTICES CMS */}
      {subTab === 'notices' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord(
                'notices',
                { ...noticeForm, summary: noticeForm.summary || noticeForm.content.slice(0, 120) },
                'Published Notice to Frontend Noticeboard!'
              );
              setNoticeForm({ ...noticeForm, title: '', summary: '', content: '' });
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 shadow-2xs"
          >
            <h2 className="font-bold text-sm text-slate-900">Publish New Notice</h2>
            <input
              required
              placeholder="Notice Title *"
              value={noticeForm.title}
              onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={noticeForm.category}
                onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option>Academic</option>
                <option>Examination</option>
                <option>Admission</option>
                <option>Holiday</option>
                <option>General</option>
              </select>
              <input
                type="date"
                value={noticeForm.publishDate}
                onChange={(e) => setNoticeForm({ ...noticeForm, publishDate: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <textarea
              rows={4}
              required
              placeholder="Full circular content *"
              value={noticeForm.content}
              onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={noticeForm.pinned}
                onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })}
              />
              Pin at top of Frontend Noticeboard
            </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 inline mr-1" /> Publish Notice
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Backend Notices</h2>
              <button
                type="button"
                onClick={() => previewOnFrontend('noticeboard')}
                className="text-xs font-bold text-ems-primary hover:underline cursor-pointer"
              >
                Open Public Noticeboard →
              </button>
            </div>
            {db.notices.map((n) => (
              <div
                key={n.id}
                className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{n.title}</div>
                  <div className="text-slate-500">
                    {n.category} • {n.publishDate}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      updateRecord(
                        'notices',
                        n.id,
                        { publishedOnWebsite: !n.publishedOnWebsite },
                        'Updated notice website visibility'
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      n.publishedOnWebsite
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {n.publishedOnWebsite ? 'Live on Web' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRecord('notices', n.id, 'Notice deleted')}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. EVENTS CMS */}
      {subTab === 'events' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord('events', eventForm, 'Published Event to Website Event List!');
              setEventForm({ ...eventForm, title: '', description: '' });
            }}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5 shadow-2xs"
          >
            <h2 className="font-bold text-sm text-slate-900">Create Website Event</h2>
            <input
              required
              placeholder="Event Title *"
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={eventForm.date}
                onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
              <input
                placeholder="Venue"
                value={eventForm.venue}
                onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <select
              value={eventForm.image}
              onChange={(e) => setEventForm({ ...eventForm, image: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="/images/campus-hero.jpg">Campus Banner Photo</option>
              <option value="/images/science-lab.jpg">Science &amp; Robotics Lab Photo</option>
              <option value="/images/sports-event.jpg">Sports Meet Photo</option>
              <option value="/images/cultural-program.jpg">Cultural Auditorium Photo</option>
            </select>
            <textarea
              rows={3}
              required
              placeholder="Event description *"
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              Publish Event
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-2xs">
            <h2 className="font-bold text-sm text-slate-900">Managed Events</h2>
            {db.events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">{ev.title}</div>
                  <div className="text-slate-500">
                    {ev.date} • {ev.venue}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRecord('events', ev.id, 'Removed event')}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. GALLERY WEBSITE VISIBILITY MANAGER */}
      {subTab === 'gallery' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await createRecord('gallery', galleryForm, 'Added photo to School Gallery!');
              setGalleryForm({ ...galleryForm, title: '', caption: '' });
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 grid sm:grid-cols-4 gap-3.5 shadow-2xs"
          >
            <input
              required
              placeholder="Gallery Title *"
              value={galleryForm.title}
              onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <select
              value={galleryForm.imageUrl}
              onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
            >
              <option value="/images/campus-hero.jpg">Campus View</option>
              <option value="/images/smart-classroom.jpg">Smart Classroom</option>
              <option value="/images/science-lab.jpg">Science Lab</option>
              <option value="/images/school-library.jpg">School Library</option>
              <option value="/images/sports-event.jpg">Sports Meet</option>
              <option value="/images/cultural-program.jpg">Cultural Stage</option>
            </select>
            <input
              placeholder="Caption"
              value={galleryForm.caption}
              onChange={(e) => setGalleryForm({ ...galleryForm, caption: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
            <button
              type="submit"
              className="py-2 rounded-xl bg-ems-primary text-white text-xs font-bold cursor-pointer"
            >
              + Add Gallery Image
            </button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {db.gallery.map((g) => (
              <div
                key={g.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
              >
                <img src={g.imageUrl} alt={g.title} className="w-full h-40 object-cover" />
                <div className="p-4 space-y-3">
                  <div>
                    <div className="font-bold text-xs text-slate-900">{g.title}</div>
                    <div className="text-[11px] text-slate-500">{g.caption}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateRecord(
                        'gallery',
                        g.id,
                        { allowedOnWebsite: !g.allowedOnWebsite },
                        `Gallery visibility ${!g.allowedOnWebsite ? 'enabled' : 'hidden'} on website`
                      )
                    }
                    className={`w-full py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                      g.allowedOnWebsite
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {g.allowedOnWebsite ? (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Allowed on Public Website
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hidden from Website
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. CONTACT PAGE INQUIRIES */}
      {subTab === 'contacts' && (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-2xs">
          {db.contactInquiries.map((c) => (
            <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">{c.subject}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      c.status === 'Replied'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.status}
                  </span>
                </div>
                <div className="text-slate-600 font-semibold">
                  From: {c.senderName} ({c.email} • {c.phone}) — {c.submittedAt}
                </div>
                <p className="text-slate-600">{c.message}</p>
              </div>
              {c.status !== 'Replied' && (
                <button
                  type="button"
                  onClick={() =>
                    updateRecord('contactInquiries', c.id, { status: 'Replied' }, 'Marked Replied')
                  }
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Mark Replied
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
