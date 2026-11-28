import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ContactPageView() {
  const { db, setDb, apiPost, notify } = useApp();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    senderName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const info = db?.schoolInfo || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const created = await apiPost('/api/public/contacts', form);
      setDb((prev) => ({
        ...prev,
        contactInquiries: [created, ...(prev.contactInquiries || [])],
      }));
      setSent(true);
      setForm({ senderName: '', email: '', phone: '', subject: '', message: '' });
      notify('Your inquiry has been delivered to School Administration!');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
          Connect With Administration
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Contact School Administration</h1>
        <p className="text-sm text-slate-500 mt-1">
          Questions about admissions, academic transcripts, fee accounts, or campus tours? Reach us directly below.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-2xs">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-ems-primary-soft text-ems-primary flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Campus Location</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{info.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-ems-primary-soft text-ems-primary flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Front Desk &amp; Helpline</h3>
                <p className="text-xs text-slate-600 mt-1">Main Desk: {info.phone}</p>
                <p className="text-xs text-slate-600">Emergency / Infirmary: {info.emergencyPhone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-ems-primary-soft text-ems-primary flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Official Email Channels</h3>
                <p className="text-xs text-slate-600 mt-1">Administration: {info.email}</p>
                <p className="text-xs text-slate-600">Admissions: {info.admissionsEmail}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-ems-primary-soft text-ems-primary flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Administrative Office Hours</h3>
                <p className="text-xs text-slate-600 mt-1">Monday – Friday: 08:00 AM – 04:30 PM</p>
                <p className="text-xs text-slate-600">Saturday (Admissions Desk): 09:00 AM – 01:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5"
          >
            <h2 className="text-xl font-bold text-slate-900">Send a Message to Administration</h2>
            {sent && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-sm text-emerald-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Your message is now visible in the Backend Front Desk &amp; Admin Contact Inbox!</span>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name *</label>
                <input
                  required
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  placeholder="Jane Doe"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="jane@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (703) 555-0100"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                <input
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Admission / Transcript / General Inquiry"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your message to the school administration..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-ems-primary hover:bg-ems-primary-hover text-white text-sm font-bold shadow-md transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
