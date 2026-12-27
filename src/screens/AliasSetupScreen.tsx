import React, { useState } from 'react';
import { Icon, MobileFrame } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { ALIAS_CHIPS, ALIAS_RANDOM_POOL } from '../data/seedData';
import { AvatarIconId } from '../types';

const AVATAR_OPTIONS: { id: AvatarIconId; label: string }[] = [
  { id: 'spa', label: '暖葉' },
  { id: 'local_cafe', label: '奶茶' },
  { id: 'wb_twilight', label: '晨光' },
  { id: 'pets', label: '小羊' },
];

export const AliasSetupScreen: React.FC = () => {
  const { state, navigate, saveAlias, showReceived } = useApp();
  const [selectedIcon, setSelectedIcon] = useState<AvatarIconId>(state.avatarIcon || 'spa');
  const [alias, setAlias] = useState(
    state.hasOnboarded ? state.alias : '奶油小羊 #04'
  );

  const handleRandomize = () => {
    const candidates = ALIAS_RANDOM_POOL.filter((item) => item !== alias);
    const pool = candidates.length > 0 ? candidates : ALIAS_RANDOM_POOL;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setAlias(next);
  };

  return (
    <MobileFrame className="pb-28">
      <div>
        {/* Onboarding Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate('role-login')}
              aria-label="返回登入頁"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                首次登入設定 · 步驟 1 / 1
              </span>
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                設定匿名代號
              </h1>
            </div>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant/60 shrink-0">
            <Icon name="visibility_off" className="text-[14px] text-calm-green" />
            <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
              隱藏真名
            </span>
          </span>
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-section">
          <section aria-label="匿名代號說明" className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface text-balance">
              為自己挑一個安心代號
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
              在匿名媒合與任務認領期間，同學只會看到你的代號與頭像，不必擔心真名或社交資本暴露。
            </p>
          </section>

          {/* Live Alias Preview Card */}
          <section aria-label="匿名名片預覽">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex items-center gap-gutter-lg">
              <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60 shrink-0">
                <Icon name={selectedIcon} className="text-[28px]" />
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                  同學看到的你
                </span>
                <p className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                  {alias.trim() || '匿名小夥伴'}
                </p>
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  已開啟個人焦慮紀錄隱私鎖
                </span>
              </div>
            </article>
          </section>

          {/* Step 1: Avatar Icon Picker */}
          <section aria-label="挑選柔和頭像" className="flex flex-col gap-gutter-md">
            <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
              1. 挑選代表圖示
            </h3>
            <div className="grid grid-cols-4 gap-gutter-sm">
              {AVATAR_OPTIONS.map((opt) => {
                const active = selectedIcon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedIcon(opt.id)}
                    className={`min-h-[64px] p-gutter-sm rounded-xl border flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    <Icon
                      name={opt.id}
                      className={`text-[22px] ${active ? '' : 'text-light-primary'}`}
                    />
                    <span className="font-label text-[11px] leading-[16px] font-medium">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Alias Input + Randomizer */}
          <section aria-label="輸入或隨機產生匿名代號" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label
                htmlFor="alias-input"
                className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
              >
                2. 你的匿名代號
              </label>
              <button
                type="button"
                onClick={handleRandomize}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-warm-cream text-light-primary font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/60 hover:bg-soft-beige cursor-pointer whitespace-nowrap"
              >
                <Icon name="shuffle" className="text-[16px]" />
                <span>隨機換一個</span>
              </button>
            </div>

            <input
              id="alias-input"
              type="text"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              className="w-full min-h-[48px] px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-[16px] leading-[24px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
            />

            <div className="flex flex-wrap gap-gutter-xs">
              {ALIAS_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setAlias(chip)}
                  className="min-h-11 px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant font-label text-[11px] leading-[16px] font-medium hover:bg-warm-cream cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </section>

          {/* Privacy Guarantee Checklist */}
          <section
            aria-label="隱私保護承諾"
            className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <Icon name="check_circle" className="text-calm-green text-[18px] shrink-0" />
              <span className="font-body text-[14px] leading-[22px] text-light-on-surface">
                焦慮 Check-in 與心理耗竭分數永遠僅自己可見
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <Icon name="check_circle" className="text-calm-green text-[18px] shrink-0" />
              <span className="font-body text-[14px] leading-[22px] text-light-on-surface">
                分組媒合與任務認領全程使用上述代號
              </span>
            </div>
          </section>
        </main>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[402px] bg-light-surface/95 backdrop-blur-sm border-t border-light-outline-variant/50 px-page-margin py-gutter-md z-40 sm:rounded-b-[28px]">
        <button
          type="button"
          onClick={() => {
            const finalAlias = alias.trim() || '奶油小羊 #04';
            saveAlias(finalAlias, selectedIcon);
            showReceived({
              sourceLabel: '設定匿名代號',
              message: '你的匿名代號已設定完成，之後媒合與任務認領都會使用這個安心代號。',
              summaryLines: [`匿名代號：${finalAlias}`, '個人焦慮紀錄隱私鎖：已開啟'],
              primaryAction: {
                label: '進入安心首頁',
                target: 'student-home',
                icon: 'home',
              },
            });
          }}
          className="w-full inline-flex items-center justify-center min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
        >
          儲存代號並進入首頁
        </button>
      </div>
    </MobileFrame>
  );
};
