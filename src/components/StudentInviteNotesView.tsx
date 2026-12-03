import QRCode from 'qrcode';
import { useEffect, useMemo, useState } from 'react';
import { Link2, Printer, QrCode, RotateCcw, Scissors, Users } from 'lucide-react';
import { getGradeConfig } from '../data/grades';
import { GradeLevel, StudentRecord } from '../types/assessment';

interface StudentInviteNotesViewProps {
  gradeLevel: GradeLevel;
  onChangeGradeLevel: (grade: GradeLevel) => void;
  students: StudentRecord[];
}

type NoteDistributionMode = 'general' | 'roster';
type SlipDensity = 'standard_6' | 'compact_8';
type GradeScope = 'all' | GradeLevel;

interface NoteSlipItem {
  key: string;
  studentName?: string;
  classSection?: string;
  studentCode?: string;
}

const DEFAULT_SHARE_URL = 'https://majdict.vercel.app';

function getDefaultShareUrl(): string {
  return DEFAULT_SHARE_URL;
}

export function StudentInviteNotesView({
  gradeLevel,
  onChangeGradeLevel,
  students,
}: StudentInviteNotesViewProps) {
  const [siteUrl, setSiteUrl] = useState<string>(getDefaultShareUrl);
  const [distributionMode, setDistributionMode] = useState<NoteDistributionMode>('general');
  const [gradeScope, setGradeScope] = useState<GradeScope>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const [slipDensity, setSlipDensity] = useState<SlipDensity>('standard_6');
  const [noteCount, setNoteCount] = useState<number>(6);
  const [includeNameLine, setIncludeNameLine] = useState<boolean>(true);
  const [includeQr, setIncludeQr] = useState<boolean>(true);
  const [customMessage, setCustomMessage] = useState<string>(
    'Visit our Majd ICT & STEM portal at home to play practice games, review revision notes, and print worksheets!',
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const rawUrl = siteUrl.trim() || DEFAULT_SHARE_URL;
  const qrTargetUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const displayUrl = qrTargetUrl.replace(/^https?:\/\//i, '').replace(/\/$/, '');

  useEffect(() => {
    setSectionFilter('all');
  }, [gradeLevel]);

  useEffect(() => {
    let active = true;
    if (!includeQr || !qrTargetUrl) {
      setQrDataUrl('');
      return;
    }

    QRCode.toDataURL(qrTargetUrl, {
      width: 240,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1E3A6D',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [qrTargetUrl, includeQr]);

  const gradeConfig = getGradeConfig(gradeLevel);

  const sections = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.classSection))).sort();
  }, [students]);

  const filteredRosterStudents = useMemo(() => {
    return students
      .filter((s) => sectionFilter === 'all' || s.classSection === sectionFilter)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students, sectionFilter]);

  const perPage = slipDensity === 'standard_6' ? 6 : 8;

  const slips = useMemo<NoteSlipItem[]>(() => {
    if (distributionMode === 'roster') {
      return filteredRosterStudents.map((s) => ({
        key: s.id,
        studentName: s.name,
        classSection: s.classSection,
        studentCode: s.studentCode,
      }));
    }

    return Array.from({ length: noteCount }, (_, idx) => ({
      key: `general-note-${idx + 1}`,
    }));
  }, [distributionMode, filteredRosterStudents, noteCount]);

  const pagedSlips = useMemo<NoteSlipItem[][]>(() => {
    if (slips.length === 0) return [];
    const pages: NoteSlipItem[][] = [];
    for (let i = 0; i < slips.length; i += perPage) {
      pages.push(slips.slice(i, i + perPage));
    }
    return pages;
  }, [slips, perPage]);

  const scopeHeadline =
    distributionMode === 'roster'
      ? `${gradeConfig.label} ICT & STEM Home Revision`
      : gradeScope === 'all'
      ? 'Grades 1–6 ICT & STEM Home Portal'
      : `${getGradeConfig(gradeScope).label} ICT & STEM Home Revision`;

  const handleDensityChange = (nextDensity: SlipDensity) => {
    setSlipDensity(nextDensity);
    if (distributionMode === 'general') {
      if (nextDensity === 'compact_8' && noteCount === 6) {
        setNoteCount(8);
      } else if (nextDensity === 'standard_6' && noteCount === 8) {
        setNoteCount(6);
      }
    }
  };

  return (
    <section className="space-y-8 print:space-y-0">
      {/* Screen Controls (Hidden When Printing) */}
      <div className="no-print space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-slate-500">
              Majd International School · Teacher Distribution Tool
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Printable Student Invite Notes
            </h1>
            <p className="max-w-2xl text-sm text-slate-600">
              Create small cut-out slips with the portal link and scannable QR code to hand out in class or staple into
              student notebooks.
            </p>
          </div>

          <button
            type="button"
            disabled={slips.length === 0}
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E3A6D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#162C54] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" />
            <span>
              Print {slips.length} {slips.length === 1 ? 'Note' : 'Notes'} ({pagedSlips.length}{' '}
              {pagedSlips.length === 1 ? 'Page' : 'Pages'})
            </span>
          </button>
        </div>

        {/* Customization Panel */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Link & Message */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="invite-site-url" className="text-xs font-semibold text-slate-800">
                    Website Link Printed on Notes
                  </label>
                  <button
                    type="button"
                    onClick={() => setSiteUrl(DEFAULT_SHARE_URL)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A6D] hover:underline whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset to majdict.vercel.app</span>
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <Link2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="invite-site-url"
                    type="url"
                    value={siteUrl}
                    onChange={(e) => setSiteUrl(e.target.value)}
                    placeholder="https://..."
                    className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A6D] focus:outline-none"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Students and parents visit this address (no sign-in required for Practice Games, Notes &amp;
                  Worksheets).
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="invite-note-message" className="text-xs font-semibold text-slate-800">
                    Short Note Text
                  </label>
                  <span className="font-mono-tabular text-[11px] text-slate-500">{customMessage.length}/160</span>
                </div>
                <textarea
                  id="invite-note-message"
                  rows={3}
                  maxLength={160}
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                />
              </div>
            </div>

            {/* Right Column: Distribution & Page Format */}
            <div className="space-y-4 lg:col-span-6">
              <div>
                <span className="text-xs font-semibold text-slate-800">Note Style</span>
                <div className="mt-1.5 flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setDistributionMode('general')}
                    className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      distributionMode === 'general' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    General Handout Slips
                  </button>
                  <button
                    type="button"
                    onClick={() => setDistributionMode('roster')}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      distributionMode === 'roster' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Personalized From Roster</span>
                  </button>
                </div>
              </div>

              {distributionMode === 'general' ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="invite-grade-scope" className="text-xs font-semibold text-slate-800">
                      Grade Label
                    </label>
                    <select
                      id="invite-grade-scope"
                      value={gradeScope}
                      onChange={(e) => setGradeScope(e.target.value as GradeScope)}
                      className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                    >
                      <option value="all">All Grades (Grades 1–6)</option>
                      {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
                        <option key={g} value={g}>
                          {getGradeConfig(g).label} Only
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="invite-note-count" className="text-xs font-semibold text-slate-800">
                      Number of Notes to Print
                    </label>
                    <select
                      id="invite-note-count"
                      value={noteCount}
                      onChange={(e) => setNoteCount(Number(e.target.value))}
                      className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                    >
                      <option value={6}>6 Notes (1 Page · Standard)</option>
                      <option value={8}>8 Notes (1 Page · Compact)</option>
                      <option value={12}>12 Notes (2 Pages · Standard)</option>
                      <option value={16}>16 Notes (2 Pages · Compact)</option>
                      <option value={24}>24 Notes (Class Set)</option>
                      <option value={32}>32 Notes (Large Class Set)</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="roster-grade-select" className="text-xs font-semibold text-slate-800">
                      Class Grade
                    </label>
                    <select
                      id="roster-grade-select"
                      value={gradeLevel}
                      onChange={(e) => onChangeGradeLevel(e.target.value as GradeLevel)}
                      className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                    >
                      {(['grade1', 'grade2', 'grade3', 'grade4', 'grade5', 'grade6'] as GradeLevel[]).map((g) => (
                        <option key={g} value={g}>
                          {getGradeConfig(g).label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="roster-section-select" className="text-xs font-semibold text-slate-800">
                      Section Filter
                    </label>
                    <select
                      id="roster-section-select"
                      value={sectionFilter}
                      onChange={(e) => setSectionFilter(e.target.value)}
                      className="mt-1.5 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#1E3A6D] focus:outline-none"
                    >
                      <option value="all">All {gradeConfig.label} Sections ({students.length})</option>
                      {sections.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-1">
                <div>
                  <span className="text-xs font-semibold text-slate-800">Size Per Sheet</span>
                  <div className="mt-1.5 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => handleDensityChange('standard_6')}
                      className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        slipDensity === 'standard_6' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      6 / Page
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDensityChange('compact_8')}
                      className={`flex-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        slipDensity === 'compact_8' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      8 / Page (Small)
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-end gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={includeQr}
                      onChange={(e) => setIncludeQr(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#1E3A6D]"
                    />
                    <QrCode className="h-3.5 w-3.5 text-[#1E3A6D]" />
                    <span>Include Scannable QR Code</span>
                  </label>

                  {distributionMode === 'general' && (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={includeNameLine}
                        onChange={(e) => setIncludeNameLine(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#1E3A6D]"
                      />
                      <span>Include blank “Student Name” line</span>
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Scissors className="h-3.5 w-3.5 text-slate-500" />
              <span>Dashed borders act as cut lines when you print the sheet.</span>
            </span>
            <span className="font-mono-tabular">
              Showing {slips.length} {slips.length === 1 ? 'note' : 'notes'} across {pagedSlips.length}{' '}
              {pagedSlips.length === 1 ? 'page' : 'pages'}
            </span>
          </div>
        </div>
      </div>

      {/* Empty State for Personalized Roster */}
      {slips.length === 0 ? (
        <div className="no-print rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            No saved students found for {gradeConfig.label}
            {sectionFilter !== 'all' ? ` (${sectionFilter})` : ''}
          </h2>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            Switch to General Handout Slips to print notes for the whole class, or choose another grade with saved
            students.
          </p>
          <button
            type="button"
            onClick={() => setDistributionMode('general')}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C54]"
          >
            Switch to General Handout Slips
          </button>
        </div>
      ) : (
        <div className="space-y-8 print:space-y-0">
          {pagedSlips.map((pageItems, pageIdx) => (
            <div
              key={`slip-page-${pageIdx}`}
              className="print-slips-page grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2 print:gap-3"
            >
              {pageItems.map((item) => (
                <article
                  key={item.key}
                  className={`print-break-inside-avoid flex flex-col justify-between rounded-lg border-2 border-dashed border-slate-400 bg-white ${
                    slipDensity === 'compact_8' ? 'min-h-[190px] p-3.5' : 'min-h-[255px] p-4'
                  }`}
                >
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <img
                        src="/assets/aistudio/Screenshot_2026-10-31_110225_7db56bb8.png"
                        alt="Majd International School"
                        referrerPolicy="no-referrer"
                        className={slipDensity === 'compact_8' ? 'h-7 w-auto object-contain' : 'h-8 w-auto object-contain'}
                      />
                      <div>
                        <div className="text-[11px] font-bold tracking-wide text-[#1E3A6D]">
                          Majd International School
                        </div>
                        <div className="text-xs font-bold text-slate-900">{scopeHeadline}</div>
                      </div>
                    </div>

                    {item.classSection && (
                      <span className="font-mono-tabular text-[11px] font-semibold text-slate-700">
                        {item.classSection}
                      </span>
                    )}
                  </div>

                  {/* Body + QR Code */}
                  <div
                    className={`my-auto flex items-center justify-between gap-3 ${
                      slipDensity === 'compact_8' ? 'py-2' : 'py-3'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      {item.studentName ? (
                        <div className="text-xs font-semibold text-slate-900">
                          Student: <span className="text-[#1E3A6D]">{item.studentName}</span>
                        </div>
                      ) : (
                        includeNameLine && (
                          <div className="text-xs font-medium text-slate-700">
                            Student: ________________________
                          </div>
                        )
                      )}

                      <p
                        className={`leading-snug text-slate-700 ${
                          slipDensity === 'compact_8' ? 'text-[11px]' : 'text-xs'
                        }`}
                      >
                        {customMessage.trim() ||
                          'Visit our Majd ICT & STEM portal at home to play practice games and revise!'}
                      </p>

                      <div className="pt-1 flex flex-wrap items-end gap-2">
                        <div>
                          <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#0369A1]">
                            Visit This Website
                          </div>
                          <div
                            className={`inline-block max-w-full break-all rounded-lg bg-[#0284C7] font-mono-tabular font-bold tracking-tight text-white ${
                              slipDensity === 'compact_8' ? 'px-2.5 py-1 text-sm' : 'px-3 py-1.5 text-base'
                            }`}
                          >
                            {displayUrl}
                          </div>
                        </div>

                        {item.studentName && (
                          <div>
                            <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-[#1E3A6D]">
                              Your Entry Code
                            </div>
                            <div
                              className={`inline-block rounded-lg border-2 border-[#1E3A6D] bg-slate-50 font-mono-tabular font-bold tracking-widest text-[#1E3A6D] ${
                                slipDensity === 'compact_8' ? 'px-2 py-0.5 text-sm' : 'px-2.5 py-1 text-base'
                              }`}
                            >
                              {item.studentCode || 'Ask teacher'}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {includeQr && qrDataUrl && (
                      <div className="shrink-0 text-center">
                        <img
                          src={qrDataUrl}
                          alt={`QR code for ${displayUrl}`}
                          referrerPolicy="no-referrer"
                          className={`rounded border border-slate-200 bg-white p-1 ${
                            slipDensity === 'compact_8' ? 'h-20 w-20' : 'h-24 w-24'
                          }`}
                        />
                        <div className="mt-0.5 text-[9px] font-semibold text-slate-500">Scan to open</div>
                      </div>
                    )}
                  </div>

                  {/* Quiet Footer */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-1.5 text-[10px] text-slate-500">
                    <span>Practice Games · Revision Notes · Worksheets</span>
                    <span>
                      {item.studentCode ? `Use entry code ${item.studentCode} to enter` : 'No sign-in needed'}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
