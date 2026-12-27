import React, { useState } from 'react';
import { Icon, MobileFrame, TeacherHeaderAndTabs } from '../components/AppShell';
import { useApp } from '../context/AppContext';

type RosterFilter = 'all' | 'steady' | 'attention';

const RosterProgressBar: React.FC<{ value: number; barTone: 'calm' | 'amber' | 'primary'; label: string }> = ({
  value,
  barTone,
  label,
}) => {
  const colorHex =
    barTone === 'calm' ? '#4D6B53' : barTone === 'amber' ? '#945D20' : '#604532';
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden"
    >
      <svg className="w-full h-full block" viewBox="0 0 100 10" preserveAspectRatio="none">
        <rect x="0" y="0" width={pct} height="10" rx="5" fill={colorHex} />
      </svg>
    </div>
  );
};

export const TeacherGroupsScreen: React.FC = () => {
  const { state, navigate, nudgeGroup } = useApp();
  const [filter, setFilter] = useState<RosterFilter>('all');
  const [query, setQuery] = useState('');

  const regularGroups = state.groups.filter((g) => !g.isBuffer);
  const bufferGroup = state.groups.find((g) => g.isBuffer);
  const matchedCount = regularGroups.reduce((sum, g) => sum + g.members.length, 0);
  const bufferCount = bufferGroup ? bufferGroup.members.length : 0;
  const steadyCount = state.groups.filter((g) => g.status === 'steady').length;
  const attentionCount = state.groups.filter((g) => g.status === 'attention').length;

  const filters: { id: RosterFilter; label: string }[] = [
    { id: 'all', label: `全部組別 (${regularGroups.length})` },
    { id: 'steady', label: `進度穩健 (${steadyCount})` },
    { id: 'attention', label: `需協調 / 緩衝 (${attentionCount})` },
  ];

  const normalizedQuery = query.trim().toLowerCase();
  const visibleGroups = state.groups.filter((g) => {
    const matchFilter = filter === 'all' ? true : g.status === filter;
    if (!matchFilter) return false;
    if (!normalizedQuery) return true;
    const haystack = [g.label, g.topic, ...g.members].join(' ').toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return (
    <MobileFrame className="pb-12">
      <div className="flex flex-col">
        <TeacherHeaderAndTabs title="分組名單總覽" active="teacher-groups" />

        <main className="px-page-margin flex flex-col gap-section">
          {/* Class Grouping Summary Card */}
          <section aria-label="全班分組進度摘要">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-primary">SEL 演算法配對完成</span>
                  <h2 className="font-title text-title-lg text-light-on-surface text-balance">
                    共 {regularGroups.length} 組 · {matchedCount} 人已配對
                  </h2>
                </div>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-sm border border-light-outline-variant/50 shrink-0 whitespace-nowrap">
                  {bufferCount} 人緩衝池
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                完整顯示第 1 組至第 {regularGroups.length} 組與緩衝池名單，並依溝通偏好與心理負荷均勻分配。
              </p>
            </article>
          </section>

          {/* Search & Filter Chips */}
          <section aria-label="搜尋與篩選組別" className="flex flex-col gap-gutter-md">
            <div className="relative flex items-center">
              <Icon
                name="search"
                className="text-light-on-surface-variant text-[20px] absolute left-gutter-md pointer-events-none"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="搜尋組別、主題或學生姓名"
                placeholder="搜尋組別編號、主題或姓名（如：第 9 組、王〇軒）"
                className="w-full min-h-[46px] pl-11 pr-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-body-md focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            <div className="flex flex-wrap gap-gutter-sm">
              {filters.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center justify-center min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Group Roster List */}
          <section aria-label="各組名單與進度列表" className="flex flex-col gap-gutter-md">
            {visibleGroups.length === 0 ? (
              <div className="p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 text-center flex flex-col items-center gap-gutter-sm">
                <Icon name="search_off" className="text-light-on-surface-variant text-[28px]" />
                <p className="font-body text-body-md text-light-on-surface-variant">
                  找不到符合「{query}」的組別或學生。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                  className="inline-flex items-center justify-center min-h-10 px-gutter-lg rounded-full bg-warm-cream text-light-primary border border-light-outline-variant font-label text-label-sm hover:bg-soft-beige cursor-pointer"
                >
                  顯示全部組別
                </button>
              </div>
            ) : (
            visibleGroups.map((group) => {
              const statusColor =
                group.statusTone === 'calm'
                  ? 'text-calm-green'
                  : group.statusTone === 'amber'
                  ? 'text-caution-amber'
                  : 'text-light-on-surface-variant';

              if (group.isBuffer) {
                return (
                  <article
                    key={group.id}
                    className="p-gutter-lg rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md"
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm text-light-primary">
                          {group.statusText}
                        </span>
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {group.topic || group.label}
                        </h3>
                      </div>
                      <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-primary font-label text-label-sm shrink-0 whitespace-nowrap">
                        {group.badgeText || '48h 緩衝中'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-gutter-xs">
                      {group.members.map((member) => (
                        <span
                          key={member}
                          className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60 font-label text-label-sm"
                        >
                          {member}
                        </span>
                      ))}
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {group.footerNote}
                    </p>
                  </article>
                );
              }

              return (
                <article
                  key={group.id}
                  className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex flex-col gap-gutter-md"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className={`font-label text-label-sm ${statusColor}`}>
                        {group.statusText}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {group.label} · {group.topic}
                      </h3>
                    </div>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                      {group.progress}%
                    </span>
                  </div>

                  <RosterProgressBar
                    value={group.progress}
                    barTone={group.barTone}
                    label={`${group.label} 進度`}
                  />

                  <div className="flex flex-wrap gap-gutter-xs">
                    {group.members.map((member) => (
                      <span
                        key={member}
                        className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface font-label text-label-sm"
                      >
                        {member}
                      </span>
                    ))}
                  </div>

                  {group.status === 'attention' ? (
                    <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {group.footerNote}
                      </span>
                      <div className="flex items-center gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('anonymous-chat', {
                              channel: 'teacher',
                              backTo: 'teacher-groups',
                            })
                          }
                          className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container cursor-pointer"
                        >
                          <Icon name="forum" className="text-[16px]" />
                          <span>匿名協調</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => nudgeGroup(group.id)}
                          disabled={Boolean(group.nudged)}
                          className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ${
                            group.nudged
                              ? 'bg-calm-green text-on-calm-green cursor-default'
                              : 'bg-warm-cream text-light-on-surface border border-light-outline-variant hover:bg-soft-beige cursor-pointer'
                          }`}
                        >
                          <Icon
                            name={group.nudged ? 'check_circle' : 'notifications'}
                            className="text-[16px]"
                          />
                          <span>{group.nudged ? '已發送提醒' : '匿名提醒'}</span>
                        </button>
                      </div>
                    </footer>
                  ) : (
                    <p className="font-label text-label-sm text-light-on-surface-variant">
                      {group.footerNote}
                    </p>
                  )}
                </article>
              );
            })
            )}
          </section>
        </main>
      </div>
    </MobileFrame>
  );
};
