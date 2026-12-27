import React from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { ReceivedAction } from '../types';

export const ReceivedScreen: React.FC = () => {
  const { receivedPayload, navigate, state } = useApp();

  const fallbackHome = state.role === 'teacher' ? 'teacher-dashboard' : 'student-home';

  const payload = receivedPayload ?? {
    sourceLabel: '輕合 CoCalm',
    message: '你的資料已安心保存。',
    primaryAction: {
      label: '返回首頁',
      target: fallbackHome,
      icon: 'home',
    },
  };

  const handleAction = (action: ReceivedAction) => {
    navigate(action.target, {
      channel: action.channel,
      backTo: action.backTo,
    });
  };

  return (
    <MobileFrame className="justify-between px-page-margin py-gutter-xl">
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-xl py-8">
        {/* Soft confirmation emblem */}
        <div className="relative flex items-center justify-center">
          <div
            className="w-28 h-28 rounded-full bg-warm-cream/80 border border-soft-beige flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="w-20 h-20 rounded-full bg-light-surface-container-lowest border border-calm-green/30 flex items-center justify-center shadow-[0_6px_20px_-8px_rgba(77,107,83,0.28)]">
              <Icon name="check_circle" filled className="text-calm-green text-[44px]" />
            </div>
          </div>
        </div>

        {/* Title & Message */}
        <div className="flex flex-col items-center gap-gutter-sm max-w-[300px]">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-primary font-label text-label-sm border border-light-outline-variant/50">
            {payload.sourceLabel}
          </span>
          <h1 className="font-display text-[32px] leading-[40px] font-bold tracking-[-0.25px] text-light-on-surface pt-gutter-xs">
            已收到
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {payload.message}
          </p>
        </div>

        {/* Optional Highlight / Alert Notice */}
        {payload.highlightNote && (
          <article className="w-full p-gutter-lg rounded-xl bg-nude-pink/40 border border-caution-amber/30 flex items-start gap-gutter-sm text-left">
            <Icon name="campaign" className="text-light-primary text-[20px] shrink-0 mt-0.5" />
            <p className="font-body text-body-md text-light-on-surface text-pretty">
              {payload.highlightNote}
            </p>
          </article>
        )}

        {/* Optional Summary Details */}
        {payload.summaryLines && payload.summaryLines.length > 0 && (
          <section
            aria-label="填寫摘要"
            className="w-full p-gutter-lg rounded-xl bg-warm-cream/55 border border-light-outline-variant/60 flex flex-col gap-gutter-sm text-left"
          >
            <span className="font-label text-label-sm text-light-primary">已記錄內容摘要</span>
            <ul className="flex flex-col gap-gutter-xs">
              {payload.summaryLines.map((line, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-gutter-sm font-body text-body-md text-light-on-surface"
                >
                  <Icon
                    name="check"
                    className="text-calm-green text-[16px] shrink-0 mt-1"
                  />
                  <span className="text-pretty">{line}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Bottom Action Buttons */}
      <div className="w-full flex flex-col gap-gutter-sm pt-gutter-lg">
        <button
          type="button"
          onClick={() => handleAction(payload.primaryAction)}
          className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
        >
          {payload.primaryAction.icon && (
            <Icon name={payload.primaryAction.icon} className="text-[20px]" />
          )}
          <span>{payload.primaryAction.label}</span>
        </button>

        {payload.secondaryAction && (
          <button
            type="button"
            onClick={() => handleAction(payload.secondaryAction!)}
            className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-label-md transition-colors duration-state-change hover:bg-soft-beige active:scale-[0.98] cursor-pointer"
          >
            {payload.secondaryAction.icon && (
              <Icon name={payload.secondaryAction.icon} className="text-[18px]" />
            )}
            <span>{payload.secondaryAction.label}</span>
          </button>
        )}

        <p className="text-center font-label text-label-sm text-light-on-surface-variant pt-gutter-xs">
          已安心保存 · 所有紀錄均受隱私保護
        </p>
      </div>
    </MobileFrame>
  );
};
