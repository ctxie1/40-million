import React, { useState } from 'react';
import { Icon, MobileFrame, TeacherHeaderAndTabs } from '../components/AppShell';
import { useApp } from '../context/AppContext';

type FeedbackView = 'all' | 'midterm' | 'help';

const ProgressBar: React.FC<{ value: number; max?: number; colorHex: string; label: string }> = ({
  value,
  max = 5,
  colorHex,
  label,
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden"
    >
      <svg className="w-full h-full block" viewBox="0 0 100 10" preserveAspectRatio="none">
        <rect x="0" y="0" width={pct} height="10" rx="5" fill={colorHex} />
      </svg>
    </div>
  );
};

export const TeacherDashboardScreen: React.FC = () => {
  const { state, navigate, applyHelpRequest } = useApp();
  const [viewMode, setViewMode] = useState<FeedbackView>('all');

  const pendingHelpCount = state.helpRequests.filter((r) => !r.applied).length;
  const activeMidtermAlertCount = state.majorityAlerts.filter(
    (a) => a.statusTone !== 'calm'
  ).length;

  const showMidterm = viewMode === 'all' || viewMode === 'midterm';
  const showHelp = viewMode === 'all' || viewMode === 'help';

  return (
    <MobileFrame className="pb-12">
      <div className="flex flex-col">
        <TeacherHeaderAndTabs title="班級經營報告" active="teacher-dashboard" />

        <main className="px-page-margin flex flex-col gap-section">
          {/* Class Anxiety Pulse Banner */}
          <section aria-label="班級平均焦慮概覽" className="flex flex-col gap-gutter-md">
            <article className="w-full p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 flex items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  班級平均焦慮指數
                </span>
                <span className="inline-flex items-center gap-gutter-xs text-calm-green font-label text-label-sm">
                  <Icon name="trending_down" className="text-[14px]" />
                  <span>較上週下降 12% · 整體已去識別化</span>
                </span>
              </div>
              <div className="flex items-baseline gap-gutter-xs shrink-0">
                <span className="font-mono text-mono-lg text-light-primary tabular-nums">4.6</span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  / 10
                </span>
              </div>
            </article>

            {/* Clear 2-Channel Split KPI Cards */}
            <div className="grid grid-cols-2 items-stretch gap-gutter-md">
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'midterm' ? 'all' : 'midterm')}
                aria-pressed={viewMode === 'midterm'}
                className={`h-full p-gutter-lg rounded-xl border text-left flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change cursor-pointer ${
                  viewMode === 'midterm'
                    ? 'bg-nude-pink/40 border-caution-amber'
                    : 'bg-light-surface-container-lowest border-caution-amber/40 hover:bg-nude-pink/20'
                }`}
              >
                <div className="flex items-center gap-gutter-xs text-caution-amber">
                  <Icon name="how_to_vote" className="text-[18px] shrink-0" />
                  <span className="font-label text-label-sm font-semibold whitespace-nowrap">
                    期中調查
                  </span>
                </div>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-mono text-mono-lg text-caution-amber tabular-nums">
                    {activeMidtermAlertCount}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    組達多數決
                  </span>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  定期全班調查
                </span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'help' ? 'all' : 'help')}
                aria-pressed={viewMode === 'help'}
                className={`h-full p-gutter-lg rounded-xl border text-left flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change cursor-pointer ${
                  viewMode === 'help'
                    ? 'bg-warm-cream border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-primary/35 hover:bg-warm-cream/60'
                }`}
              >
                <div className="flex items-center gap-gutter-xs text-light-primary">
                  <Icon name="shield_lock" className="text-[18px] shrink-0" />
                  <span className="font-label text-label-sm font-semibold whitespace-nowrap">
                    匿名求助
                  </span>
                </div>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-mono text-mono-lg text-light-primary tabular-nums">
                    {pendingHelpCount}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    件待回應
                  </span>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  個人隨時提出
                </span>
              </button>
            </div>
          </section>

          {/* SEL Friendly Recommendations */}
          <section aria-label="SEL 友善經營建議">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <Icon name="tips_and_updates" className="text-light-primary text-[22px]" />
                  <h2 className="font-title text-title-lg text-light-on-surface">本週 SEL 友善建議</h2>
                </div>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-label text-label-sm shrink-0">
                  2 項提醒
                </span>
              </header>

              <div className="flex flex-col gap-gutter-md">
                <div className="p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
                  <span className="font-title text-title-md text-light-on-surface">
                    1. 建議延長匿名配對時間 24 小時
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    目前有 6 位學生在志願填寫中反覆猶豫，延長截止可有效降低選組前焦慮。
                  </p>
                </div>

                <div className="p-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/50 flex flex-col gap-gutter-xs">
                  <span className="font-title text-title-md text-light-on-surface">
                    2. 建議開啟「期中過渡機制」
                  </span>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    本週有 28% 學生回報「過度承攬」，建議統一發送匿名分工檢視提醒。
                  </p>
                </div>
              </div>
            </article>
          </section>

          {/* Channel Filter Bar separating Midterm Survey vs Anonymous Help */}
          <section aria-label="切換檢視期中調查與匿名求助" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">學生回饋與協調清單</h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                已依來源分流
              </span>
            </div>
            <div
              role="group"
              aria-label="回饋來源篩選"
              className="grid grid-cols-3 p-gutter-xs rounded-full bg-light-surface-container-high border border-light-outline-variant/40"
            >
              {[
                { id: 'all' as FeedbackView, label: '全部顯示' },
                { id: 'midterm' as FeedbackView, label: `期中調查 (${state.majorityAlerts.length})` },
                { id: 'help' as FeedbackView, label: `匿名求助 (${state.helpRequests.length})` },
              ].map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setViewMode(tab.id)}
                    className={`min-h-10 rounded-full font-label text-[12px] leading-[16px] font-medium transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* SECTION 1: Midterm Survey Majority-Vote Alerts */}
          {showMidterm && (
            <section
              aria-label="期中調查多數決預警紀錄"
              className="p-gutter-lg rounded-2xl bg-nude-pink/20 border border-caution-amber/35 flex flex-col gap-gutter-md"
            >
              <header className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-caution-amber/25">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-caution-amber/15 text-caution-amber shrink-0">
                      <Icon name="how_to_vote" className="text-[18px]" />
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      一、期中調查（多數決預警）
                    </h3>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded bg-caution-amber/15 text-caution-amber font-label text-label-sm shrink-0 whitespace-nowrap">
                    自動觸發
                  </span>
                </div>
                <p className="font-label text-label-sm text-light-on-surface-variant text-pretty">
                  來源：第 8 週全班定期調查。同組 ≥ 50% 組員勾選同一問題才會自動產生此預警紀錄。
                </p>
              </header>

              {state.majorityAlerts.map((alert) => {
                const isResolved = alert.statusTone === 'calm';
                const cardClass =
                  alert.statusTone === 'primary'
                    ? 'bg-light-surface-container-lowest border-caution-amber/40 border-l-4 border-l-caution-amber'
                    : isResolved
                    ? 'bg-light-surface-container-low/90 border-light-outline-variant/60 border-l-4 border-l-calm-green'
                    : 'bg-light-surface-container-lowest border-caution-amber/30 border-l-4 border-l-caution-amber/70';

                const metaColor = isResolved ? 'text-calm-green' : 'text-caution-amber';

                const badgeClass =
                  alert.statusTone === 'primary'
                    ? 'bg-nude-pink/50 text-caution-amber'
                    : isResolved
                    ? 'bg-light-surface-container-lowest text-calm-green border border-calm-green/30'
                    : 'bg-warm-cream text-light-on-surface';

                return (
                  <article
                    key={alert.id}
                    className={`p-gutter-lg rounded-xl border flex flex-col gap-gutter-md ${cardClass}`}
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs">
                        <span className={`font-label text-label-sm ${metaColor}`}>
                          {alert.groupLabel} · {alert.votesLabel}
                        </span>
                        <h4 className="font-title text-title-md text-light-on-surface">
                          {alert.title}
                        </h4>
                      </div>
                      <span
                        className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shrink-0 whitespace-nowrap ${badgeClass}`}
                      >
                        {alert.statusLabel}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      {alert.description}
                    </p>
                    {alert.ctaLabel && (
                      <footer className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('anonymous-chat', {
                              channel: 'teacher',
                              backTo: 'teacher-dashboard',
                            })
                          }
                          className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                            alert.ctaVariant === 'primary'
                              ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                              : 'bg-warm-cream text-light-on-surface border border-light-outline-variant hover:bg-soft-beige'
                          }`}
                        >
                          <Icon name={alert.ctaIcon || 'forum'} className="text-[18px]" />
                          <span>{alert.ctaLabel}</span>
                        </button>
                      </footer>
                    )}
                  </article>
                );
              })}
            </section>
          )}

          {/* SECTION 2: Individual Anonymous Help Requests */}
          {showHelp && (
            <section
              aria-label="匿名求助需求單"
              className="p-gutter-lg rounded-2xl bg-warm-cream/45 border border-light-primary/30 flex flex-col gap-gutter-md"
            >
              <header className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-light-primary/20">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-xs">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary/12 text-light-primary shrink-0">
                      <Icon name="shield_lock" className="text-[18px]" />
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      二、匿名求助需求（個人提出）
                    </h3>
                  </div>
                  <span className="px-gutter-sm py-0.5 rounded bg-light-primary/12 text-light-primary font-label text-label-sm shrink-0 whitespace-nowrap">
                    隨時送出
                  </span>
                </div>
                <p className="font-label text-label-sm text-light-on-surface-variant text-pretty">
                  來源：單一學生主動填寫「去標籤化求助單」。不需等待多數決，且對其他組員完全隱匿。
                </p>
              </header>

              {state.helpRequests.map((req) => (
                <article
                  key={req.id}
                  className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 border-l-4 border-l-light-primary flex flex-col gap-gutter-md"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm text-light-primary">
                        個人匿名 · {req.groupLabel} · {req.issueSummary}
                      </span>
                      <h4 className="font-title text-title-md text-light-on-surface">
                        {req.title}
                      </h4>
                    </div>
                    <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-on-surface font-label text-label-sm shrink-0 whitespace-nowrap">
                      {req.timeAgo}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {req.detail}
                  </p>
                  <footer className="flex flex-wrap items-center justify-end gap-gutter-sm">
                    {req.showChatButton && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate('anonymous-chat', {
                            channel: 'teacher',
                            backTo: 'teacher-dashboard',
                          })
                        }
                        className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-label-md transition-colors duration-state-change hover:bg-soft-beige cursor-pointer"
                      >
                        <Icon name="forum" className="text-[18px]" />
                        <span>匿名協調交流</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => applyHelpRequest(req.id)}
                      disabled={req.applied}
                      className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change ${
                        req.applied
                          ? 'bg-calm-green text-on-calm-green cursor-default'
                          : req.actionVariant === 'primary'
                          ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container cursor-pointer'
                          : 'bg-warm-cream text-light-on-surface border border-light-outline-variant hover:bg-soft-beige cursor-pointer'
                      }`}
                    >
                      <Icon
                        name={req.applied ? 'check_circle' : req.actionIcon}
                        className="text-[18px]"
                      />
                      <span>{req.applied ? '已套用友善機制' : req.actionLabel}</span>
                    </button>
                  </footer>
                </article>
              ))}
            </section>
          )}

          {/* Post-Grouping Anonymous Satisfaction Summary */}
          <section aria-label="課堂結案匿名滿意度彙整" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                課堂結案匿名滿意度彙整
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {state.reviewCount} 份已回收
              </span>
            </div>

            <article className="w-full p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex flex-col gap-gutter-lg">
              <header className="flex items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant/50">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-light-primary">
                    整體合作安心度平均
                  </span>
                  <div className="flex items-center gap-gutter-xs">
                    <Icon name="star" filled className="text-light-primary text-[20px]" />
                    <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                      {state.reviewOverallAvg.toFixed(1)}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      / 5.0
                    </span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-calm-green border border-light-outline-variant/50 shrink-0">
                  <Icon name="trending_up" className="text-[14px]" />
                  <span className="font-label text-label-sm whitespace-nowrap">較期中 +0.6</span>
                </span>
              </header>

              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface">分工公平度</span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {state.reviewFairnessAvg.toFixed(1)} / 5
                    </span>
                  </div>
                  <ProgressBar
                    value={state.reviewFairnessAvg}
                    colorHex="#4D6B53"
                    label="分工公平度"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface">溝通無壓力感</span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {state.reviewCommsAvg.toFixed(1)} / 5
                    </span>
                  </div>
                  <ProgressBar
                    value={state.reviewCommsAvg}
                    colorHex="#4D6B53"
                    label="溝通無壓力感"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-md text-light-on-surface">焦慮緩解程度</span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      {state.reviewReliefAvg.toFixed(1)} / 5
                    </span>
                  </div>
                  <ProgressBar
                    value={state.reviewReliefAvg}
                    colorHex="#604532"
                    label="焦慮緩解程度"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant/50">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  學生最感謝的協作亮點
                </span>
                <div className="flex flex-wrap gap-gutter-xs">
                  <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant/60 font-label text-label-sm">
                    訊息回覆友善 · 78%
                  </span>
                  <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant/60 font-label text-label-sm">
                    進度準時不拖延 · 71%
                  </span>
                  <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant/60 font-label text-label-sm">
                    沒有過度承攬壓力 · 64%
                  </span>
                </div>
              </div>

              <p className="font-label text-label-sm text-light-on-surface-variant text-pretty">
                已自動隱藏單組別與個人識別資訊，僅呈現全班聚合趨勢供教學參考。
              </p>
            </article>
          </section>
        </main>
      </div>
    </MobileFrame>
  );
};
