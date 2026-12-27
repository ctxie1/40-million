import React, { useState } from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { CHECKIN_FEELINGS, SCENE_META } from '../data/seedData';
import { CheckinScene } from '../types';

const SCENES: CheckinScene[] = ['grouping', 'messaging', 'task', 'other'];

export const MicroCheckinScreen: React.FC = () => {
  const { checkinInitialScene, backTarget, navigate, addCheckin, showReceived } = useApp();
  const [scene, setScene] = useState<CheckinScene>(checkinInitialScene);
  const [score, setScore] = useState(6);
  const [feelings, setFeelings] = useState<string[]>(['過度承攬工作']);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const getScoreDesc = (v: number) => {
    if (v <= 3) return '狀態平穩，節奏很舒服';
    if (v <= 6) return '有點緊繃，需要喘口氣';
    if (v <= 8) return '壓力偏高，建議暫停一下';
    return '非常疲憊，記得向師長或系統求助';
  };

  const toggleFeeling = (label: string) => {
    setFeelings((prev) =>
      prev.includes(label) ? prev.filter((f) => f !== label) : [...prev, label]
    );
  };

  const handleSubmit = () => {
    addCheckin({ scene, score, feelings, note });
    setSubmitted(true);
    const returnScreen =
      backTarget === 'micro-checkin' || backTarget === 'received'
        ? 'student-home'
        : backTarget;
    showReceived({
      sourceLabel: '微觀焦慮 Check-in',
      message: '這筆抽樣已私密保存並加入你的週期分析，深呼吸一下吧。',
      summaryLines: [
        `觸發情境：${SCENE_META[scene].label}`,
        `心理耗竭指數：${score} / 10`,
        ...(feelings.length > 0 ? [`在意感受：${feelings.join('、')}`] : []),
      ],
      primaryAction: {
        label: returnScreen === 'anxiety-insights' ? '返回趨勢剖析' : '返回安心首頁',
        target: returnScreen,
        icon: returnScreen === 'anxiety-insights' ? 'insights' : 'home',
      },
      secondaryAction: {
        label: '查看個人焦慮趨勢',
        target: 'anxiety-insights',
        icon: 'insights',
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
              onClick={() => navigate(backTarget === 'micro-checkin' ? 'student-home' : backTarget)}
              aria-label="返回首頁"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                微觀焦慮 Check-in
              </h1>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                完全私密 · 僅自己可見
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
              <Icon name="check_circle" className="text-calm-green text-[24px] shrink-0" />
              <div className="flex flex-col gap-gutter-xs">
                <p className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  已安心記錄此刻感受
                </p>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  這筆抽樣已加入你的週期分析，深呼吸一下吧。
                </p>
              </div>
            </div>
          )}

          {/* Step 1: Context Selection */}
          <section aria-label="選擇觸發情境" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                1. 現在是什麼時刻？
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                單選
              </span>
            </div>
            <div className="grid grid-cols-2 gap-gutter-sm">
              {SCENES.map((s) => {
                const active = scene === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScene(s)}
                    className={`p-gutter-lg rounded-lg border flex flex-col items-start gap-gutter-sm text-left transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    <Icon
                      name={SCENE_META[s].icon}
                      className={`text-[22px] ${active ? '' : 'text-light-primary'}`}
                    />
                    <span className="font-label text-[15px] leading-[20px] font-semibold">
                      {SCENE_META[s].label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Burnout Score Slider */}
          <section aria-label="心理耗竭指數評分" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              2. 此刻心理耗竭指數
            </h2>
            <label className="w-full flex flex-col gap-gutter-md p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                  {getScoreDesc(score)}
                </span>
                <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums whitespace-nowrap">
                  {score} / 10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={score}
                step={1}
                onChange={(e) => setScore(Number(e.target.value))}
                className="cocalm-slider w-full cursor-pointer"
              />
              <div className="flex items-center justify-between text-light-on-surface-variant font-label text-[11px] leading-[16px] font-medium">
                <span>1 · 輕鬆平靜</span>
                <span>10 · 極度耗竭</span>
              </div>
            </label>
          </section>

          {/* Step 3: Trigger Feelings */}
          <section aria-label="引發焦慮的原因" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              3. 讓你在意的感受（可複選）
            </h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {CHECKIN_FEELINGS.map((label) => {
                const active = feelings.includes(label);
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFeeling(label)}
                    className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change cursor-pointer ${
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

          {/* Optional Note */}
          <section aria-label="簡短備註" className="flex flex-col gap-gutter-sm">
            <label
              htmlFor="quick-note"
              className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
            >
              想對自己說一句話嗎？（選填）
            </label>
            <input
              id="quick-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="例如：先深呼吸，不用急著把所有事都攬下來"
              className="w-full min-h-[48px] px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-outline font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </section>
        </main>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[402px] bg-light-surface/95 backdrop-blur-sm border-t border-light-outline-variant/50 px-page-margin py-gutter-md z-40 sm:rounded-b-[28px]">
        <button
          type="button"
          onClick={handleSubmit}
          className="w-full inline-flex items-center justify-center min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
        >
          {submitted ? '再記一筆安心紀錄' : '完成安心紀錄'}
        </button>
      </div>
    </MobileFrame>
  );
};
