import React from 'react';
import { CardDesignState } from '../types';
import { 
  Settings, 
} from 'lucide-react';

interface EditorPanelProps {
  state: CardDesignState;
  onChange: (updatedFields: Partial<CardDesignState>) => void;
}

export default function EditorPanel({ state, onChange }: EditorPanelProps) {
  const updateField = <K extends keyof CardDesignState>(key: K, value: CardDesignState[K]) => {
    onChange({ [key]: value });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 2. CORE TEXT FIELDS */}
      <div className="bg-slate-800/80 p-5 rounded-2xl border border-slate-700 shadow-xl space-y-4">
        <h3 className="text-sm font-semibold tracking-wide text-slate-200 flex items-center gap-2">
          <Settings className="text-cyan-400" size={16} /> 2. STUDENT METADATA & DATA
        </h3>


        {/* Student Name */}
        <div className="space-y-1">
          <label htmlFor="student_name" className="text-xs text-slate-400 font-mono uppercase">Student Name</label>
          <input
            id="student_name"
            type="text"
            value={state.studentName}
            maxLength={40}
            onChange={(e) => updateField('studentName', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-hidden focus:border-sky-500 font-medium transition-colors"
            placeholder="e.g. Johnathan Doe"
          />
        </div>

        {/* Triple Row fields */}
        <div className="grid grid-cols-3 gap-2">
          {/* Class */}
          <div className="space-y-1">
            <label htmlFor="class_section" className="text-[10px] text-slate-400 font-mono uppercase">Class/Grade</label>
            <input
              id="class_section"
              type="text"
              value={state.classSection}
              maxLength={12}
              onChange={(e) => updateField('classSection', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-hidden focus:border-sky-500 transition-colors font-medium"
              placeholder="e.g. 3"
            />
          </div>

          {/* Division / Sec */}
          <div className="space-y-1">
            <label htmlFor="division_name" className="text-[10px] text-slate-400 font-mono uppercase font-medium">Division/Sec</label>
            <input
              id="division_name"
              type="text"
              value={state.divisionName}
              maxLength={12}
              onChange={(e) => updateField('divisionName', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-hidden focus:border-sky-500 transition-colors font-medium"
              placeholder="e.g. A"
            />
          </div>

          {/* Roll No */}
          <div className="space-y-1">
            <label htmlFor="roll_no" className="text-[10px] text-slate-400 font-mono uppercase">Roll No</label>
            <input
              id="roll_no"
              type="text"
              value={state.rollNo}
              maxLength={12}
              onChange={(e) => updateField('rollNo', e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-100 focus:outline-hidden focus:border-sky-500 transition-colors font-medium"
              placeholder="e.g. 12"
            />
          </div>
        </div>

        {/* Subject/Activity */}
        <div className="space-y-1">
          <label htmlFor="subject" className="text-xs text-slate-400 font-mono uppercase">
            {state.cardType === 'book-label' ? 'Subject / Book Title' : 'Primary Subject / Department'}
          </label>
          <input
            id="subject"
            type="text"
            value={state.subject}
            maxLength={48}
            onChange={(e) => updateField('subject', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-hidden focus:border-sky-500 transition-colors"
            placeholder="e.g. Advanced Chemistry Lab"
          />
        </div>

        {/* School Name */}
        <div className="space-y-1">
          <label htmlFor="school_name" className="text-xs text-slate-400 font-mono uppercase">School Name</label>
          <input
            id="school_name"
            type="text"
            value={state.schoolName}
            maxLength={60}
            onChange={(e) => updateField('schoolName', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-hidden focus:border-sky-500 font-medium transition-colors"
            placeholder="e.g. Marion Villa Convent ISC School"
          />
        </div>
      </div>
    </div>
  );
}
