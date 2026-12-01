import { QuestionVisual } from '../types/assessment';

interface QuestionVisualCardProps {
  visual: QuestionVisual;
}

export function QuestionVisualCard({ visual }: QuestionVisualCardProps) {
  if (visual.type === 'scratch_blocks') {
    const blockColors: Record<'motion' | 'control' | 'variables' | 'looks', string> = {
      motion: 'bg-sky-600 border-sky-700 text-white',
      control: 'bg-amber-500 border-amber-600 text-slate-950',
      variables: 'bg-orange-600 border-orange-700 text-white',
      looks: 'bg-indigo-600 border-indigo-700 text-white',
    };

    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="mb-2.5 text-xs font-medium text-slate-500">Scratch Script Preview</div>
        <div className="inline-flex flex-col items-start gap-1.5 font-mono-tabular text-xs font-semibold">
          {visual.hat && (
            <div className="rounded-t-xl rounded-b-md border border-amber-600 bg-amber-400 px-3.5 py-2 text-slate-950 shadow-xs">
              {visual.hat}
            </div>
          )}
          {visual.blocks.map((block, idx) => (
            <div
              key={`${block.label}-${idx}`}
              className={`rounded-md border px-3.5 py-2 shadow-xs ${blockColors[block.kind]} ${
                block.label.startsWith('  ') ? 'ml-5' : ''
              }`}
            >
              {block.label.trim()}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'excel_table') {
    return (
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
          <span className="font-semibold text-slate-700">{visual.title}</span>
          {visual.highlightFormula && (
            <span className="font-mono-tabular text-emerald-700">fx {visual.highlightFormula}</span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100/70 text-slate-500">
                <th className="w-8 border-r border-slate-200 px-2 py-1.5 text-center font-mono-tabular font-normal">
                  #
                </th>
                {visual.headers.map((header, idx) => (
                  <th key={header} className="border-r border-slate-200 px-3 py-1.5 font-semibold text-slate-700 last:border-r-0">
                    <span className="mr-1.5 font-mono-tabular text-slate-400">{String.fromCharCode(65 + idx)}</span>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {visual.rows.map((row, rowIdx) => {
                const isTotal = row[0]?.toLowerCase() === 'total';
                return (
                  <tr key={`${row[0]}-${rowIdx}`} className={isTotal ? 'bg-slate-50 font-semibold' : 'bg-white'}>
                    <td className="border-r border-slate-200 bg-slate-50 px-2 py-1.5 text-center font-mono-tabular text-slate-400">
                      {rowIdx + 2}
                    </td>
                    {row.map((cell, cellIdx) => (
                      <td
                        key={`${cell}-${cellIdx}`}
                        className={`border-r border-slate-200 px-3 py-1.5 last:border-r-0 ${
                          cellIdx > 0 ? 'font-mono-tabular text-right text-slate-800' : 'text-slate-700'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (visual.type === 'chart_preview') {
    const total = visual.items.reduce((acc, item) => acc + item.value, 0);
    const maxVal = Math.max(...visual.items.map((i) => i.value), 1);

    if (visual.chartType === 'pie') {
      let cumulative = 0;
      const radius = 54;
      const cx = 64;
      const cy = 64;

      const slices = visual.items.map((item) => {
        const startAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;
        cumulative += item.value;
        const endAngle = (cumulative / total) * 2 * Math.PI - Math.PI / 2;

        const x1 = cx + radius * Math.cos(startAngle);
        const y1 = cy + radius * Math.sin(startAngle);
        const x2 = cx + radius * Math.cos(endAngle);
        const y2 = cy + radius * Math.sin(endAngle);
        const largeArc = item.value / total > 0.5 ? 1 : 0;

        const d = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
        return { ...item, d };
      });

      return (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="mb-3 text-xs font-semibold text-slate-800">{visual.title}</div>
          <div className="flex flex-wrap items-center gap-6">
            <svg width="128" height="128" viewBox="0 0 128 128" aria-label={visual.title}>
              {slices.map((slice) => (
                <path key={slice.label} d={slice.d} fill={slice.color} stroke="#ffffff" strokeWidth="2" />
              ))}
            </svg>
            <div className="space-y-1.5 text-xs">
              <div className="font-medium text-slate-500">Legend / Key</div>
              {visual.items.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-slate-700">
                  <span className="inline-block h-2.5 w-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                  <span>{item.label}</span>
                  <span className="font-mono-tabular text-slate-500">({item.value})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 text-xs font-semibold text-slate-800">{visual.title}</div>
        <div className="flex items-end gap-4 border-b border-l border-slate-300 px-4 pt-4 pb-1" style={{ height: 140 }}>
          {visual.items.map((item) => {
            const heightPct = Math.round((item.value / maxVal) * 100);
            return (
              <div key={item.label} className="flex flex-1 flex-col items-center justify-end h-full gap-1">
                <span className="font-mono-tabular text-[11px] font-medium text-slate-700">{item.value}</span>
                <div
                  className="w-full max-w-10 rounded-t-sm"
                  style={{ height: `${Math.max(heightPct, 12)}%`, backgroundColor: item.color }}
                />
              </div>
            );
          })}
        </div>
        <div className="mt-1.5 flex gap-4 px-4">
          {visual.items.map((item) => (
            <div key={item.label} className="flex-1 text-center text-[11px] text-slate-600 truncate">
              {item.label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (visual.type === 'arduino_code') {
    return (
      <div className="overflow-hidden rounded-lg border border-slate-800 bg-slate-900 text-slate-100">
        <div className="border-b border-slate-800 bg-slate-950/60 px-3.5 py-2 text-xs font-medium text-slate-300">
          {visual.title}
        </div>
        <pre className="overflow-x-auto p-3.5 font-mono-tabular text-xs leading-relaxed text-emerald-300">
          <code>
            {visual.lines.map((line, i) => (
              <div key={`${i}-${line}`} className="flex gap-3">
                <span className="w-5 select-none text-right text-slate-500">{i + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="mb-2 text-xs font-semibold text-slate-800">{visual.sampleTitle}</div>
      {visual.listType === 'numbered' ? (
        <ol className="list-decimal space-y-1 pl-5 text-xs text-slate-700">
          {visual.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      ) : (
        <ul className="list-disc space-y-1 pl-5 text-xs text-slate-700">
          {visual.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
