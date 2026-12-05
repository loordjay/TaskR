import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { ACCENT_PALETTES, TODAY_ISO } from '../data/defaultData';
import {
  BrandAccentId,
  DeskTemplate,
  ReportStylePreset,
  TaskItem,
} from '../types/banking';

interface TaskBoardProps {
  selectedDate: string;
  onChangeDate: (isoDate: string) => void;
  desks: DeskTemplate[];
  activeDeskId: string;
  onSelectDesk: (deskId: string) => void;
  onUpdateTask: (deskId: string, taskId: string, patch: Partial<TaskItem>) => void;
  onReorderTasks: (deskId: string, sourceTaskId: string, targetTaskId: string) => void;
  onMoveTaskStep: (deskId: string, taskId: string, direction: 'up' | 'down') => void;
  onAddTask: (deskId: string, title: string, category: string, target: number) => void;
  onDeleteTask: (deskId: string, taskId: string) => void;
  onResetDeskCounts: (deskId: string) => void;
  onCreateDesk: (name: string, shortLabel: string, stylePreset: ReportStylePreset) => void;
  onDeleteDesk: (deskId: string) => void;
  accentId: BrandAccentId;
  effectsEnabled: boolean;
}

type TaskFilter = 'all' | 'met' | 'pending';

function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const TaskBoard: React.FC<TaskBoardProps> = ({
  selectedDate,
  onChangeDate,
  desks,
  activeDeskId,
  onSelectDesk,
  onUpdateTask,
  onReorderTasks,
  onMoveTaskStep,
  onAddTask,
  onDeleteTask,
  onResetDeskCounts,
  onCreateDesk,
  onDeleteDesk,
  accentId,
  effectsEnabled,
}) => {
  const palette = ACCENT_PALETTES[accentId] ?? ACCENT_PALETTES.cobalt;
  const activeDesk = desks.find((d) => d.id === activeDeskId) ?? desks[0];

  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);
  const [dragArmedTaskId, setDragArmedTaskId] = useState<string | null>(null);

  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState('Branch Service');
  const [newTaskTarget, setNewTaskTarget] = useState(5);

  const [showAddDesk, setShowAddDesk] = useState(false);
  const [newDeskName, setNewDeskName] = useState('');
  const [newDeskShort, setNewDeskShort] = useState('');
  const [newDeskStyle, setNewDeskStyle] = useState<ReportStylePreset>('dot');

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const mobileQuickDays = useMemo(() => {
    return [-4, -3, -2, -1, 0].map((offset) => {
      const iso = shiftIsoDate(TODAY_ISO, offset);
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return {
        iso,
        weekday: WEEKDAYS[dt.getUTCDay()],
        dayNum: String(d).padStart(2, '0'),
      };
    });
  }, []);

  if (!activeDesk) return null;

  const sortedTasks = [...activeDesk.tasks].sort((a, b) => a.priority - b.priority);
  const isFiltered = filter !== 'all' || searchQuery.trim().length > 0;

  const visibleTasks = sortedTasks.filter((task) => {
    const isMet = task.completed || (task.target > 0 && task.count >= task.target);
    if (filter === 'met' && !isMet) return false;
    if (filter === 'pending' && isMet) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        task.title.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(
      activeDesk.id,
      newTaskTitle.trim(),
      newTaskCategory.trim() || 'Branch Service',
      Math.max(1, Number(newTaskTarget) || 1)
    );
    setNewTaskTitle('');
    setNewTaskTarget(5);
    setShowAddTask(false);
  };

  const handleAddDeskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeskName.trim()) return;
    onCreateDesk(
      newDeskName.trim(),
      newDeskShort.trim() || newDeskName.trim().slice(0, 14),
      newDeskStyle
    );
    setNewDeskName('');
    setNewDeskShort('');
    setShowAddDesk(false);
  };

  return (
    <section aria-label="Daily task prioritization board" className="space-y-4">
      {/* Desk Template Selector + Date Switcher */}
      <div className="rounded-2xl sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 transition-colors duration-200">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Segmented Desk Type Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Daily report types"
              className="inline-flex max-w-full overflow-x-auto items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1"
            >
              {desks.map((desk) => {
                const isSelected = desk.id === activeDesk.id;
                return (
                  <button
                    key={desk.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectDesk(desk.id)}
                    className={`rounded-md px-3 py-2 sm:py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[38px] sm:min-h-0 ${
                      isSelected
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    {desk.shortLabel}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAddDesk((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 min-h-[40px] sm:min-h-[34px] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Daily Type</span>
            </button>
          </div>

          {/* Mobile Quick 5-Day Date Strip */}
          <div className="grid grid-cols-5 gap-1.5 sm:hidden">
            {mobileQuickDays.map((day) => {
              const active = day.iso === selectedDate;
              return (
                <button
                  key={day.iso}
                  type="button"
                  onClick={() => onChangeDate(day.iso)}
                  className={`flex flex-col items-center justify-center rounded-xl py-2 text-xs transition-colors min-h-[50px] cursor-pointer ${
                    active
                      ? `${palette.bgClass} text-white font-bold`
                      : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="text-[10px] opacity-80">{day.weekday}</span>
                  <span className="font-mono text-xs tabular-nums">{day.dayNum}</span>
                </button>
              );
            })}
          </div>

          {/* Date Controls (Compact full picker on all viewports) */}
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onChangeDate(shiftIsoDate(selectedDate, -1))}
              aria-label="Previous day"
              className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <label className="relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 min-h-[44px] sm:min-h-[36px] text-xs font-medium text-slate-800 dark:text-slate-200">
              <Calendar className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) onChangeDate(e.target.value);
                }}
                aria-label="Select tracking date"
                className="font-mono text-xs font-medium text-slate-800 dark:text-slate-100 bg-transparent focus:outline-none cursor-pointer dark:[color-scheme:dark]"
              />
            </label>

            <button
              type="button"
              onClick={() => onChangeDate(shiftIsoDate(selectedDate, 1))}
              aria-label="Next day"
              className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {selectedDate !== TODAY_ISO && (
              <button
                type="button"
                onClick={() => onChangeDate(TODAY_ISO)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 min-h-[44px] sm:min-h-[36px] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Today
              </button>
            )}
          </div>
        </div>

        {/* Optional New Daily Report Type Form */}
        {showAddDesk && (
          <form
            onSubmit={handleAddDeskSubmit}
            className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 sm:grid-cols-4"
          >
            <input
              type="text"
              value={newDeskName}
              onChange={(e) => setNewDeskName(e.target.value)}
              placeholder="Report Type Name (e.g. Loan & Gold Desk)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:col-span-2"
              required
            />
            <input
              type="text"
              value={newDeskShort}
              onChange={(e) => setNewDeskShort(e.target.value)}
              placeholder="Tab Label (e.g. Loans)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <div className="flex items-center gap-2">
              <select
                value={newDeskStyle}
                onChange={(e) => setNewDeskStyle(e.target.value as ReportStylePreset)}
                aria-label="WhatsApp numbering format"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-blue-600 focus:outline-none"
              >
                <option value="dot">Format: 1. Item:- 0</option>
                <option value="paren">Format: 1) Item :- 00</option>
              </select>
              <button
                type="submit"
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] ${palette.bgClass} ${palette.bgHoverClass}`}
              >
                Create
              </button>
            </div>
          </form>
        )}

        {/* Active Desk Summary & Search/Filter Controls */}
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {activeDesk.name}
              </h2>
              {desks.length > 2 && activeDesk.id.startsWith('custom-') && (
                <button
                  type="button"
                  onClick={() => onDeleteDesk(activeDesk.id)}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Remove Type
                </button>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Drag rows or tap arrows to set priority order — numbering updates in WhatsApp automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <div className="relative col-span-2 sm:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter tasks..."
                aria-label="Filter banking tasks"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 py-2 sm:py-1.5 pl-8 pr-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none sm:w-44 min-h-[40px] sm:min-h-0"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              {(['all', 'pending', 'met'] as TaskFilter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`flex-1 sm:flex-initial rounded-md px-2.5 py-2 sm:py-1 text-xs font-medium capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === f
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {f === 'all' ? 'All' : f === 'met' ? 'Target Met' : 'Pending'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowAddTask((prev) => !prev)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 sm:py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 min-h-[42px] sm:min-h-[34px] cursor-pointer ${palette.bgClass} ${palette.bgHoverClass}`}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </button>

            <button
              type="button"
              onClick={() => onResetDeskCounts(activeDesk.id)}
              title="Reset all counts in this desk to 0"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 sm:py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 min-h-[42px] sm:min-h-[34px] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear Counts</span>
            </button>
          </div>
        </div>

        {/* Add Task Inline Form */}
        {showAddTask && (
          <form
            onSubmit={handleAddTaskSubmit}
            className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-200 dark:border-slate-800 pt-4 sm:grid-cols-12"
          >
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task Name (e.g. APY Enrolment)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:col-span-5"
              required
            />
            <input
              type="text"
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value)}
              placeholder="Category (e.g. Social Security)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:col-span-4"
            />
            <div className="flex items-center gap-2 sm:col-span-3">
              <input
                type="number"
                min={1}
                value={newTaskTarget}
                onChange={(e) => setNewTaskTarget(Number(e.target.value))}
                aria-label="Daily target"
                placeholder="Target"
                className="w-24 sm:w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-semibold text-white whitespace-nowrap cursor-pointer min-h-[42px] ${palette.bgClass} ${palette.bgHoverClass}`}
              >
                Save
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Drag-and-Drop Prioritized Task Rows */}
      <div className="rounded-2xl sm:rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-colors duration-200">
        {/* Desktop Column Header */}
        <div className="hidden sm:grid sm:grid-cols-12 items-center gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-4 py-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <div className="col-span-1">Priority</div>
          <div className="col-span-5">Task &amp; Service Line</div>
          <div className="col-span-3 text-center">Logged / Target</div>
          <div className="col-span-2">Progress</div>
          <div className="col-span-1 text-right">Order</div>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No banking tasks match the current filter.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Reset the filter or add a new target item to this daily desk.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Show All Tasks
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleTasks.map((task, idx) => {
              const pct =
                task.target > 0
                  ? Math.min(100, Math.round((task.count / task.target) * 100))
                  : task.count > 0
                  ? 100
                  : 0;
              const isTargetMet =
                task.completed || (task.target > 0 && task.count >= task.target);
              const isDragging = draggedTaskId === task.id;
              const isDragOver =
                dragOverTaskId === task.id && draggedTaskId !== task.id;

              return (
                <motion.li
                  key={task.id}
                  layout={effectsEnabled}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div
                    draggable={!isFiltered && dragArmedTaskId === task.id}
                    onDragStart={(e) => {
                      if (isFiltered) return;
                      setDraggedTaskId(task.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', task.id);
                    }}
                    onDragOver={(e) => {
                      if (isFiltered || !draggedTaskId) return;
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                      if (dragOverTaskId !== task.id) {
                        setDragOverTaskId(task.id);
                      }
                    }}
                    onDragLeave={() => {
                      if (dragOverTaskId === task.id) {
                        setDragOverTaskId(null);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      const sourceId =
                        draggedTaskId || e.dataTransfer.getData('text/plain');
                      if (sourceId && sourceId !== task.id && !isFiltered) {
                        onReorderTasks(activeDesk.id, sourceId, task.id);
                      }
                      setDraggedTaskId(null);
                      setDragOverTaskId(null);
                      setDragArmedTaskId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedTaskId(null);
                      setDragOverTaskId(null);
                      setDragArmedTaskId(null);
                    }}
                    className={`group flex flex-col gap-3 px-3.5 py-3.5 sm:grid sm:grid-cols-12 sm:items-center sm:px-4 sm:py-3 transition-colors ${
                      isDragging
                        ? 'bg-blue-50/50 dark:bg-blue-950/30 opacity-50'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/50'
                    } ${
                      isDragOver
                        ? 'ring-2 ring-inset ring-blue-600 bg-blue-50/40 dark:bg-blue-950/40'
                        : ''
                    }`}
                  >
                    {/* Desktop Priority Col + Mobile Top Row Header */}
                    <div className="flex items-center justify-between gap-2 sm:contents">
                      {/* Priority Rank & Drag Grip */}
                      <div className="flex items-center gap-1.5 sm:gap-2 sm:col-span-1 shrink-0">
                        <button
                          type="button"
                          disabled={isFiltered}
                          onMouseEnter={() => setDragArmedTaskId(task.id)}
                          onMouseLeave={() => {
                            if (draggedTaskId !== task.id) setDragArmedTaskId(null);
                          }}
                          onTouchStart={() => setDragArmedTaskId(task.id)}
                          title={
                            isFiltered
                              ? 'Clear search/filter to drag reorder'
                              : 'Drag to prioritize'
                          }
                          aria-label={`Drag ${task.title} to reorder`}
                          className={`hidden sm:inline-flex h-8 w-6 items-center justify-center rounded text-slate-400 dark:text-slate-500 transition-colors ${
                            isFiltered
                              ? 'cursor-not-allowed opacity-40'
                              : 'cursor-grab hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 active:cursor-grabbing'
                          }`}
                        >
                          <GripVertical className="h-4 w-4" />
                        </button>
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                          {String(task.priority).padStart(2, '0')}
                        </span>
                      </div>

                      {/* Completion Checkbox & Task Name */}
                      <div className="flex items-center gap-2 sm:gap-3 sm:col-span-5 min-w-0 flex-1">
                        <motion.button
                          type="button"
                          whileTap={effectsEnabled ? { scale: 0.88 } : undefined}
                          onClick={() =>
                            onUpdateTask(activeDesk.id, task.id, {
                              completed: !task.completed,
                            })
                          }
                          aria-label={`Mark ${task.title} as ${
                            task.completed ? 'incomplete' : 'completed'
                          }`}
                          className="flex h-10 w-8 sm:h-6 sm:w-6 shrink-0 items-center justify-center cursor-pointer"
                        >
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded border transition-colors ${
                              isTargetMet
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-950 text-transparent hover:border-slate-400'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        </motion.button>

                        <div className="min-w-0 flex-1">
                          {editingTaskId === task.id ? (
                            <input
                              type="text"
                              autoFocus
                              value={task.title}
                              onChange={(e) =>
                                onUpdateTask(activeDesk.id, task.id, {
                                  title: e.target.value,
                                })
                              }
                              onBlur={() => setEditingTaskId(null)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === 'Escape') {
                                  setEditingTaskId(null);
                                }
                              }}
                              className="w-full rounded border border-blue-500 bg-white dark:bg-slate-950 px-2 py-1 text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => setEditingTaskId(task.id)}
                              title="Click to rename task"
                              className={`block max-w-full truncate text-left text-sm font-semibold transition-colors cursor-text ${
                                isTargetMet
                                  ? 'text-slate-900 dark:text-white'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {task.title}
                            </button>
                          )}
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                            <span>{task.category}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                isTargetMet
                                  ? 'font-medium text-emerald-700 dark:text-emerald-400'
                                  : ''
                              }
                            >
                              {isTargetMet
                                ? 'Target Met'
                                : `${Math.max(0, task.target - task.count)} left`}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Mobile Inline Reorder & Delete */}
                      <div className="flex items-center gap-0.5 sm:hidden shrink-0">
                        <button
                          type="button"
                          disabled={isFiltered || idx === 0}
                          onClick={() => onMoveTaskStep(activeDesk.id, task.id, 'up')}
                          aria-label={`Move ${task.title} up`}
                          className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isFiltered || idx === visibleTasks.length - 1}
                          onClick={() => onMoveTaskStep(activeDesk.id, task.id, 'down')}
                          aria-label={`Move ${task.title} down`}
                          className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(activeDesk.id, task.id)}
                          aria-label={`Delete ${task.title}`}
                          className="inline-flex h-10 w-9 items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Mobile Bottom Row / Desktop Cols 6-12 */}
                    <div className="flex items-center justify-between gap-3 pl-6 sm:pl-0 sm:contents">
                      {/* Interactive Counter & Target Controls */}
                      <div className="flex items-center gap-1.5 sm:col-span-3 sm:justify-center">
                        <div className="inline-flex items-center rounded-xl sm:rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                          <motion.button
                            type="button"
                            whileTap={effectsEnabled ? { scale: 0.9 } : undefined}
                            onClick={() =>
                              onUpdateTask(activeDesk.id, task.id, {
                                count: Math.max(0, task.count - 1),
                              })
                            }
                            aria-label={`Decrease ${task.title} count`}
                            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer rounded-l-xl sm:rounded-l-lg"
                          >
                            <Minus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                          </motion.button>

                          <input
                            type="number"
                            min={0}
                            value={task.count}
                            onChange={(e) =>
                              onUpdateTask(activeDesk.id, task.id, {
                                count: Math.max(0, parseInt(e.target.value, 10) || 0),
                              })
                            }
                            aria-label={`${task.title} daily count`}
                            className="w-12 h-11 sm:h-9 border-x border-slate-200 dark:border-slate-700 bg-transparent text-center font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100 focus:bg-blue-50/40 dark:focus:bg-blue-950/30 focus:outline-none"
                          />

                          <motion.button
                            type="button"
                            whileTap={effectsEnabled ? { scale: 0.9 } : undefined}
                            onClick={() =>
                              onUpdateTask(activeDesk.id, task.id, {
                                count: task.count + 1,
                              })
                            }
                            aria-label={`Increase ${task.title} count`}
                            className="inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white cursor-pointer rounded-r-xl sm:rounded-r-lg"
                          >
                            <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                          </motion.button>
                        </div>

                        <div className="flex items-center gap-0.5 text-xs text-slate-500 dark:text-slate-400">
                          <span>/</span>
                          <input
                            type="number"
                            min={1}
                            value={task.target}
                            onChange={(e) =>
                              onUpdateTask(activeDesk.id, task.id, {
                                target: Math.max(1, parseInt(e.target.value, 10) || 1),
                              })
                            }
                            title="Edit daily target"
                            aria-label={`${task.title} daily target`}
                            className="w-10 sm:w-11 h-10 sm:h-8 rounded border border-transparent text-center font-mono text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400 hover:border-slate-200 dark:hover:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-950 focus:text-slate-900 dark:focus:text-slate-100 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Inline Attainment Progress Bar */}
                      <div className="flex flex-1 items-center gap-2 sm:col-span-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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
                        <span className="w-9 text-right font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                          {pct}%
                        </span>
                      </div>

                      {/* Desktop Step Reorder & Delete Actions */}
                      <div className="hidden sm:flex items-center justify-end gap-1 sm:col-span-1">
                        <button
                          type="button"
                          disabled={isFiltered || idx === 0}
                          onClick={() => onMoveTaskStep(activeDesk.id, task.id, 'up')}
                          aria-label={`Move ${task.title} up`}
                          className="inline-flex h-8 w-7 items-center justify-center rounded text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={isFiltered || idx === visibleTasks.length - 1}
                          onClick={() => onMoveTaskStep(activeDesk.id, task.id, 'down')}
                          aria-label={`Move ${task.title} down`}
                          className="inline-flex h-8 w-7 items-center justify-center rounded text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(activeDesk.id, task.id)}
                          aria-label={`Delete ${task.title}`}
                          className="inline-flex h-8 w-7 items-center justify-center rounded text-slate-400 dark:text-slate-500 hover:bg-red-50 dark:hover:bg-red-950/50 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
};
