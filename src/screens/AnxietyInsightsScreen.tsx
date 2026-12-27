import React, { useMemo, useState } from 'react';
import { Icon, MobileFrame, StudentBottomNav } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export const AnxietyInsightsScreen: React.FC = () => {
  const { state, navigate } = useApp();
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly');

  const stats = useMemo(() => {
    const total = state.checkIns.length || 1;
    const avg = (
      state.checkIns.reduce((sum, c) => sum + c.score, 0) / total
    ).toFixed(1);

    const msgCount = state.checkIns.filter(
      (c) => c.scene === 'messaging' || c.feelings.includes('訊息回覆遲疑')
    ).length;
    const taskCount = state.checkIns.filter(
      (c) => c.scene === 'task' || c.feelings.includes('過度承攬工作')
    ).length;
    const grpCount = state.checkIns.filter(
      (c) => c.scene === 'grouping' || c.feelings.includes('怕被比較社交資本')
    ).length;
    const sumCat = msgCount + taskCount + grpCount || 1;

    const msgPct = Math.round((msgCount / sumCat) * 100);
    const taskPct = Math.round((taskCount / sumCat) * 100);
    const grpPct = Math.max(0, 100 - msgPct - taskPct);

    // Chart points (keep graceful curve, adapting last point to latest check-in)
    const latestScore = state.checkIns[state.checkIns.length - 1]?.score ?? 3;
    const lastY = Math.round(108 - ((latestScore - 1) / 9) * 80);

    return {
      avg,
      msgPct,
      taskPct,
      grpPct,
      lastY,
      monthlyCount: 16 + state.checkIns.length,
    };
  }, [state.checkIns]);

  const points = [
    { x: 28, y: 45, label: '週一', highlight: false },
    { x: 95, y: 55, label: '週三', highlight: false },
    { x: 165, y: 48, label: '週五', highlight: true },
    { x: 235, y: 80, label: '週六', highlight: false },
    { x: 298, y: stats.lastY, label: '今天', highlight: false },
  ];

  const linePath = `M ${points[0].x} ${points[0].y} C 58 30, 72 32, ${points[1].x} ${points[1].y} C 118 78, 138 35, ${points[2].x} ${points[2].y} C 192 61, 210 85, ${points[3].x} ${points[3].y} C 260 75, 280 ${Math.min(100, stats.lastY + 4)}, ${points[4].x} ${points[4].y}`;
  const areaPath = `${linePath} L ${points[4].x} 110 L ${points[0].x} 110 Z`;

  return (
    <MobileFrame className="pb-24">
      <div>
        {/* Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warm-cream text-light-primary shrink-0">
                <Icon name="insights" className="text-[18px]" />
              </span>
              <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant">
                狀態分析 · 自我覺察
              </span>
            </div>
            <h1 className="font-headline text-[24px] leading-[32px] font-bold tracking-[-0.2px] text-light-on-surface">
              焦慮週期與情境圖表
            </h1>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant/60 shrink-0">
            <Icon name="lock" className="text-[14px] text-calm-green" />
            <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
              僅自己可見
            </span>
          </span>
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-section pb-4">
          <div className="w-full flex flex-col gap-gutter-lg">
            {/* Period Switcher Tabs */}
            <div
              role="tablist"
              aria-label="統計週期"
              className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container-high border border-light-outline-variant/40"
            >
              <button
                role="tab"
                type="button"
                aria-selected={period === 'weekly'}
                onClick={() => setPeriod('weekly')}
                className={`min-h-11 rounded-full font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change cursor-pointer ${
                  period === 'weekly'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                本週趨勢
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={period === 'monthly'}
                onClick={() => setPeriod('monthly')}
                className={`min-h-11 rounded-full font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change cursor-pointer ${
                  period === 'monthly'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                本月剖析
              </button>
            </div>

            {period === 'weekly' ? (
              <div className="flex flex-col gap-section">
                {/* Trend Chart Card */}
                <article className="p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                        心理耗竭指數波動
                      </h2>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                        11/25 – 12/01 · 平均 {stats.avg} 分
                      </p>
                    </div>
                    <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-primary font-label text-[11px] leading-[16px] font-medium shrink-0 whitespace-nowrap">
                      穩定下降
                    </span>
                  </header>

                  {/* Soft Cream SVG Area Chart */}
                  <div className="w-full pt-gutter-sm">
                    <svg
                      viewBox="0 0 320 140"
                      className="w-full h-auto overflow-visible"
                      role="img"
                      aria-label="本週心理耗竭趨勢折線圖"
                    >
                      <defs>
                        <linearGradient id="creamArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#E8C6AE" stopOpacity="0.55" />
                          <stop offset="100%" stopColor="#FFF8F4" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <line
                        x1="20"
                        y1="20"
                        x2="305"
                        y2="20"
                        stroke="#EDE0D6"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="20"
                        y1="65"
                        x2="305"
                        y2="65"
                        stroke="#EDE0D6"
                        strokeDasharray="3 3"
                      />
                      <line x1="20" y1="110" x2="305" y2="110" stroke="#EDE0D6" />
                      <path d={areaPath} fill="url(#creamArea)" />
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#604532"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      {points.map((pt) => (
                        <g key={pt.label}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={pt.highlight ? 5 : 4}
                            fill={pt.highlight ? '#604532' : '#FFF8F4'}
                            stroke="#604532"
                            strokeWidth={pt.highlight ? 0 : 2}
                          />
                          <text
                            x={pt.x}
                            y="130"
                            textAnchor="middle"
                            fill={pt.highlight ? '#604532' : '#81756D'}
                            fontSize="11"
                            fontWeight={pt.highlight ? '600' : '400'}
                            fontFamily="Noto Sans TC"
                          >
                            {pt.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </article>

                {/* Key Trigger Breakdown */}
                <section
                  aria-label="引發焦慮的關鍵事件剖析"
                  className="flex flex-col gap-gutter-md"
                >
                  <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    引發焦慮的關鍵事件剖析
                  </h2>

                  <article className="p-gutter-lg rounded-xl bg-light-surface-container-low border border-light-outline-variant/50 flex flex-col gap-gutter-lg">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                          訊息回覆遲疑
                        </span>
                        <span className="font-mono text-[12px] leading-[16px] font-medium text-light-primary tabular-nums">
                          {stats.msgPct}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                        <div
                          className="h-full rounded-full bg-light-primary transition-all duration-surface-enter"
                          style={{ width: `${stats.msgPct}%` }}
                        />
                      </div>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-balance">
                        多發生於晚間 21:00–23:00，擔心語氣太強硬
                      </p>
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                          過度承攬工作
                        </span>
                        <span className="font-mono text-[12px] leading-[16px] font-medium text-light-primary tabular-nums">
                          {stats.taskPct}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                        <div
                          className="h-full rounded-full bg-milk-tea transition-all duration-surface-enter"
                          style={{ width: `${stats.taskPct}%` }}
                        />
                      </div>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-balance">
                        任務分配沒人認領時，容易習慣性先接下簡報製作
                      </p>
                    </div>

                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                          選組當下壓力
                        </span>
                        <span className="font-mono text-[12px] leading-[16px] font-medium text-light-primary tabular-nums">
                          {stats.grpPct}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                        <div
                          className="h-full rounded-full bg-nude-pink transition-all duration-surface-enter"
                          style={{ width: `${stats.grpPct}%` }}
                        />
                      </div>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-balance">
                        課堂公開找組員前 30 分鐘耗竭指數明顯上升
                      </p>
                    </div>
                  </article>
                </section>
              </div>
            ) : (
              <div className="flex flex-col gap-section">
                <article className="p-gutter-xl rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col gap-gutter-md">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                        近 30 日焦慮週期總覽
                      </h2>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                        共完成 {stats.monthlyCount} 次微觀抽樣 · 期中週為高峰
                      </p>
                    </div>
                    <span className="px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-primary font-label text-[11px] leading-[16px] font-medium shrink-0 whitespace-nowrap">
                      平均 4.8 分
                    </span>
                  </header>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface text-pretty">
                    自從第 3 週開始使用「SEL 匿名志願媒合」後，你在選組當下的耗竭指數從 7.8 分下降至 4.1 分。
                  </p>
                  <div className="pt-gutter-sm border-t border-light-outline-variant/40 grid grid-cols-2 gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-[11px] leading-[16px] text-light-on-surface-variant">
                        使用匿名媒合前
                      </span>
                      <span className="font-mono text-[20px] font-semibold text-caution-amber tabular-nums">
                        7.8 / 10
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-[11px] leading-[16px] text-light-on-surface-variant">
                        使用匿名媒合後
                      </span>
                      <span className="font-mono text-[20px] font-semibold text-calm-green tabular-nums">
                        4.1 / 10
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            )}
          </div>

          {/* Gentle SEL Action Card */}
          <section aria-label="給自己的溫柔建議">
            <article className="w-full p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-md">
              <header className="flex items-center gap-gutter-sm">
                <Icon name="volunteer_activism" className="text-light-primary text-[22px]" />
                <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  需要一點協助嗎？
                </h3>
              </header>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                如果這週的群組分工讓你感到吃力，可以匿名向授課老師送出分組困難需求單，不需承擔任何標籤。
              </p>
              <footer className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() =>
                    navigate('anonymous-help', { backTo: 'anxiety-insights' })
                  }
                  className="inline-flex items-center justify-center min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  匿名向師長反映
                </button>
              </footer>
            </article>
          </section>
        </main>
      </div>

      <StudentBottomNav active="anxiety-insights" />
    </MobileFrame>
  );
};
