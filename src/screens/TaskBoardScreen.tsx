import React from 'react';
import { Icon, MobileFrame, StudentBottomNav } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const TaskBoardScreen: React.FC = () => {
  const { state, navigate, toggleTaskClaim } = useApp();

  const extraTasksCount = state.tasks.filter((t) => t.syncedFromCalendar).length;
  const claimedOpenTasksCount = state.tasks.filter((t) => t.status === 'claimed').length;
  const totalTasks = state.baseTotalTasks + extraTasksCount;
  const claimedCount = state.baseClaimedCount + claimedOpenTasksCount;
  const pct = Math.min(100, Math.round((claimedCount / totalTasks) * 100));
  const cap = state.courseSettings.workloadCap;
  const isOver = pct > cap;

  return (
    <MobileFrame className="pb-24">
      <div>
        {/* Top App Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warm-cream text-light-primary shrink-0">
                <Icon name="checklist" className="text-[18px]" />
              </span>
              <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant">
                組內協作 · 去個人化分工
              </span>
            </div>
            <h1 className="font-headline text-[24px] leading-[32px] font-bold tracking-[-0.2px] text-light-on-surface">
              組內匿名任務板
            </h1>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant/60 shrink-0">
            <Icon name="visibility_off" className="text-[14px] text-calm-green" />
            <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
              匿名承攬
            </span>
          </span>
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-section pb-4">
          {/* Depersonalized System Progress Alert */}
          <section aria-label="系統統一進度提示">
            <article className="p-gutter-lg rounded-xl bg-nude-pink/40 border border-caution-amber/30 flex items-center gap-gutter-md">
              <Icon
                name="notifications_active"
                className="text-light-primary text-[24px] shrink-0"
              />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-primary">
                  系統統一進度核對
                </span>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface text-pretty">
                  「問卷數據整理」尚缺 1 份進度，系統已由後台溫和提醒承攬角色，組員間無需私訊催促。
                </p>
              </div>
            </article>
          </section>

          {/* Objective Workload Balance Guard */}
          <section aria-label="客觀任務負荷量">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                    防止過度承攬 · {state.courseSettings.courseName}
                  </span>
                  <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                    你的目前承攬比例
                  </h2>
                </div>
                <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums">
                  {pct}%
                </span>
              </header>

              <div className="w-full h-3 rounded-full bg-light-surface-container-highest overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-surface-enter ${
                    isOver ? 'bg-caution-amber' : 'bg-calm-green'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant tabular-nums">
                  已認領 {claimedCount} / {totalTasks} 項細部任務
                </span>
                <span
                  className={`font-label text-[11px] leading-[16px] font-medium ${
                    isOver ? 'text-caution-amber' : 'text-calm-green'
                  }`}
                >
                  {isOver
                    ? `留意負荷！已超過建議上限 ${cap}%`
                    : `負荷適中（上限 ${cap}%）`}
                </span>
              </div>
            </article>
          </section>

          {/* Quantified Task Breakdown Cards */}
          <section
            aria-label="報告細項拆解與匿名認領"
            className="flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                細項拆解清單（共 {state.tasks.length} 項）
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                點選切換認領
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-md">
              {state.tasks.map((task) => {
                const isDone = task.status === 'done';
                const isClaimed = task.status === 'claimed';
                const isOpen = task.status === 'open';
                const ownerClass =
                  task.ownerTone === 'calm'
                    ? 'text-calm-green'
                    : task.ownerTone === 'amber'
                    ? 'text-caution-amber'
                    : 'text-light-on-surface-variant';

                return (
                  <article
                    key={task.id}
                    className={`p-gutter-lg rounded-xl border flex flex-col gap-gutter-md ${
                      isDone
                        ? 'bg-light-surface-container-low border-light-outline-variant/60'
                        : task.syncedFromCalendar
                        ? 'bg-light-surface-container-lowest border-calm-green/50'
                        : 'bg-light-surface-container-lowest border-light-outline-variant/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-gutter-xs">
                        <span
                          className={`font-label text-[11px] leading-[16px] font-medium ${ownerClass}`}
                        >
                          {task.ownerLabel}
                        </span>
                        <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                          {task.title}
                        </h3>
                      </div>
                      <span
                        className={`px-gutter-md py-gutter-xs rounded-full font-label text-[11px] leading-[16px] font-medium shrink-0 whitespace-nowrap ${
                          isDone
                            ? 'bg-calm-green text-on-calm-green'
                            : 'bg-warm-cream text-light-primary'
                        }`}
                      >
                        {task.badge}
                      </span>
                    </div>
                    <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                      {task.description}
                    </p>
                    {(isOpen || isClaimed) && (
                      <footer className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => toggleTaskClaim(task.id)}
                          className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change cursor-pointer ${
                            isClaimed
                              ? 'bg-warm-cream text-light-on-surface border border-light-outline-variant hover:bg-soft-beige'
                              : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                          }`}
                        >
                          <Icon
                            name={isClaimed ? 'check_circle' : 'add_task'}
                            className="text-[18px]"
                          />
                          <span>
                            {isClaimed ? '已匿名認領（點此取消）' : '匿名認領此項'}
                          </span>
                        </button>
                      </footer>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          {/* De-labeled Help Bridge Card */}
          <section aria-label="分工困難求助">
            <article className="w-full p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md">
              <header className="flex items-center gap-gutter-sm">
                <Icon name="support_agent" className="text-light-primary text-[22px]" />
                <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  覺得分工失衡或卡住了嗎？
                </h3>
              </header>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                可隨時匿名向授課老師發送分組困難需求單，由師長協助提供過渡機制，保護彼此顏面。
              </p>
              <footer className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() =>
                    navigate('anonymous-help', { backTo: 'task-board' })
                  }
                  className="inline-flex items-center justify-center min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-[15px] leading-[20px] font-semibold hover:bg-soft-beige transition-colors cursor-pointer"
                >
                  送出匿名求助單
                </button>
              </footer>
            </article>
          </section>

          {/* Midterm Survey, Anonymous Chat & Group Calendar Entry Cards */}
          <section
            aria-label="期中調查、匿名交流與共時日曆"
            className="flex flex-col gap-gutter-md"
          >
            <div className="grid grid-cols-2 gap-gutter-md">
              <button
                type="button"
                onClick={() =>
                  navigate('midterm-survey', { backTo: 'task-board' })
                }
                className="p-gutter-lg rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col justify-between gap-gutter-sm text-left hover:bg-warm-cream transition-colors cursor-pointer"
              >
                <Icon name="fact_check" className="text-light-primary text-[22px]" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    期中滿意度
                  </span>
                  <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                    多數決通知師長
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate('anonymous-chat', {
                    channel: 'teacher',
                    backTo: 'task-board',
                  })
                }
                className="p-gutter-lg rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col justify-between gap-gutter-sm text-left hover:bg-warm-cream transition-colors cursor-pointer"
              >
                <Icon name="forum" className="text-calm-green text-[22px]" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    匿名交流處
                  </span>
                  <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                    師長協調／組內聊
                  </span>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('group-calendar', { backTo: 'task-board' })}
              className="w-full p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex items-center justify-between gap-gutter-md text-left hover:bg-warm-cream transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-gutter-md">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-warm-cream text-light-primary shrink-0">
                  <Icon name="calendar_month" className="text-[20px]" />
                </span>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    組內共時協作日曆
                  </span>
                  <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                    標記沒空日子 · 排定全員有空時段
                  </span>
                </div>
              </div>
              <Icon
                name="chevron_right"
                className="text-light-primary text-[22px] shrink-0"
              />
            </button>
          </section>

          {/* Post-Grouping Review Entry Card */}
          <section aria-label="分組結束安心評分">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <Icon name="rate_review" className="text-calm-green text-[22px]" />
                  <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    分組任務已告一段落？
                  </h3>
                </div>
                <span className="font-label text-[11px] leading-[16px] font-medium text-calm-green whitespace-nowrap">
                  完全匿名
                </span>
              </header>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                報告結束後可填寫匿名安心回饋，幫助系統優化下次 SEL 媒合與分工體驗，評分絕不公開給組員。
              </p>
              <footer className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => navigate('group-review', { backTo: 'task-board' })}
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
                >
                  <Icon name="star" className="text-[18px]" />
                  <span>分組結束安心評分</span>
                </button>
              </footer>
            </article>
          </section>
        </main>
      </div>

      <StudentBottomNav active="task-board" />
    </MobileFrame>
  );
};
