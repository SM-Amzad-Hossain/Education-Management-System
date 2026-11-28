import React, { useState } from 'react';
import { Mail, Phone, Award, BookOpen, GraduationCap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import Modal from '../Modal';

export default function TeacherProfilesView() {
  const { db } = useApp();
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [deptFilter, setDeptFilter] = useState('All');

  const teachers = (db?.employees || []).filter(
    (emp) => emp.personal?.showOnWebsite || emp.personal?.category === 'Teacher'
  );
  const departments = ['All', ...Array.from(new Set(teachers.map((t) => t.personal?.department)))];
  const visible = deptFilter === 'All' ? teachers : teachers.filter((t) => t.personal?.department === deptFilter);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-ems-primary">
            Academic Leadership &amp; Faculty
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Teacher Profiles</h1>
          <p className="text-sm text-slate-500 mt-1">
            Meet our dedicated educators, researchers, and mentors with their academic credentials and contact info.
          </p>
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium"
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All Departments' : d}
            </option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((emp) => {
          const initials = emp.personal.fullName
            .split(' ')
            .map((w) => w[0])
            .slice(0, 2)
            .join('');
          const topDegree = emp.academic?.[0]?.degree || 'Postgraduate Educator';
          return (
            <div
              key={emp.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-lg transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-ems-primary text-white font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm">
                    {initials}
                  </div>
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-ems-primary-soft text-ems-primary">
                      {emp.personal.designation}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 mt-1">{emp.personal.fullName}</h2>
                    <p className="text-xs text-slate-500">{emp.personal.department}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {emp.personal.bio || 'Committed to academic excellence and student mentorship.'}
                </p>

                <div className="space-y-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-ems-primary shrink-0" />
                    <span className="font-medium">{topDegree}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-ems-primary shrink-0" />
                    <span>Subjects: {emp.professional?.subjectsTaught || 'General'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{emp.personal.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{emp.personal.phone}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeacher(emp)}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:border-ems-primary text-xs font-bold text-slate-700 hover:text-ems-primary transition cursor-pointer"
              >
                View Complete Academic &amp; Training Profile
              </button>
            </div>
          );
        })}
      </div>

      <Modal
        open={Boolean(selectedTeacher)}
        onClose={() => setSelectedTeacher(null)}
        title={selectedTeacher?.personal?.fullName || 'Faculty Profile'}
        subtitle={`${selectedTeacher?.personal?.designation} • ${selectedTeacher?.personal?.department}`}
      >
        {selectedTeacher && (
          <div className="space-y-5 text-sm">
            <p className="text-slate-700 leading-relaxed">{selectedTeacher.personal.bio}</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="text-xs font-bold uppercase text-ems-primary">Contact Details</div>
                <div>Email: {selectedTeacher.personal.email}</div>
                <div>Phone: {selectedTeacher.personal.phone}</div>
                <div>Experience: {selectedTeacher.professional?.experienceYears} Years</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="text-xs font-bold uppercase text-ems-primary">Skills &amp; Certifications</div>
                <div>{selectedTeacher.training?.certifications}</div>
                <div className="text-xs text-slate-500">Languages: {selectedTeacher.training?.languages}</div>
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-ems-primary mb-2 flex items-center gap-1.5">
                <Award className="w-4 h-4" /> Academic Credentials
              </div>
              <div className="space-y-2">
                {(selectedTeacher.academic || []).map((ac, i) => (
                  <div key={i} className="p-3 rounded-xl border border-slate-200 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-slate-900">{ac.degree}</div>
                      <div className="text-xs text-slate-500">{ac.institution}</div>
                    </div>
                    <div className="text-right text-xs">
                      <div className="font-bold text-emerald-700">{ac.result}</div>
                      <div className="text-slate-400">Class of {ac.year}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
