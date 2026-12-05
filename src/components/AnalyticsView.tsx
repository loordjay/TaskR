import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ACCENT_PALETTES,
  computeDeskStats,
  formatIsoDateDisplay,
} from '../data/defaultData';
import {
  BrandAccentId,
  DayWorkspace,
  DeskTemplate,
} from '../types/banking';

interface AnalyticsViewProps {
  selectedDate: string;
  workspaces: Record<string, DayWorkspace>;
  desks: DeskTemplate[];
  activeDeskId: string;
  accentId: BrandAccentId;
  effectsEnabled: boolean;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  selectedDate,
  workspaces,
  desks,
  activeDeskId,
  accentId,
  effectsEnabled,
}) => {
  const palette = ACCENT_PALETTES[accentId] ?? ACCENT_PALETTES.cobalt;
  const [scope, setScope] = useState<'active' | 'all'>('all');
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  const activeDesk = desks.find((d) => d.id === activeDeskId) ?? desks[0];

  const scopedTasks = useMemo(() => {
    if (scope === 'active' && activeDesk) {
      return activeDesk.tasks
        .map((t) => ({ ...t, deskName: activeDesk.shortLabel }))
        .sort((a, b) => a.priority - b.priority);
    }
    return desks.flatMap((d) =>
      [...d.tasks]
        .sort((a, b) => a.priority - b.priority)
        .map((t) => ({ ...t, deskName: d.shortLabel }))
    );
  }, [scope, activeDesk, desks]);

  const summary = useMemo(() => {
    const totalLogged = scopedTasks.reduce((s, t) => s + t.count, 0);
    const totalTarget = scopedTasks.reduce((s, t) => s + Math.max(1, t.target), 0);
    const completed = scopedTasks.filter(
      (t) => t.completed || (t.target > 0 && t.count >= t.target)
    ).length;

    const avgAttainment =
      scopedTasks.length > 0
        ? Math.round(
            scopedTasks.reduce((s, t) => {
              const pct =
                t.target > 0
                  ? Math.min(100, (t.count / t.target) * 100)
                  : t.count > 0
                  ? 100
                  : 0;
              return s + pct;
            }, 0) / scopedTasks.length
          )
        : 0;

    const topPerformer = [...scopedTasks].sort((a, b) => {
      const pctA = a.target > 0 ? a.count / a.target : a.count;
      const pctB = b.target > 0 ? b.count / b.target : b.count;
      return pctB - pctA;
    })[0];

    return {
      totalLogged,
      totalTarget,
      completed,
      totalTasks: scopedTasks.length,
      avgAttainment,
      topPerformer,
    };
  }, [scopedTasks]);

  const trendSeries = useMemo(() => {
    const sortedDates = Object.keys(workspaces).sort();
    const recentDates = sortedDates.slice(-7);

    return recentDates.map((date) => {
      const ws = workspaces[date];
      const relevantDesks =
        scope === 'active' && activeDesk
          ? ws.desks.filter((d) => d.id === activeDesk.id)
          : ws.desks;

      const totalLogged = relevantDesks.reduce(
        (sum, d) => sum + d.tasks.reduce((s, t) => s + t.count, 0),
        0
      );
      const totalTarget = relevantDesks.reduce(
        (sum, d) => sum + d.tasks.reduce((s, t) => s + Math.max(1, t.target), 0),
        0
      );
      const pct =
        totalTarget > 0
          ? Math.min(120, Math.round((totalLogged / totalTarget) * 100))
          : 0;

      const [, m, d] = date.split('-');
      return {
        date,
        shortLabel: `${d}/${m}`,
        totalLogged,
        totalTarget,
        pct,
      };
    });
  }, [workspaces, scope, activeDesk]);

  const categoryBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { category: string; logged: number; target: number; items: number }
    >();
    for (const t of scopedTasks) {
      const existing = map.get(t.category) ?? {
        category: t.category,
        logged: 0,
        target: 0,
        items: 0,
      };
      existing.logged += t.count;
      existing.target += Math.max(1, t.target);
      existing.items += 1;
      map.set(t.category, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.logged - a.logged);
  }, [scopedTasks]);

  const maxTrendVal = Math.max(10, ...trendSeries.map((d) => d.totalLogged));
  const activeTrendPoint =
    trendSeries.find((d) => d.date === hoveredDay) ??
    trendSeries.find((d) => d.date === selectedDate) ??
    trendSeries[trendSeries.length - 1];

  return (
    <section aria-label="Progress analytics" className="space-y-6">
      {/* Header & Scope Control */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Target Progress &amp; Performance Analytics
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Date: {formatIsoDateDisplay(selectedDate, 'DD/MM/YYYY')} · Real-time attainment across your prioritized banking metrics
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              scope === 'all'
                ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            All Desks Combined
          </button>
          {activeDesk && (
            <button
              type="button"
              onClick={() => setScope('active')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                scope === 'active'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {activeDesk.shortLabel} Only
            </button>
          )}
        </div>
      </div>

      {/* 4-Column Hairline KPI Strip */}
      <motion.div
        initial={effectsEnabled ? { opacity: 0, y: 8 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 lg:grid-cols-4"
      >
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Actions Logged
          </p>
          <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.totalLogged}
            <span className="ml-1.5 text-xs font-normal text-slate-400 dark:text-slate-500">
              / {summary.totalTarget}
            </span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Average Attainment
          </p>
          <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.avgAttainment}%
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Targets Met
          </p>
          <p className="mt-1.5 font-mono text-xl sm:text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.completed}
            <span className="ml-1 text-sm font-normal text-slate-400 dark:text-slate-500">
              of {summary.totalTasks}
            </span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Top Metric
          </p>
          <p className="mt-1.5 truncate font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
            {summary.topPerformer ? summary.topPerformer.title : '—'}
          </p>
          {summary.topPerformer && (
            <p className="mt-0.5 font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
              {summary.topPerformer.count} / {summary.topPerformer.target} logged
            </p>
          )}
        </div>
      </motion.div>

      {/* Two-Column Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Item-by-Item Attainment Bars */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Metric Attainment by Priority Order
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current count against daily target across your prioritized list
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              {scopedTasks.length} items
            </span>
          </div>

          <div className="mt-4 space-y-3.5">
            {scopedTasks.map((task) => {
              const pct =
                task.target > 0
                  ? Math.min(100, Math.round((task.count / task.target) * 100))
                  : task.count > 0
                  ? 100
                  : 0;
              const statusLabel =
                pct >= 100
                  ? 'Met'
                  : pct >= 50
                  ? 'On Track'
                  : task.count === 0
                  ? 'Not Started'
                  : 'Low';

              return (
                <div key={`${task.deskName}-${task.id}`} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                        #{String(task.priority).padStart(2, '0')}
                      </span>
                      <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                        {task.title}
                      </span>
                      {scope === 'all' && (
                        <span className="hidden sm:inline text-slate-400 dark:text-slate-500 shrink-0">
                          · {task.deskName}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 font-mono tabular-nums">
                      <span className="text-slate-600 dark:text-slate-400">
                        {task.count}/{task.target}
                      </span>
                      <span
                        className={`w-12 text-right font-semibold ${
                          pct >= 100
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : pct >= 50
                            ? palette.textClass
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          pct >= 100
                            ? 'bg-emerald-600'
                            : pct >= 50
                            ? palette.bgClass
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-20 text-right text-[11px] text-slate-500 dark:text-slate-400">
                      {statusLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Multi-Day Volume Trend + Category Table */}
        <div className="space-y-6 lg:col-span-5">
          {/* 7-Day Trend SVG Chart */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Daily Volume Trend
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Total logged actions across tracked branch dates
                </p>
              </div>
              {activeTrendPoint && (
                <div className="text-right font-mono tabular-nums">
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {activeTrendPoint.totalLogged} actions
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {activeTrendPoint.shortLabel} · {activeTrendPoint.pct}% of goal
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5">
              <svg
                viewBox="0 0 360 160"
                className="w-full h-44 overflow-visible"
                role="img"
                aria-label="Daily banking volume bar chart"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                  const y = 130 - ratio * 105;
                  return (
                    <g key={ratio}>
                      <line
                        x1="28"
                        x2="352"
                        y1={y}
                        y2={y}
                        className="stroke-slate-200 dark:stroke-slate-800"
                        strokeDasharray={ratio === 0 ? undefined : '3 3'}
                        strokeWidth="1"
                      />
                      <text
                        x="22"
                        y={y + 3}
                        textAnchor="end"
                        className="fill-slate-400 dark:fill-slate-500 font-mono text-[9px]"
                      >
                        {Math.round(maxTrendVal * ratio)}
                      </text>
                    </g>
                  );
                })}

                {trendSeries.map((pt, index) => {
                  const slotWidth = 320 / Math.max(1, trendSeries.length);
                  const barW = Math.min(28, slotWidth * 0.54);
                  const x = 32 + index * slotWidth + (slotWidth - barW) / 2;
                  const barH = Math.max(4, (pt.totalLogged / maxTrendVal) * 105);
                  const y = 130 - barH;
                  const isSelected = pt.date === selectedDate;
                  const isHovered = pt.date === hoveredDay;

                  return (
                    <g
                      key={pt.date}
                      onMouseEnter={() => setHoveredDay(pt.date)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx="4"
                        fill={
                          isSelected || isHovered
                            ? palette.primaryHex
                            : undefined
                        }
                        className={`transition-colors duration-150 ${
                          isSelected || isHovered
                            ? ''
                            : 'fill-slate-300 dark:fill-slate-700'
                        }`}
                      />
                      <text
                        x={x + barW / 2}
                        y={y - 5}
                        textAnchor="middle"
                        className={`font-mono text-[9px] font-semibold ${
                          isSelected || isHovered
                            ? 'fill-slate-900 dark:fill-slate-100'
                            : 'fill-slate-500 dark:fill-slate-400'
                        }`}
                      >
                        {pt.totalLogged}
                      </text>
                      <text
                        x={x + barW / 2}
                        y="148"
                        textAnchor="middle"
                        className={`font-mono text-[10px] ${
                          isSelected
                            ? 'fill-slate-900 dark:fill-slate-100 font-bold'
                            : 'fill-slate-500 dark:fill-slate-400'
                        }`}
                      >
                        {pt.shortLabel}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Desk & Category Breakdown Table */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="border-b border-slate-100 dark:border-slate-800 px-5 py-3.5">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                Service Category Breakdown
              </h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-2.5 font-semibold">Category</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Logged</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Goal</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {categoryBreakdown.map((row) => {
                  const rate =
                    row.target > 0
                      ? Math.min(100, Math.round((row.logged / row.target) * 100))
                      : 0;
                  return (
                    <tr
                      key={row.category}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                        {row.category}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
                        {row.logged}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {row.target}
                      </td>
                      <td className="px-5 py-2.5 text-right font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                        {rate}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Desk-by-Desk Quick Comparison */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Report Desk Comparison
            </h3>
            <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {desks.map((d) => {
                const st = computeDeskStats(d);
                return (
                  <div
                    key={d.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {d.name}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {st.completedCount} of {st.totalTasks} targets met
                      </p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {st.totalLogged} / {st.totalTarget}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {st.avgItemAttainmentPct}% avg
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
