import React, { useState } from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { HELP_ISSUES, HELP_SUPPORT_OPTIONS } from '../data/seedData';

export const AnonymousHelpScreen: React.FC = () => {
  const { backTarget, navigate, submitHelpRequest, showReceived } = useApp();
  const [selectedIssues, setSelectedIssues] = useState<string[]>(['分工比例失衡']);
  const [selectedSupport, setSelectedSupport] = useState(HELP_SUPPORT_OPTIONS[0].id);
  const [detail, setDetail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleIssue = (issue: string) => {
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((i) => i !== issue) : [...prev, issue]
    );
  };

  const handleSubmit = () => {
    const supportOpt =
      HELP_SUPPORT_OPTIONS.find((o) => o.id === selectedSupport) ||
      HELP_SUPPORT_OPTIONS[0];
    submitHelpRequest(selectedIssues, supportOpt.title, detail);
    setSubmitted(true);
    const returnScreen =
      backTarget === 'anonymous-help' || backTarget === 'received'
        ? 'task-board'
        : backTarget;
    showReceived({
      sourceLabel: '去標籤化求助單',
      message: '需求單已去識別化並安全送達師長端，老師將於 24 小時內提供過渡協助，不會通知其他組員。',
      summaryLines: [
        `反映狀況：${selectedIssues.join('、') || '需要協助'}`,
        `協助方式：${supportOpt.title}`,
      ],
      primaryAction: {
        label: returnScreen === 'student-home' ? '返回安心首頁' : '返回任務板',
        target: returnScreen,
        icon: returnScreen === 'student-home' ? 'home' : 'checklist',
      },
      secondaryAction: {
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
                navigate(backTarget === 'anonymous-help' ? 'task-board' : backTarget)
              }
              aria-label="返回任務板"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                去標籤化求助單
              </h1>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                對組員完全隱匿 · 不留負面標籤
              </span>
            </div>
          </div>
        </header>

        {/* Main Form Content */}
        <main className="px-page-margin flex flex-col gap-section">
          {submitted && (
            <div
              className="p-gutter-lg rounded-xl bg-warm-cream border border-calm-green/40 flex items-center gap-gutter-md"
              role="status"
            >
              <Icon name="verified_user" className="text-calm-green text-[24px] shrink-0" />
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  需求單已安全送達師長端
                </p>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                  系統已將你的身分去識別化，老師將於 24 小時內提供過渡協助。
                </p>
              </div>
            </div>
          )}

          {/* Reassurance Card */}
          <section aria-label="去標籤化保護說明">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
              <header className="flex items-center gap-gutter-sm">
                <Icon name="shield_lock" className="text-calm-green text-[20px]" />
                <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  求助不需要感到抱歉
                </h2>
              </header>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                提出分組困難不會影響個人成績，也不會通知其他組員。你可以安心選擇目前需要什麼支持。
              </p>
            </article>
          </section>

          {/* Step 1: Issue Category */}
          <section aria-label="選擇遇到的狀況" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              1. 目前遇到什麼狀況？（可複選）
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {HELP_ISSUES.map((issue) => {
                const active = selectedIssues.includes(issue);
                return (
                  <button
                    key={issue}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleIssue(issue)}
                    className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    {active && <Icon name="check" className="text-[16px]" />}
                    <span>{issue}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Preferred Support */}
          <section aria-label="希望獲得的協助方式" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              2. 希望師長怎麼協助你？
            </h2>
            <div className="grid grid-cols-1 gap-gutter-sm">
              {HELP_SUPPORT_OPTIONS.map((opt) => {
                const active = selectedSupport === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSupport(opt.id)}
                    className={`w-full p-gutter-lg rounded-lg border flex items-center justify-between gap-gutter-md text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-title text-[16px] leading-[24px] font-semibold">
                        {opt.title}
                      </span>
                      <span
                        className={`font-body text-[14px] leading-[22px] ${
                          active ? 'opacity-90' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {opt.subtitle}
                      </span>
                    </div>
                    <Icon
                      name={active ? 'check_circle' : 'radio_button_unchecked'}
                      className={`text-[22px] shrink-0 ${active ? '' : 'text-light-outline'}`}
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Optional Context */}
          <section aria-label="補充說明" className="flex flex-col gap-gutter-sm">
            <label
              htmlFor="help-detail"
              className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
            >
              補充說明（選填，僅師長可見）
            </label>
            <textarea
              id="help-detail"
              rows={3}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="例如：這週有兩個細項一直沒有人認領，擔心最後又變成自己全部做完⋯⋯"
              className="w-full p-gutter-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-outline font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </section>
        </main>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[402px] bg-light-surface/95 backdrop-blur-sm border-t border-light-outline-variant/50 px-page-margin py-gutter-md z-40 sm:rounded-b-[28px]">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full inline-flex items-center justify-center min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
        >
          {submitted ? '已送出匿名求助單（再次補充）' : '匿名送出求助單'}
        </button>
      </div>
    </MobileFrame>
  );
};
