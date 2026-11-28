import React, { useState } from 'react';
import {
  GraduationCap,
  Bell,
  Calendar,
  Image as ImageIcon,
  FileText,
  Users,
  Mail,
  BookOpen,
  LogIn,
  Menu,
  X,
  Phone,
  MapPin,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import HomeView from './HomeView';
import NoticeboardView from './NoticeboardView';
import EventsView from './EventsView';
import GalleryView from './GalleryView';
import AdmissionFormView from './AdmissionFormView';
import TeacherProfilesView from './TeacherProfilesView';
import ContactPageView from './ContactPageView';
import DocsView from './DocsView';

export default function PublicLayout() {
  const { db, authUser, setAuthTab, publicPage, setPublicPage, setSurfaceMode, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: t('home', 'Home'), icon: GraduationCap },
    { id: 'noticeboard', label: t('noticeboard', 'Noticeboard'), icon: Bell, badge: db?.notices?.filter((n) => n.publishedOnWebsite).length },
    { id: 'events', label: t('events', 'Event List'), icon: Calendar },
    { id: 'gallery', label: t('gallery', 'School Gallery'), icon: ImageIcon },
    { id: 'admission', label: t('admission', 'Admission Form'), icon: FileText },
    { id: 'teachers', label: t('teachers', 'Teacher Profiles'), icon: Users },
    { id: 'contact', label: t('contact', 'Contact Page'), icon: Mail },
    { id: 'docs', label: t('docs', 'Documentation'), icon: BookOpen },
  ];

  const handleNav = (id) => {
    setPublicPage(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const info = db?.schoolInfo || {};

  return (
    <div className="min-h-screen flex flex-col">
      {/* Main Public Header */}
      <header className="bg-white border-b border-slate-200 shadow-2xs no-print">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-20 gap-4">
            {/* Brand */}
            <button
              type="button"
              onClick={() => handleNav('home')}
              className="flex items-center gap-3 text-left cursor-pointer group"
            >
              <div className="w-11 h-11 rounded-xl bg-ems-primary text-white flex items-center justify-center shadow-md group-hover:scale-105 transition">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="text-lg font-extrabold tracking-tight text-slate-900 leading-tight">
                  {info.name || 'Greenfield International Academy'}
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  Code: {info.code || 'GIA-1042'} • Session {info.academicYear || '2026-2027'}
                </div>
              </div>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = publicPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-ems-primary-soft text-ems-primary'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {item.badge > 0 && (
                      <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-ems-primary text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Portal Login / Register CTA */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (!authUser) setAuthTab('login');
                  setSurfaceMode('portal');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ems-primary text-white text-sm font-semibold shadow-sm hover:bg-ems-primary-hover transition cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{authUser ? `Open Portal (${authUser.group})` : 'Sign In / Register'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
                aria-label="Toggle Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold ${
                    publicPage === item.id
                      ? 'bg-ems-primary text-white'
                      : 'bg-slate-50 text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Dynamic View Body */}
      <main className="flex-1">
        {publicPage === 'home' && <HomeView onNavigate={handleNav} />}
        {publicPage === 'noticeboard' && <NoticeboardView />}
        {publicPage === 'events' && <EventsView />}
        {publicPage === 'gallery' && <GalleryView />}
        {publicPage === 'admission' && <AdmissionFormView />}
        {publicPage === 'teachers' && <TeacherProfilesView />}
        {publicPage === 'contact' && <ContactPageView />}
        {publicPage === 'docs' && <DocsView />}
      </main>

      {/* Public Footer */}
      <footer className="bg-ems-sidebar text-slate-300 border-t border-slate-800 no-print mt-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-white font-bold text-lg mb-3">
              <GraduationCap className="w-6 h-6 text-amber-400" />
              <span>{info.name}</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Education is the backbone of a nation. Our integrated Education Management System connects students, guardians, faculty, and administration on one unified platform.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs text-emerald-300">
              <Smartphone className="w-4 h-4" />
              Web Portal + Student &amp; Guardian Android App Ready
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">Frontend Website</h4>
            <ul className="space-y-2 text-sm">
              {navItems.slice(1, 7).map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className="text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    → {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">Core EMS Modules</h4>
            <ul className="space-y-1.5 text-sm text-slate-400">
              <li>• Administration &amp; Role Authorization</li>
              <li>• Smart Student Admission (4-Part)</li>
              <li>• Teacher / Employee / Staff HR &amp; Payroll</li>
              <li>• Digital Attendance &amp; Exam Results</li>
              <li>• Accounts, Bank &amp; Online Fee Payment</li>
              <li>• 14 Automated Reports &amp; Parent SMS</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-3">Campus Contact</h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{info.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{info.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{info.email}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {info.name} • Powered by Smart Education Management System (12 Themes • 35+ Languages • 9 User Portals)
        </div>
      </footer>
    </div>
  );
}
