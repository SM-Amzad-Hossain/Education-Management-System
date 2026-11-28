import React, { useState } from 'react';
import { Calendar, Clock, MapPin, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../Modal';

export default function EventsView() {
  const { db } = useApp();
  const [selectedEvent, setSelectedEvent] = useState(null);
  const events = (db?.events || []).filter((e) => e.publishedOnWebsite);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
          Academic, STEM &amp; Cultural Calendar
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">School Event List</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upcoming campus events curated by the school administration from Frontend Website Settings.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((ev) => (
          <div
            key={ev.id}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-lg transition flex flex-col"
          >
            <div className="relative h-48 bg-slate-100">
              <img
                src={ev.image || '/images/campus-hero.jpg'}
                alt={ev.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-slate-900/85 text-white">
                {ev.category}
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white">
                {ev.status}
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-ems-primary">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {ev.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {ev.time}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 leading-snug">{ev.title}</h2>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{ev.venue}</span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{ev.description}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(ev)}
                className="w-full py-2.5 rounded-xl bg-ems-primary-soft text-ems-primary font-bold text-xs hover:bg-ems-primary hover:text-white transition cursor-pointer"
              >
                View Event Details
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || 'Event Details'}
        subtitle={`${selectedEvent?.date || ''} • ${selectedEvent?.venue || ''}`}
      >
        {selectedEvent && (
          <div className="space-y-4">
            <img
              src={selectedEvent.image || '/images/campus-hero.jpg'}
              alt={selectedEvent.title}
              className="w-full h-64 object-cover rounded-xl"
            />
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500">Date</div>
                <div className="font-bold text-slate-900 mt-0.5">{selectedEvent.date}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500">Schedule</div>
                <div className="font-bold text-slate-900 mt-0.5">{selectedEvent.time}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="text-slate-500">Venue</div>
                <div className="font-bold text-slate-900 mt-0.5">{selectedEvent.venue}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-ems-primary">
              <Tag className="w-3.5 h-3.5" /> {selectedEvent.category}
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">{selectedEvent.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
