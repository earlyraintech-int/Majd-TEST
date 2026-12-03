import { useState } from 'react';
import { StrandBreakdown, StudentRecord } from '../types/assessment';
import { CohortStrandStat } from '../utils/analytics';

interface StrandSeriesPoint {
  id: string;
  code: string;
  shortTitle: string;
  fullTitle: string;
  unitsLabel: string;
  pre: number | null;
  post: number | null;
  latest: number;
  subtitle?: string;
}

function GroupedStrandBarChart({
  title,
  subtitle,
  points,
  hasPostData,
}: {
  title: string;
  subtitle: string;
  points: StrandSeriesPoint[];
  hasPostData: boolean;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 620;
  const height = 270;
  const padLeft = 42;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 54;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const yTicks = [0, 25, 50, 75, 100];
  const targetY = padTop + chartH * (1 - 80 / 100);
  const groupW = points.length > 0 ? chartW / points.length : chartW;
  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" />
              <span>Pre-Test</span>
            </span>
            {hasPostData && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1E3A6D]" />
                <span>Post-Test</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3.5 border-t-2 border-dashed border-[#2E8B57]" />
              <span>80% Target</span>
            </span>
          </div>
        </div>

        <div className="mt-4 w-full overflow-x-auto print:overflow-visible">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={title}
            className="w-full min-w-[460px] print:min-w-0 h-auto select-none"
          >
            {/* Horizontal grid lines & Y axis */}
            {yTicks.map((tick) => {
              const y = padTop + chartH * (1 - tick / 100);
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke={tick === 0 ? '#CBD5E1' : '#F1F5F9'}
                    strokeWidth={1}
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    {tick}%
                  </text>
                </g>
              );
            })}

            {/* 80% Mastery Target Line */}
            <line
              x1={padLeft}
              y1={targetY}
              x2={width - padRight}
              y2={targetY}
              stroke="#2E8B57"
              strokeWidth={1.5}
              strokeDasharray="5 4"
            />
            <text
              x={width - padRight}
              y={targetY - 5}
              textAnchor="end"
              className="fill-[#2E8B57] text-[10px] font-semibold"
            >
              80% Mastery
            </text>

            {/* Grouped Bars */}
            {points.map((pt, idx) => {
              const centerX = padLeft + groupW * idx + groupW / 2;
              const isHovered = hoveredIdx === idx;
              const showTwo = pt.pre !== null && pt.post !== null;
              const barW = showTwo ? Math.min(22, groupW * 0.28) : Math.min(28, groupW * 0.36);
              const gap = showTwo ? 5 : 0;

              const preVal = pt.pre ?? 0;
              const postVal = pt.post ?? 0;
              const preH = Math.max((preVal / 100) * chartH, pt.pre !== null ? 3 : 0);
              const postH = Math.max((postVal / 100) * chartH, pt.post !== null ? 3 : 0);

              const preX = showTwo ? centerX - barW - gap / 2 : centerX - barW / 2;
              const postX = showTwo ? centerX + gap / 2 : centerX - barW / 2;

              const postFill =
                postVal >= 80 ? '#2E8B57' : postVal >= 60 ? '#1E3A6D' : '#DC2626';
              const preOnlyFill =
                !hasPostData && pt.pre !== null
                  ? preVal >= 80
                    ? '#2E8B57'
                    : preVal >= 60
                    ? '#1E3A6D'
                    : '#D97706'
                  : '#94A3B8';

              return (
                <g
                  key={pt.id}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  {/* Hover column highlight */}
                  <rect
                    x={padLeft + groupW * idx + 4}
                    y={padTop}
                    width={Math.max(groupW - 8, 10)}
                    height={chartH}
                    rx={6}
                    fill={isHovered ? '#F8FAFC' : 'transparent'}
                  />

                  {pt.pre !== null && (
                    <>
                      <rect
                        x={preX}
                        y={padTop + chartH - preH}
                        width={barW}
                        height={preH}
                        rx={3}
                        fill={preOnlyFill}
                        opacity={isHovered ? 1 : 0.92}
                      />
                      <text
                        x={preX + barW / 2}
                        y={padTop + chartH - preH - 5}
                        textAnchor="middle"
                        className="fill-slate-600 text-[10px] font-mono font-medium"
                      >
                        {pt.pre}%
                      </text>
                    </>
                  )}

                  {pt.post !== null && (
                    <>
                      <rect
                        x={postX}
                        y={padTop + chartH - postH}
                        width={barW}
                        height={postH}
                        rx={3}
                        fill={postFill}
                        opacity={isHovered ? 1 : 0.95}
                      />
                      <text
                        x={postX + barW / 2}
                        y={padTop + chartH - postH - 5}
                        textAnchor="middle"
                        className="fill-slate-900 text-[10px] font-mono font-semibold"
                      >
                        {pt.post}%
                      </text>
                    </>
                  )}

                  {/* X Axis label */}
                  <text
                    x={centerX}
                    y={padTop + chartH + 17}
                    textAnchor="middle"
                    className={`text-[11px] font-semibold ${isHovered ? 'fill-[#1E3A6D]' : 'fill-slate-700'}`}
                  >
                    {pt.code}
                  </text>
                  <text
                    x={centerX}
                    y={padTop + chartH + 32}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px]"
                  >
                    {pt.shortTitle.length > 13 ? `${pt.shortTitle.slice(0, 12)}…` : pt.shortTitle}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Live readout bar (no nested card, subtle hairline divider) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
        {activePoint ? (
          <>
            <span className="font-medium text-slate-900">
              {activePoint.code} · {activePoint.fullTitle} ({activePoint.unitsLabel})
            </span>
            <span className="font-mono-tabular text-slate-700">
              Pre: {activePoint.pre !== null ? `${activePoint.pre}%` : '—'}
              {' · '}
              Post: {activePoint.post !== null ? `${activePoint.post}%` : '—'}
              {activePoint.subtitle ? ` · ${activePoint.subtitle}` : ''}
            </span>
          </>
        ) : (
          <span>Hover any strand column above to inspect Pre, Post, and unit details.</span>
        )}
      </div>
    </div>
  );
}

function StrandRadarChart({ breakdowns }: { breakdowns: StrandBreakdown[] }) {
  const size = 270;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 88;
  const count = breakdowns.length;

  const hasPre = breakdowns.some((b) => b.prePercentage !== null);
  const hasPost = breakdowns.some((b) => b.postPercentage !== null);

  const pointAt = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, pct)) / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const ringPoints = (pct: number) =>
    breakdowns
      .map((_, i) => {
        const p = pointAt(i, pct);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

  const prePolygon = breakdowns
    .map((b, i) => {
      const p = pointAt(i, b.prePercentage ?? 0);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const postPolygon = breakdowns
    .map((b, i) => {
      const p = pointAt(i, b.postPercentage ?? 0);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  const masteredCount = breakdowns.filter((b) => b.status === 'mastered').length;
  const developingCount = breakdowns.filter((b) => b.status === 'developing').length;
  const needsRevCount = breakdowns.filter((b) => b.status === 'needs_revision').length;

  return (
    <div className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Strand Balance Radar</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Shape across all {count} strands against the 80% target ring.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-600">
            {hasPre && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-slate-400" />
                <span>Pre</span>
              </span>
            )}
            {hasPost && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1E3A6D]" />
                <span>Post</span>
              </span>
            )}
          </div>
        </div>

        <div className="mt-2 flex justify-center">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            role="img"
            aria-label="Strand balance radar chart"
            className="w-full max-w-[260px] h-auto select-none"
          >
            {/* Concentric Web Rings */}
            {[25, 50, 80, 100].map((pct) => (
              <polygon
                key={pct}
                points={ringPoints(pct)}
                fill="none"
                stroke={pct === 80 ? '#2E8B57' : '#E2E8F0'}
                strokeWidth={pct === 80 ? 1.4 : 1}
                strokeDasharray={pct === 80 ? '4 3' : undefined}
              />
            ))}

            {/* Spokes & Labels */}
            {breakdowns.map((b, i) => {
              const outer = pointAt(i, 100);
              const labelPos = pointAt(i, 120);
              return (
                <g key={b.strand.id}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="#E2E8F0"
                    strokeWidth={1}
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 4}
                    textAnchor="middle"
                    className="fill-slate-700 text-[11px] font-semibold"
                  >
                    {b.strand.code}
                  </text>
                </g>
              );
            })}

            {/* Pre Polygon */}
            {hasPre && (
              <polygon
                points={prePolygon}
                fill="#94A3B8"
                fillOpacity={hasPost ? 0.16 : 0.25}
                stroke="#64748B"
                strokeWidth={1.75}
                strokeDasharray={hasPost ? '4 3' : undefined}
              />
            )}

            {/* Post Polygon */}
            {hasPost && (
              <polygon
                points={postPolygon}
                fill="#1E3A6D"
                fillOpacity={0.22}
                stroke="#1E3A6D"
                strokeWidth={2}
              />
            )}

            {/* Vertex Dots for Latest Score */}
            {breakdowns.map((b, i) => {
              const pt = pointAt(i, b.latestPercentage);
              const color =
                b.latestPercentage >= 80
                  ? '#2E8B57'
                  : b.latestPercentage >= 60
                  ? '#1E3A6D'
                  : '#DC2626';
              return <circle key={b.strand.id} cx={pt.x} cy={pt.y} r={3.5} fill={color} stroke="#FFFFFF" strokeWidth={1.5} />;
            })}
          </svg>
        </div>
      </div>

      {/* Strand Status Tally */}
      <div className="mt-2 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-center">
        <div>
          <div className="font-mono-tabular text-lg font-bold text-emerald-700">{masteredCount}</div>
          <div className="text-[11px] font-medium text-slate-600">Mastered (≥80%)</div>
        </div>
        <div>
          <div className="font-mono-tabular text-lg font-bold text-amber-700">{developingCount}</div>
          <div className="text-[11px] font-medium text-slate-600">Developing</div>
        </div>
        <div>
          <div className="font-mono-tabular text-lg font-bold text-red-700">{needsRevCount}</div>
          <div className="text-[11px] font-medium text-slate-600">Needs Revision</div>
        </div>
      </div>
    </div>
  );
}

export function StudentAnalyticsGraphs({ breakdowns }: { breakdowns: StrandBreakdown[] }) {
  const hasPostData = breakdowns.some((b) => b.postPercentage !== null);
  const points: StrandSeriesPoint[] = breakdowns.map((b) => ({
    id: b.strand.id,
    code: b.strand.code,
    shortTitle: b.strand.shortTitle,
    fullTitle: b.strand.title,
    unitsLabel: `Units ${b.strand.units.join(', ')}`,
    pre: b.prePercentage,
    post: b.postPercentage,
    latest: b.latestPercentage,
    subtitle:
      b.gainDelta !== null
        ? `${b.gainDelta >= 0 ? `+${b.gainDelta}%` : `${b.gainDelta}%`} gain`
        : undefined,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <GroupedStrandBarChart
          title="Strand Mastery Graph (Pre vs. Post)"
          subtitle="Percentage correct per curriculum strand compared to the 80% readiness target."
          points={points}
          hasPostData={hasPostData}
        />
      </div>
      <div className="lg:col-span-5">
        <StrandRadarChart breakdowns={breakdowns} />
      </div>
    </div>
  );
}

function ReadinessDonutChart({ students }: { students: StudentRecord[] }) {
  const tested = students.filter((s) => Boolean(s.preAttempt || s.postAttempt));
  const counts = {
    mastered: 0,
    developing: 0,
    needsRevision: 0,
  };

  for (const s of tested) {
    const latest = s.postAttempt?.percentage ?? s.preAttempt?.percentage ?? 0;
    if (latest >= 80) counts.mastered += 1;
    else if (latest >= 60) counts.developing += 1;
    else counts.needsRevision += 1;
  }

  const total = tested.length;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: 'Mastered (≥80%)', count: counts.mastered, color: '#2E8B57', textColor: 'text-emerald-700' },
    { label: 'Developing (60–79%)', count: counts.developing, color: '#D97706', textColor: 'text-amber-700' },
    { label: 'Needs Revision (<60%)', count: counts.needsRevision, color: '#DC2626', textColor: 'text-red-700' },
  ];

  let offset = 0;

  return (
    <div className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Class Readiness Distribution</h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Latest overall test tier across {total} tested {total === 1 ? 'student' : 'students'}.
        </p>

        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
          <div className="relative h-36 w-36 shrink-0">
            <svg viewBox="0 0 140 140" role="img" aria-label="Class readiness distribution chart" className="h-full w-full -rotate-90">
              <circle cx={70} cy={70} r={radius} fill="none" stroke="#F1F5F9" strokeWidth={18} />
              {total > 0 &&
                segments.map((seg) => {
                  if (seg.count === 0) return null;
                  const dash = (seg.count / total) * circumference;
                  const currentOffset = offset;
                  offset += dash;
                  return (
                    <circle
                      key={seg.label}
                      cx={70}
                      cy={70}
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth={18}
                      strokeDasharray={`${dash} ${circumference - dash}`}
                      strokeDashoffset={-currentOffset}
                    />
                  );
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono-tabular text-2xl font-bold text-slate-900">{total}</span>
              <span className="text-[11px] font-medium text-slate-500">Tested</span>
            </div>
          </div>

          <div className="w-full space-y-3 sm:w-auto sm:min-w-[185px]">
            {segments.map((seg) => {
              const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
              return (
                <div key={seg.label} className="flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-2 text-slate-700">
                    <span className="h-2.5 w-2.5 rounded-xs shrink-0" style={{ backgroundColor: seg.color }} />
                    <span>{seg.label}</span>
                  </div>
                  <span className={`font-mono-tabular font-semibold ${seg.textColor}`}>
                    {seg.count} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
        {students.length - total > 0
          ? `${students.length - total} enrolled ${students.length - total === 1 ? 'student has' : 'students have'} not submitted a test yet.`
          : 'All students in the current filter have at least one saved test.'}
      </div>
    </div>
  );
}

export function CohortAnalyticsGraphs({
  gradeLabel,
  strandStats,
  students,
}: {
  gradeLabel: string;
  strandStats: CohortStrandStat[];
  students: StudentRecord[];
}) {
  const hasPostData = strandStats.some((s) => s.avgPost !== null);
  const points: StrandSeriesPoint[] = strandStats.map((stat, idx) => ({
    id: stat.strandId,
    code: `S${idx + 1}`,
    shortTitle: stat.shortTitle,
    fullTitle: stat.title,
    unitsLabel: `Units ${stat.units.join(', ')}`,
    pre: stat.avgPre,
    post: stat.avgPost,
    latest: stat.avgLatest,
    subtitle: `${stat.weakStudentCount} < 67%`,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <GroupedStrandBarChart
          title={`${gradeLabel} Class Strand Averages`}
          subtitle="Average Pre-Revision and Post-Revision scores across every curriculum strand."
          points={points}
          hasPostData={hasPostData}
        />
      </div>
      <div className="lg:col-span-5">
        <ReadinessDonutChart students={students} />
      </div>
    </div>
  );
}
