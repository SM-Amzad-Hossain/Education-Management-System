import React, { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../Modal';

export default function GalleryView() {
  const { db } = useApp();
  const [category, setCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState(null);

  // Only images allowed by Admin in Backend Settings appear on the public website
  const items = (db?.gallery || []).filter((g) => g.allowedOnWebsite);
  const categories = ['All', ...Array.from(new Set(items.map((i) => i.category)))];
  const visible = category === 'All' ? items : items.filter((i) => i.category === category);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
            Curated Campus Moments
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">School Gallery</h1>
          <p className="text-sm text-slate-500 mt-1">
            Displaying photo galleries approved by Administration to appear on the public website.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                category === cat
                  ? 'bg-ems-primary text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((img) => (
          <div
            key={img.id}
            onClick={() => setLightboxItem(img)}
            className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-xl transition cursor-pointer"
          >
            <div className="relative h-60 overflow-hidden bg-slate-100">
              <img
                src={img.imageUrl}
                alt={img.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/35 transition flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-slate-900 text-xs font-bold shadow">
                  <Maximize2 className="w-3.5 h-3.5" /> View Full Photo
                </span>
              </div>
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/80 text-white">
                {img.category}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-bold text-slate-900 text-sm">{img.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{img.caption}</p>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(lightboxItem)}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.title || ''}
        subtitle={`${lightboxItem?.category || ''} • Uploaded ${lightboxItem?.uploadedAt || ''}`}
        maxWidth="max-w-4xl"
      >
        {lightboxItem && (
          <div className="space-y-3">
            <img
              src={lightboxItem.imageUrl}
              alt={lightboxItem.title}
              className="w-full max-h-[65vh] object-cover rounded-xl"
            />
            <p className="text-sm text-slate-700">{lightboxItem.caption}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
