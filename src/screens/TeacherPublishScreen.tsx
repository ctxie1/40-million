import React, { useState } from 'react';
import { Icon, MobileFrame, TeacherHeaderAndTabs } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { MilestoneType } from '../types';

const GROUP_SIZES = ['3 人一組', '4 人一組', '5 人一組'];
const WORKLOAD_CAPS = [35, 40, 50];

export const TeacherPublishScreen: React.FC = () => {
  const {
    state,
    addMilestone,
    removeMilestone,
    publishSchedule,
    publishRules,
    toggleThemeEnabled,
    showReceived,
  } = useApp();

  // Section A: Milestone Quick-Add
  const [msDate, setMsDate] = useState('2026-12-22');
  const [msType, setMsType] = useState<MilestoneType>('期末');
  const [msTitle, setMsTitle] = useState('');
  const [schedulePublishedFlash, setSchedulePublishedFlash] = useState(
    state.courseSettings.hasPublishedSchedule
  );

  // Section B: Grouping Rules Draft
  const [unitTitle, setUnitTitle] = useState(state.courseSettings.unitTitle);
  const [groupSizeLabel, setGroupSizeLabel] = useState(state.courseSettings.groupSizeLabel);
  const [workloadCap, setWorkloadCap] = useState(state.courseSettings.workloadCap);
  const [rulesText, setRulesText] = useState(state.courseSettings.rulesText);
  const [rulesPublishedFlash, setRulesPublishedFlash] = useState(
    state.courseSettings.hasPublishedRules
  );

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = msTitle.trim();
    if (!clean) return;
    addMilestone({
      date: msDate,
      type: msType,
      title: clean,
    });
    setMsTitle('');
  };

  const handlePublishSchedule = () => {
    publishSchedule();
    setSchedulePublishedFlash(true);
    showReceived({
      sourceLabel: '課堂發布 · 重要時程',
      message: '已即時發布作業與期中／期末時程，並同步標示於學生端共時日曆的日期下方。',
      summaryLines: state.milestones
        .slice(0, 4)
        .map((m) => `${m.type} · ${m.shortDate} ${m.title}`),
      primaryAction: {
        label: '返回課堂發布設定',
        target: 'teacher-publish',
        icon: 'edit_calendar',
      },
      secondaryAction: {
        label: '返回班級經營報告',
        target: 'teacher-dashboard',
        icon: 'analytics',
      },
    });
  };

  const handlePublishRules = () => {
    const finalUnit = unitTitle.trim() || state.courseSettings.unitTitle;
    const finalRules = rulesText.trim() || state.courseSettings.rulesText;
    publishRules({
      unitTitle: finalUnit,
      groupSizeLabel,
      workloadCap,
      rulesText: finalRules,
    });
    setRulesPublishedFlash(true);
    showReceived({
      sourceLabel: '課堂發布 · 分組規範',
      message: '分組規範與條件已同步更新至學生端首頁與匿名志願媒合頁。',
      summaryLines: [
        `單元：${finalUnit}`,
        `${groupSizeLabel} · 單人承攬上限 ${workloadCap}%`,
        `開放主題：${state.courseSettings.themes.filter((t) => t.enabled).length} 項`,
      ],
      primaryAction: {
        label: '返回課堂發布設定',
        target: 'teacher-publish',
        icon: 'tune',
      },
      secondaryAction: {
        label: '查看分組名單總覽',
        target: 'teacher-groups',
        icon: 'diversity_3',
      },
    });
  };

  const getTypeBadgeClass = (type: MilestoneType) => {
    if (type === '期中') return 'bg-soft-beige text-light-primary';
    if (type === '期末') return 'bg-nude-pink/60 text-light-primary';
    return 'bg-warm-cream text-light-primary';
  };

  return (
    <MobileFrame className="pb-12">
      <div className="flex flex-col">
        <TeacherHeaderAndTabs title="課堂發布與時程" active="teacher-publish" />

        <main className="px-page-margin flex flex-col gap-section">
          {/* SECTION A: Ongoing Assignment & Midterm/Final Schedule */}
          <section
            aria-label="作業與期中期末時間設定"
            className="w-full p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md"
          >
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-primary">
                  隨時可獨立發布 · 同步日曆
                </span>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  作業與期中／期末時間
                </h2>
              </div>
              <Icon name="calendar_month" className="text-light-primary text-[22px] shrink-0" />
            </header>

            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              可隨時新增或調整重要時程，發布後會直接標示於學生端共時日曆的日期下方，不影響已成立的分組規範。
            </p>

            {schedulePublishedFlash && (
              <div
                className="p-gutter-md rounded-lg bg-warm-cream border border-calm-green/40 flex items-center gap-gutter-sm"
                role="status"
              >
                <Icon name="check_circle" className="text-calm-green text-[20px] shrink-0" />
                <span className="font-label text-label-sm text-light-on-surface">
                  已即時發布時程並標示於學生共時日曆！
                </span>
              </div>
            )}

            {/* Milestone List */}
            <div className="flex flex-col gap-gutter-xs">
              {state.milestones.map((m) => (
                <div
                  key={m.id}
                  className="p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 flex items-center justify-between gap-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`px-gutter-sm py-0.5 rounded font-label text-label-sm shrink-0 ${getTypeBadgeClass(
                        m.type
                      )}`}
                    >
                      {m.type}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface truncate">
                      {m.shortDate} · {m.title}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`移除 ${m.shortDate} ${m.title}`}
                    onClick={() => removeMilestone(m.id)}
                    className="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant hover:bg-warm-cream shrink-0 cursor-pointer"
                  >
                    <Icon name="close" className="text-[18px]" />
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Add Milestone */}
            <form onSubmit={handleAddMilestone} className="flex flex-col gap-gutter-xs pt-gutter-xs">
              <div className="grid grid-cols-2 gap-gutter-xs">
                <input
                  type="date"
                  value={msDate}
                  onChange={(e) => setMsDate(e.target.value)}
                  aria-label="選擇時程日期"
                  className="min-h-11 px-gutter-md py-gutter-xs rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                <select
                  value={msType}
                  onChange={(e) => setMsType(e.target.value as MilestoneType)}
                  aria-label="選擇時程類型"
                  className="min-h-11 px-gutter-md py-gutter-xs rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <option value="作業">作業</option>
                  <option value="期中">期中</option>
                  <option value="期末">期末</option>
                </select>
              </div>
              <div className="flex items-center gap-gutter-xs">
                <input
                  type="text"
                  value={msTitle}
                  onChange={(e) => setMsTitle(e.target.value)}
                  aria-label="輸入時程名稱"
                  placeholder="輸入項目（如：組間互評）"
                  className="flex-1 min-w-0 min-h-11 px-gutter-md py-gutter-xs rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center min-h-11 px-gutter-lg py-gutter-xs rounded-lg bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-label-md hover:bg-soft-beige shrink-0 cursor-pointer"
                >
                  加入
                </button>
              </div>
            </form>

            <button
              type="button"
              onClick={handlePublishSchedule}
              className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
            >
              <Icon name="event_available" className="text-[18px]" />
              <span>
                {schedulePublishedFlash ? '已發布時程（再次更新）' : '立即發布時程至學生日曆'}
              </span>
            </button>
          </section>

          {/* SECTION B: Grouping Rules & Parameters */}
          <section
            aria-label="分組規範與條件設定"
            className="w-full p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex flex-col gap-gutter-lg"
          >
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  分組基礎規範 · 與時程分開發布
                </span>
                <h2 className="font-title text-title-lg text-light-on-surface">
                  分組規範與條件設定
                </h2>
              </div>
              <Icon name="diversity_3" className="text-light-primary text-[22px] shrink-0" />
            </header>

            {rulesPublishedFlash && (
              <div
                className="p-gutter-md rounded-lg bg-warm-cream border border-calm-green/40 flex items-center gap-gutter-sm"
                role="status"
              >
                <Icon name="check_circle" className="text-calm-green text-[20px] shrink-0" />
                <span className="font-label text-label-sm text-light-on-surface">
                  分組規範已同步更新於學生首頁與匿名媒合頁！
                </span>
              </div>
            )}

            {/* 1. Class Content */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="class-topic-input"
                className="font-title text-title-md text-light-on-surface"
              >
                1. 課堂內容與單元
              </label>
              <input
                id="class-topic-input"
                type="text"
                value={unitTitle}
                onChange={(e) => setUnitTitle(e.target.value)}
                className="w-full min-h-[48px] px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            {/* 2. Group Size */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">2. 每組人數設定</span>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {GROUP_SIZES.map((size) => {
                  const active = groupSizeLabel === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setGroupSizeLabel(size)}
                      aria-pressed={active}
                      className={`min-h-11 rounded-lg border font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Report Themes */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-title text-title-md text-light-on-surface">3. 開放報告主題</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  點選啟用 / 停用
                </span>
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                {state.courseSettings.themes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => toggleThemeEnabled(theme.id)}
                    aria-pressed={theme.enabled}
                    className={`inline-flex items-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                      theme.enabled
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    {theme.enabled && <Icon name="check" className="text-[16px]" />}
                    <span>{theme.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Workload Cap */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-title text-title-md text-light-on-surface">4. 單人承攬上限</span>
              <div className="grid grid-cols-3 gap-gutter-sm">
                {WORKLOAD_CAPS.map((cap) => {
                  const active = workloadCap === cap;
                  return (
                    <button
                      key={cap}
                      type="button"
                      onClick={() => setWorkloadCap(cap)}
                      aria-pressed={active}
                      className={`min-h-11 rounded-lg border font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                      }`}
                    >
                      上限 {cap}%
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Grouping Rules */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="group-rules-input"
                className="font-title text-title-md text-light-on-surface"
              >
                5. 分組與合作規範
              </label>
              <textarea
                id="group-rules-input"
                rows={3}
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                className="w-full p-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant text-light-on-surface font-body text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            {/* Live Student Preview Card */}
            <article className="w-full p-gutter-lg rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-primary">
                學生端分組規範預覽
              </span>
              <p className="font-title text-title-md text-light-on-surface text-balance">
                {groupSizeLabel} · 承攬上限 {workloadCap}% · 48h 緩衝開放
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {rulesText}
              </p>
            </article>

            <button
              type="button"
              onClick={handlePublishRules}
              className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-label-lg transition-colors duration-state-change hover:bg-soft-beige active:scale-[0.98] cursor-pointer"
            >
              <Icon name="send" className="text-[18px]" />
              <span>
                {rulesPublishedFlash ? '已發布規範（再次更新）' : '發布分組規範至學生端'}
              </span>
            </button>
          </section>
        </main>
      </div>
    </MobileFrame>
  );
};
