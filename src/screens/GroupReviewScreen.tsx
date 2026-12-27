import React, { useState } from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { REVIEW_HIGHLIGHT_OPTIONS } from '../data/seedData';

const STAR_DESCS: Record<number, string> = {
  1: '壓力很大，這次分組節奏不太適應',
  2: '有些緊繃，希望下次分工能更明確',
  3: '尚可接受，順利完成期末報告',
  4: '安心順暢，壓力維持在舒適範圍',
  5: '非常安心，是輕鬆又互助的合作體驗',
};

export const GroupReviewScreen: React.FC = () => {
  const { state, backTarget, navigate, submitGroupReview, showReceived } = useApp();
  const [overall, setOverall] = useState(state.lastReview?.overall ?? 4);
  const [fairness, setFairness] = useState(state.lastReview?.fairness ?? 4);
  const [comms, setComms] = useState(state.lastReview?.comms ?? 5);
  const [relief, setRelief] = useState(state.lastReview?.relief ?? 4);
  const [highlights, setHighlights] = useState<string[]>(
    state.lastReview?.highlights ?? ['進度準時不拖延', '訊息回覆友善']
  );
  const [note, setNote] = useState(state.lastReview?.note ?? '');
  const [submitted, setSubmitted] = useState(Boolean(state.lastReview));

  const toggleHighlight = (label: string) => {
    setHighlights((prev) =>
      prev.includes(label) ? prev.filter((h) => h !== label) : [...prev, label]
    );
  };

  const handleSubmit = () => {
    submitGroupReview({ overall, fairness, comms, relief, highlights, note });
    setSubmitted(true);
    showReceived({
      sourceLabel: '分組結束安心回饋',
      message: '感謝你的誠實分享！系統已匿名彙整至班級趨勢，所有評分絕不會公開給任何組員。',
      summaryLines: [
        `整體合作安心度：${overall} / 5`,
        `分工公平度 ${fairness} 分 · 溝通無壓力感 ${comms} 分 · 焦慮緩解 ${relief} 分`,
        ...(highlights.length > 0 ? [`協作亮點：${highlights.join('、')}`] : []),
      ],
      primaryAction: {
        label: '返回安心首頁',
        target: 'student-home',
        icon: 'home',
      },
      secondaryAction: {
        label: '返回檢視或更新回饋',
        target: 'group-review',
        icon: 'edit',
      },
    });
  };

  return (
    <MobileFrame className="pb-28">
      <div>
        {/* Contextual Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() =>
                navigate(backTarget === 'group-review' ? 'task-board' : backTarget)
              }
              aria-label="返回任務板"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                分組結束安心回饋
              </h1>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                完全匿名 · 僅供系統優化
              </span>
            </div>
          </div>
        </header>

        {/* Main Form Content */}
        <main className="px-page-margin flex flex-col gap-section">
          {submitted && (
            <div
              className="p-gutter-lg rounded-xl bg-warm-cream border border-calm-green/40 flex flex-col gap-gutter-md"
              role="status"
            >
              <div className="flex items-start gap-gutter-md">
                <Icon name="check_circle" className="text-calm-green text-[24px] shrink-0" />
                <div className="flex flex-col gap-gutter-xs">
                  <p className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    已送出匿名結案回饋
                  </p>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                    感謝你的誠實分享！系統已記錄本次協作體驗，並會作為未來 SEL 媒合的優化參考，所有評分絕不會公開給組員。
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate('student-home')}
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-label text-[13px] leading-[18px] font-medium hover:bg-light-surface-container-low cursor-pointer"
                >
                  <Icon name="home" className="text-[18px]" />
                  <span>返回安心首頁</span>
                </button>
              </div>
            </div>
          )}

          {/* Summary & Privacy Card */}
          <section aria-label="結案分組資訊與隱私說明">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                  結案回饋 · 去標籤化機制
                </span>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-calm-green border border-light-outline-variant/60 shrink-0 whitespace-nowrap">
                  <Icon name="verified_user" className="text-[14px]" />
                  <span className="font-label text-[11px] leading-[16px] font-medium">
                    不公開評分
                  </span>
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                {state.courseSettings.courseName}期末報告 · 第 1 組
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                本次分組任務已順利結案。你的回饋將完全匿名處理，不會顯示給任何組員，僅用於優化未來的 SEL 媒合與分工平衡。
              </p>
            </article>
          </section>

          {/* Step 1: Overall Star Rating */}
          <section aria-label="整體合作安心度評分" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                1. 整體合作安心度
              </h2>
              <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums whitespace-nowrap">
                {overall} / 5
              </span>
            </div>
            <div className="p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col items-center gap-gutter-md">
              <div
                className="flex items-center justify-center gap-gutter-sm"
                role="radiogroup"
                aria-label="整體合作安心度星等"
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = star <= overall;
                  return (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} 分`}
                      aria-checked={star === overall}
                      onClick={() => setOverall(star)}
                      className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                        filled
                          ? 'text-light-primary bg-warm-cream hover:bg-soft-beige'
                          : 'text-light-on-surface-variant bg-light-surface-container-lowest border border-light-outline-variant/60 hover:bg-warm-cream'
                      }`}
                    >
                      <Icon name="star" filled={filled} className="text-[26px]" />
                    </button>
                  );
                })}
              </div>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-center">
                {STAR_DESCS[overall]}
              </p>
            </div>
          </section>

          {/* Step 2: Dimension Sliders */}
          <section aria-label="合作體驗維度評分" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              2. 合作體驗維度（1–5 分）
            </h2>

            <div className="flex flex-col gap-gutter-md">
              {[
                {
                  title: '分工公平度',
                  value: fairness,
                  setValue: setFairness,
                  left: '1 · 明顯失衡',
                  right: '5 · 非常均衡',
                },
                {
                  title: '溝通無壓力感',
                  value: comms,
                  setValue: setComms,
                  left: '1 · 很有壓力',
                  right: '5 · 自在安心',
                },
                {
                  title: '焦慮緩解程度',
                  value: relief,
                  setValue: setRelief,
                  left: '1 · 依然緊繃',
                  right: '5 · 大幅減輕',
                },
              ].map((dim) => (
                <label
                  key={dim.title}
                  className="w-full flex flex-col gap-gutter-sm p-gutter-lg rounded-xl bg-light-surface-container-low border border-light-outline-variant/60"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                      {dim.title}
                    </span>
                    <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums whitespace-nowrap">
                      {dim.value} / 5
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={dim.value}
                    step={1}
                    onChange={(e) => dim.setValue(Number(e.target.value))}
                    className="cocalm-slider w-full cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-light-on-surface-variant font-label text-[11px] leading-[16px] font-medium">
                    <span>{dim.left}</span>
                    <span>{dim.right}</span>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* Step 3: Positive Highlights */}
          <section aria-label="這次合作最感謝的亮點" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              3. 這次合作最感謝的亮點（可複選）
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {REVIEW_HIGHLIGHT_OPTIONS.map((label) => {
                const active = highlights.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleHighlight(label)}
                    className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    {active && <Icon name="check" className="text-[16px]" />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 4: Optional Note */}
          <section aria-label="匿名結案備忘" className="flex flex-col gap-gutter-sm">
            <label
              htmlFor="review-note"
              className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
            >
              4. 匿名結案備忘（選填）
            </label>
            <textarea
              id="review-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="想對這次分組機制或自己說點什麼嗎？內容僅供個人紀錄與系統優化..."
              className="w-full px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[14px] leading-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus:border-light-primary"
            />
          </section>
        </main>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[402px] bg-light-surface/95 backdrop-blur-sm border-t border-light-outline-variant/50 px-page-margin py-gutter-md z-40 sm:rounded-b-[28px]">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
        >
          <Icon name="task_alt" className="text-[20px]" />
          <span>{submitted ? '已送出匿名回饋（可隨時更新）' : '送出匿名結案評分'}</span>
        </button>
      </div>
    </MobileFrame>
  );
};
