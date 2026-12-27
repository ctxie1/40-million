import React, { useMemo, useState } from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { CALENDAR_MEMBERS } from '../data/seedData';

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export const GroupCalendarScreen: React.FC = () => {
  const { state, navigate, toggleBusyDay, scheduleCalendarTask, showReceived } = useApp();
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(12);
  const [selectedDay, setSelectedDay] = useState(9);
  const [tapMode, setTapMode] = useState<'busy' | 'view'>('busy');
  const [tapFeedback, setTapFeedback] = useState<string | null>(null);
  const [scheduleInput, setScheduleInput] = useState('');
  const [showSyncToast, setShowSyncToast] = useState(false);

  const monthKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
  const busyMap = state.busyByMonth[monthKey] || {};
  const taskMap = state.scheduledByMonth[monthKey] || {};

  const teacherMap = useMemo(() => {
    const map: Record<number, string> = {};
    state.milestones.forEach((m) => {
      const [y, mo, d] = m.date.split('-').map(Number);
      if (y === currentYear && mo === currentMonth && !Number.isNaN(d)) {
        map[d] = m.tag;
      }
    });
    return map;
  }, [state.milestones, currentYear, currentMonth]);

  const firstDayOffset = new Date(currentYear, currentMonth - 1, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const getWeekday = (d: number) => WEEKDAYS[new Date(currentYear, currentMonth - 1, d).getDay()];

  const selectedBusyList = busyMap[selectedDay] || [];
  const selectedTasks = taskMap[selectedDay] || [];
  const isMeBusy = selectedBusyList.includes('me');

  const openDays = useMemo(() => {
    const list: number[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      if (!busyMap[d] || busyMap[d].length === 0) {
        list.push(d);
      }
    }
    return list;
  }, [busyMap, daysInMonth]);

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const handleDayClick = (day: number) => {
    setSelectedDay(day);
    if (tapMode === 'busy') {
      const wasBusy = (busyMap[day] || []).includes('me');
      toggleBusyDay(monthKey, day);
      setTapFeedback(
        wasBusy
          ? `已取消 ${currentMonth} 月 ${day} 日的沒空標記，組員現在看得到你有空！`
          : `已標記 ${currentMonth} 月 ${day} 日「我有事無法作業」，組員皆可看見！`
      );
    }
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = scheduleInput.trim();
    if (!clean) return;
    const weekday = getWeekday(selectedDay);
    scheduleCalendarTask(monthKey, selectedDay, weekday, clean);
    setScheduleInput('');
    setShowSyncToast(true);
    showReceived({
      sourceLabel: '組內共時協作日曆',
      message: '工作安排已排入日曆，並同步新增至「組內匿名任務板」細項清單。',
      summaryLines: [
        `日期：${currentMonth} 月 ${selectedDay} 日（週${weekday}）`,
        `項目：${clean}`,
      ],
      primaryAction: {
        label: '返回共時日曆',
        target: 'group-calendar',
        icon: 'calendar_month',
      },
      secondaryAction: {
        label: '查看匿名任務板',
        target: 'task-board',
        icon: 'checklist',
      },
    });
  };

  const memberLabel = (key: string) =>
    key === 'me' ? `你（${state.alias}）` : CALENDAR_MEMBERS[key]?.name || key;

  return (
    <MobileFrame className="pb-12">
      <div>
        {/* Contextual Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('task-board')}
              aria-label="返回任務板"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                組內共時協作日曆
              </h1>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                第 1 組 · 無需公開行程細節
              </span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-section">
          {/* Legend Card */}
          <section aria-label="組員沒空顏色標記圖例">
            <article className="w-full p-gutter-lg rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-primary">
                  沒空日子標記圖例
                </span>
                <span className="font-label text-[11px] leading-[16px] font-medium text-calm-green">
                  未標記 = 全員有空
                </span>
              </div>
              <div className="flex flex-wrap gap-gutter-xs">
                {(['me', 'b', 'c', 'd'] as const).map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant/50 font-label text-[11px] leading-[16px] font-medium text-light-on-surface"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${CALENDAR_MEMBERS[k].dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{memberLabel(k)}</span>
                  </span>
                ))}
              </div>
              <div className="pt-gutter-xs border-t border-light-outline-variant/40 flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  師長課堂發布（直接標於日期下方）
                </span>
                <span className="px-gutter-sm py-0.5 rounded bg-soft-beige text-light-primary font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
                  演練 / 繳交
                </span>
              </div>
            </article>
          </section>

          {/* Interactive Monthly Calendar */}
          <section
            aria-label={`${currentYear} 年 ${currentMonth} 月共時日曆`}
            className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex flex-col gap-gutter-md"
          >
            <header className="flex items-center justify-between gap-gutter-xs">
              <div className="flex items-center gap-gutter-xs">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="上個月"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 hover:bg-warm-cream transition-colors cursor-pointer"
                >
                  <Icon name="chevron_left" className="text-[20px]" />
                </button>
                <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface whitespace-nowrap">
                  {currentYear} 年 {currentMonth} 月
                </h2>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="下個月"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant/60 hover:bg-warm-cream transition-colors cursor-pointer"
                >
                  <Icon name="chevron_right" className="text-[20px]" />
                </button>
              </div>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary whitespace-nowrap">
                點選即標記沒空
              </span>
            </header>

            {/* Tap Mode Switcher */}
            <div
              role="group"
              aria-label="日曆點擊模式"
              className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container-high border border-light-outline-variant/40"
            >
              <button
                type="button"
                aria-pressed={tapMode === 'busy'}
                onClick={() => setTapMode('busy')}
                className={`min-h-11 rounded-full font-label text-[11px] leading-[16px] font-medium transition-colors cursor-pointer ${
                  tapMode === 'busy'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                點選標記我沒空
              </button>
              <button
                type="button"
                aria-pressed={tapMode === 'view'}
                onClick={() => setTapMode('view')}
                className={`min-h-11 rounded-full font-label text-[11px] leading-[16px] font-medium transition-colors cursor-pointer ${
                  tapMode === 'view'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                點選查看／排工作
              </button>
            </div>

            {tapFeedback && (
              <div
                className="p-gutter-md rounded-lg bg-warm-cream border border-light-outline-variant/60 flex items-center gap-gutter-sm"
                role="status"
              >
                <Icon name="event_busy" className="text-light-primary text-[18px] shrink-0" />
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface">
                  {tapFeedback}
                </span>
              </div>
            )}

            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-gutter-xs text-center">
              {WEEKDAYS.map((wd) => (
                <span
                  key={wd}
                  className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant"
                >
                  {wd}
                </span>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-gutter-xs">
              {Array.from({ length: firstDayOffset }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-[56px]" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const busyList = busyMap[day] || [];
                const isSelected = day === selectedDay;
                const isUnmarked = busyList.length === 0;
                const hasTask = (taskMap[day] || []).length > 0;
                const teacherTag = teacherMap[day];

                let cellClass =
                  'min-h-[56px] py-1 rounded-lg flex flex-col items-center justify-between transition-colors duration-state-change border cursor-pointer ';
                if (isSelected) {
                  cellClass += 'bg-light-primary text-light-on-primary border-light-primary';
                } else if (isUnmarked) {
                  cellClass +=
                    'bg-light-surface-container-lowest text-light-on-surface border-calm-green/50 hover:bg-warm-cream';
                } else if (busyList.length === 1) {
                  const only = busyList[0];
                  if (only === 'me')
                    cellClass +=
                      'bg-light-primary/15 text-light-on-surface border-light-primary/50 hover:bg-light-primary/25';
                  else if (only === 'b')
                    cellClass +=
                      'bg-caution-amber/20 text-light-on-surface border-caution-amber/50 hover:bg-caution-amber/30';
                  else if (only === 'c')
                    cellClass +=
                      'bg-milk-tea/30 text-light-on-surface border-milk-tea hover:bg-milk-tea/40';
                  else
                    cellClass +=
                      'bg-nude-pink/50 text-light-on-surface border-nude-pink hover:bg-nude-pink/70';
                } else {
                  cellClass +=
                    'bg-soft-beige/70 text-light-on-surface border-light-outline-variant hover:bg-soft-beige';
                }

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayClick(day)}
                    aria-label={`${currentMonth}月${day}日${teacherTag ? ' 師長發布' + teacherTag : ''}`}
                    className={cellClass}
                  >
                    <span className="font-mono text-[12px] leading-none font-medium tabular-nums">
                      {day}
                    </span>
                    {teacherTag ? (
                      <span
                        className={`px-1 rounded text-[10px] font-label leading-tight whitespace-nowrap ${
                          isSelected
                            ? 'bg-light-on-primary/20 text-light-on-primary'
                            : 'bg-soft-beige text-light-primary'
                        }`}
                      >
                        {teacherTag}
                      </span>
                    ) : (
                      <span className="h-[12px]" aria-hidden="true" />
                    )}
                    <div className="flex items-center justify-center gap-0.5 h-2">
                      {busyList.length > 0 ? (
                        busyList.map((mKey) => (
                          <span
                            key={mKey}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected && mKey === 'me'
                                ? 'bg-light-on-primary'
                                : CALENDAR_MEMBERS[mKey]?.dotClass || 'bg-light-primary'
                            }`}
                          />
                        ))
                      ) : hasTask ? (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSelected ? 'bg-light-on-primary' : 'bg-calm-green'
                          }`}
                        />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Day Detail */}
          <section aria-label="選定日期空檔與工作安排" className="flex flex-col gap-gutter-md">
            <article className="w-full p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                    {currentMonth} 月 {selectedDay} 日（週{getWeekday(selectedDay)}）
                  </span>
                  <span
                    className={`font-label text-[13px] leading-[18px] font-medium ${
                      selectedBusyList.length === 0 ? 'text-calm-green' : 'text-caution-amber'
                    }`}
                  >
                    {selectedBusyList.length === 0
                      ? '未標記 · 全員皆可進行作業'
                      : `已有 ${selectedBusyList.length} 位組員標記沒空`}
                  </span>
                </div>
                <span
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-[11px] leading-[16px] font-medium shrink-0 whitespace-nowrap ${
                    selectedBusyList.length === 0
                      ? 'bg-light-surface-container-lowest text-calm-green border border-calm-green/40'
                      : 'bg-warm-cream text-light-primary border border-light-outline-variant/60'
                  }`}
                >
                  {selectedBusyList.length === 0 ? '可排程日' : '部分沒空'}
                </span>
              </header>

              {selectedBusyList.length > 0 && (
                <div className="flex flex-wrap gap-gutter-xs">
                  {selectedBusyList.map((mKey) => (
                    <span
                      key={mKey}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant/60 font-label text-[11px] leading-[16px] font-medium text-light-on-surface"
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${CALENDAR_MEMBERS[mKey]?.dotClass}`}
                        aria-hidden="true"
                      />
                      <span>{memberLabel(mKey)} 沒空</span>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  當日組內工作安排
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  {selectedTasks.length === 0 ? (
                    <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                      {selectedBusyList.length === 0
                        ? '尚無排程，可直接於下方輸入工作安排。'
                        : '當日尚無共同工作安排。'}
                    </p>
                  ) : (
                    selectedTasks.map((t, i) => (
                      <div
                        key={i}
                        className="p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 flex items-center gap-gutter-sm"
                      >
                        <Icon
                          name="event_available"
                          className="text-calm-green text-[18px] shrink-0"
                        />
                        <span className="font-body text-[14px] leading-[22px] text-light-on-surface">
                          {t}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form onSubmit={handleScheduleSubmit} className="flex items-center gap-gutter-xs pt-gutter-xs">
                <input
                  type="text"
                  value={scheduleInput}
                  onChange={(e) => setScheduleInput(e.target.value)}
                  aria-label="新增當日工作安排"
                  placeholder="在未標記日安排作業（如：順講稿）"
                  className="flex-1 min-w-0 min-h-11 px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center min-h-11 px-gutter-lg py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-[13px] leading-[18px] font-medium hover:bg-light-primary-container shrink-0 cursor-pointer"
                >
                  排入
                </button>
              </form>

              {showSyncToast && (
                <p
                  className="font-label text-[11px] leading-[16px] font-medium text-calm-green flex items-center gap-gutter-xs"
                  role="status"
                >
                  <Icon name="sync_saved_locally" className="text-[16px]" />
                  <span>已同步至「組內匿名任務板」細項清單</span>
                </p>
              )}

              <footer className="flex items-center justify-end pt-gutter-xs border-t border-light-outline-variant/50">
                <button
                  type="button"
                  onClick={() => toggleBusyDay(monthKey, selectedDay)}
                  className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors cursor-pointer ${
                    isMeBusy
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-warm-cream text-light-on-surface border border-light-outline-variant hover:bg-soft-beige'
                  }`}
                >
                  <Icon name="event_busy" className="text-[18px]" />
                  <span>{isMeBusy ? '取消我的沒空標記' : '標記我這天沒空'}</span>
                </button>
              </footer>
            </article>
          </section>

          {/* Recommended Open Days */}
          <section aria-label="建議可排程的無標記日" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                近期全員有空日
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-calm-green">
                適合安排共同作業
              </span>
            </div>
            <div className="grid grid-cols-1 gap-gutter-sm">
              {openDays.slice(0, 3).map((d) => {
                const tasks = taskMap[d] || [];
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setSelectedDay(d);
                      window.scrollTo({ top: 200, behavior: 'smooth' });
                    }}
                    className="w-full p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex items-center justify-between gap-gutter-md text-left hover:bg-warm-cream transition-colors cursor-pointer"
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                        {currentMonth} 月 {d} 日（週{getWeekday(d)}）· 全員有空
                      </span>
                      <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                        {tasks.length > 0 ? `已排定：${tasks[0]}` : '尚未排定工作，點此安排'}
                      </span>
                    </div>
                    <Icon name="chevron_right" className="text-calm-green text-[22px] shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </MobileFrame>
  );
};
