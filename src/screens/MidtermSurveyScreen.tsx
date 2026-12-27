import React, { useState } from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { MIDTERM_ISSUE_OPTIONS } from '../data/seedData';

const MIDTERM_DESCS: Record<number, string> = {
  1: '壓力很大，急需師長協助協調',
  2: '有些卡關，希望有人協助',
  3: '尚可接受，但仍有改善空間',
  4: '大致順暢，合作節奏不錯',
  5: '非常滿意，組員彼此很支持',
};

export const MidtermSurveyScreen: React.FC = () => {
  const { state, backTarget, navigate, submitMidtermSurvey, showReceived } = useApp();
  const [score, setScore] = useState(state.midtermScore || 2);
  const [selectedIssues, setSelectedIssues] = useState<string[]>(
    state.midtermSelectedIssues
  );
  const [note, setNote] = useState(state.midtermNote);
  const [submitted, setSubmitted] = useState(state.midtermSubmitted);

  const toggleIssue = (label: string) => {
    setSelectedIssues((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  };

  const majorityItems = MIDTERM_ISSUE_OPTIONS.filter(
    (opt) => selectedIssues.includes(opt.label) && opt.baseVotes + 1 >= 2
  ).map((opt) => `${opt.label}（${opt.baseVotes + 1} / 4 人）`);

  const handleSubmit = () => {
    submitMidtermSurvey(score, selectedIssues, note);
    setSubmitted(true);
    const returnScreen =
      backTarget === 'midterm-survey' || backTarget === 'received'
        ? 'task-board'
        : backTarget;
    showReceived({
      sourceLabel: '期中滿意度調查',
      message: '感謝你的匿名期中回饋，系統已同步紀錄完成。',
      highlightNote:
        majorityItems.length > 0
          ? `偵測到 ${majorityItems.join('、')} 已達組內多數決門檻，已自動通知授課師長並開啟一對一匿名協調頻道。`
          : undefined,
      summaryLines: [
        `期中合作滿意度：${score} / 5`,
        ...(selectedIssues.length > 0
          ? [`反映項目：${selectedIssues.join('、')}`]
          : ['未勾選不滿意項目']),
      ],
      primaryAction:
        majorityItems.length > 0
          ? {
              label: '前往師長匿名協調處',
              target: 'anonymous-chat',
              icon: 'forum',
              channel: 'teacher',
              backTo: returnScreen,
            }
          : {
              label: returnScreen === 'student-home' ? '返回安心首頁' : '返回任務板',
              target: returnScreen,
              icon: returnScreen === 'student-home' ? 'home' : 'checklist',
            },
      secondaryAction:
        majorityItems.length > 0
          ? {
              label: returnScreen === 'student-home' ? '返回安心首頁' : '返回任務板',
              target: returnScreen,
              icon: returnScreen === 'student-home' ? 'home' : 'checklist',
            }
          : {
              label: '前往師長匿名協調處',
              target: 'anonymous-chat',
              icon: 'forum',
              channel: 'teacher',
              backTo: returnScreen,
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
                navigate(backTarget === 'midterm-survey' ? 'task-board' : backTarget)
              }
              aria-label="返回任務板"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                期中滿意度調查
              </h1>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                匿名多數決預警 · 第 8 週
              </span>
            </div>
          </div>
        </header>

        {/* Main Content */}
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
                    已送出期中滿意度調查
                  </p>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                    {majorityItems.length > 0
                      ? `偵測到 ${majorityItems.join('、')} 已達組內多數決門檻，系統已自動通知授課師長，並為你開啟個人與師長的匿名協調頻道。`
                      : '感謝你的期中回饋！目前組內未達多數決預警門檻，若仍想與師長或組員匿名聊聊，也可隨時前往交流處。'}
                  </p>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    navigate('anonymous-chat', {
                      channel: 'teacher',
                      backTo: 'midterm-survey',
                    })
                  }
                  className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-[13px] leading-[18px] font-medium hover:bg-light-primary-container cursor-pointer"
                >
                  <Icon name="forum" className="text-[18px]" />
                  <span>前往師長匿名協調處</span>
                </button>
              </div>
            </div>
          )}

          {/* Mechanism Explanation Card */}
          <section aria-label="期中多數決預警機制說明">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                  期中安心檢核 · 第 1 組
                </span>
                <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60 shrink-0 whitespace-nowrap">
                  <Icon name="shield" className="text-[14px]" />
                  <span className="font-label text-[11px] leading-[16px] font-medium">
                    多數決自動通知
                  </span>
                </span>
              </div>
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                目前分組合作還順暢嗎？
              </h2>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                填寫完全匿名。若組內出現多數組員（≥ 50%）勾選同一項不滿意處，系統將直接通知師長端，由師長與你進行一對一匿名協調。
              </p>
            </article>
          </section>

          {/* Step 1: Midterm Satisfaction Slider */}
          <section aria-label="期中整體滿意度" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              1. 期中整體合作滿意度
            </h2>
            <label className="w-full flex flex-col gap-gutter-md p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  {MIDTERM_DESCS[score]}
                </span>
                <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums whitespace-nowrap">
                  {score} / 5
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={5}
                value={score}
                step={1}
                onChange={(e) => setScore(Number(e.target.value))}
                className="cocalm-slider w-full cursor-pointer"
              />
              <div className="flex items-center justify-between text-light-on-surface-variant font-label text-[11px] leading-[16px] font-medium">
                <span>1 · 非常不滿意</span>
                <span>5 · 非常滿意</span>
              </div>
            </label>
          </section>

          {/* Step 2: Dissatisfaction Points */}
          <section aria-label="不滿意處多數決檢核" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              2. 目前的不滿意處（可複選）
            </h2>

            <div className="flex flex-col gap-gutter-sm">
              {MIDTERM_ISSUE_OPTIONS.map((opt) => {
                const active = selectedIssues.includes(opt.label);
                const total = opt.baseVotes + (active ? 1 : 0);
                const voteText = active
                  ? total >= 2
                    ? `含你已 ${total} / 4 人反映 · 達多數決門檻`
                    : `含你已 ${total} / 4 人反映`
                  : `組內目前 ${opt.baseVotes} / 4 人反映`;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleIssue(opt.label)}
                    className={`w-full p-gutter-lg rounded-xl border flex items-center justify-between gap-gutter-md text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-title text-[16px] leading-[24px] font-semibold">
                        {opt.label}
                      </span>
                      <span
                        className={`font-label text-[11px] leading-[16px] font-medium ${
                          active ? 'opacity-90' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {voteText}
                      </span>
                    </div>
                    <Icon
                      name={active ? 'check_circle' : 'radio_button_unchecked'}
                      className={`text-[22px] shrink-0 ${
                        active ? '' : 'text-light-on-surface-variant'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {majorityItems.length > 0 && (
              <article className="p-gutter-lg rounded-xl bg-nude-pink/40 border border-caution-amber/30 flex items-start gap-gutter-md">
                <Icon name="campaign" className="text-light-primary text-[22px] shrink-0" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-[13px] leading-[18px] font-medium text-light-primary">
                    將觸發師長端即時通知
                  </span>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface text-pretty">
                    {majorityItems.join('、')} 已達組內多數決，送出後將直接通知授課師長並開啟個人匿名協調。
                  </p>
                </div>
              </article>
            )}
          </section>

          {/* Step 3: Note */}
          <section aria-label="想對師長補充的協調需求" className="flex flex-col gap-gutter-sm">
            <label
              htmlFor="survey-note"
              className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
            >
              3. 希望師長協助協調的細節（選填）
            </label>
            <textarea
              id="survey-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例如：希望老師用系統名義提醒大家認領剩餘的簡報與講稿，不用點名是我說的..."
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
          <Icon name="send" className="text-[20px]" />
          <span>
            {majorityItems.length > 0
              ? '送出調查並同步通知師長'
              : '送出期中滿意度調查'}
          </span>
        </button>
      </div>
    </MobileFrame>
  );
};
