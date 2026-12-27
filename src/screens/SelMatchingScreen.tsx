import React, { useState } from 'react';
import { Icon, MobileFrame, StudentBottomNav } from '../components/AppShell';
import { useApp } from '../context/AppContext';

const TIME_OPTIONS = [
  { id: '2-3', label: '2–3 小時', sub: '穩健參與' },
  { id: '4-5', label: '4–5 小時', sub: '積極投入' },
  { id: '6+', label: '6+ 小時', sub: '深度研究' },
];

const ROLE_OPTIONS = ['資料蒐集', '排版設計', '口頭報告', '進度統整'];

export const SelMatchingScreen: React.FC = () => {
  const { state, assignedGroup, assignedGroupPeers, submitSelPreference, showReceived, navigate } = useApp();
  const enabledThemes = state.courseSettings.themes.filter((t) => t.enabled);
  const [selectedTopic, setSelectedTopic] = useState(
    state.selPreference.topic || enabledThemes[0]?.title || '數位媒體與社群焦慮'
  );
  const [selectedTime, setSelectedTime] = useState(
    state.selPreference.timeCommitment || '4–5 小時'
  );
  const [selectedRoles, setSelectedRoles] = useState<string[]>(
    state.selPreference.roles.length > 0 ? state.selPreference.roles : ['資料蒐集']
  );
  const [showSuccess, setShowSuccess] = useState(
    Boolean(state.selPreference.submitted && assignedGroup)
  );

  const toggleRole = (role: string) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  const handleSubmit = () => {
    const rolesToSave = selectedRoles.length > 0 ? selectedRoles : ['資料蒐集'];
    const result = submitSelPreference({
      topic: selectedTopic,
      timeCommitment: selectedTime,
      roles: rolesToSave,
    });
    setShowSuccess(true);
    showReceived({
      sourceLabel: result.isReassigned ? '組別已重新安排' : '分組媒合完成',
      message: `已收到你的媒合調查並完成分組！你被安排在「${result.groupLabel}」（${result.groupTopic}），現在可以直接與同組成員進行匿名對話。`,
      summaryLines: [
        `分配組別：${result.groupLabel}`,
        `專題主題：${result.groupTopic}`,
        `你的匿名代號：${state.alias}`,
        `每週投入時間：${selectedTime}`,
        `意願分工角色：${rolesToSave.join('、')}`,
      ],
      highlightNote:
        result.peerAliases.length > 0
          ? `同組組員（匿名）：${result.peerAliases.join('、')}`
          : '同組組員陸續加入中，你已可先在組內打招呼。',
      primaryAction: {
        label: `前往${result.groupLabel}匿名對話`,
        target: 'anonymous-chat',
        channel: 'group',
        backTo: 'sel-matching',
        icon: 'forum',
      },
      secondaryAction: {
        label: '返回安心首頁',
        target: 'student-home',
        icon: 'home',
      },
    });
  };

  return (
    <MobileFrame className="pb-24">
      <div>
        {/* Top App Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warm-cream text-light-primary shrink-0">
                <Icon name="diversity_3" className="text-[18px]" />
              </span>
              <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant">
                SEL 匿名媒合 · 背景配對
              </span>
            </div>
            <h1 className="font-headline text-[24px] leading-[32px] font-bold tracking-[-0.2px] text-light-on-surface">
              匿名志願媒合
            </h1>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant/60 shrink-0">
            <Icon name="shield_lock" className="text-[14px] text-calm-green" />
            <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
              全程匿名
            </span>
          </span>
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-section pb-4">
          {showSuccess && assignedGroup && (
            <div
              className="p-gutter-lg rounded-xl bg-warm-cream border border-calm-green/40 flex flex-col gap-gutter-md"
              role="status"
            >
              <div className="flex items-start gap-gutter-md">
                <Icon name="verified" className="text-calm-green text-[24px] shrink-0" />
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-[11px] leading-[16px] font-medium text-calm-green">
                    分組安排已完成
                  </span>
                  <p className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                    你在「{assignedGroup.label}」· {assignedGroup.topic}
                  </p>
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                    已依你的偏好主題完成配對；同組成員全程以匿名代號溝通，不會公開真實身分。
                    {assignedGroupPeers.length > 0 &&
                      ` 目前已有 ${assignedGroupPeers.length} 位其他已登入帳號與你同組！`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate('anonymous-chat', {
                    channel: 'group',
                    backTo: 'sel-matching',
                  })
                }
                className="w-full inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-calm-green text-on-calm-green font-label text-[13px] leading-[18px] font-semibold hover:opacity-95 cursor-pointer"
              >
                <Icon name="forum" className="text-[18px]" />
                <span>進入{assignedGroup.label}匿名對話</span>
              </button>
            </div>
          )}

          {/* Teacher-Published Grouping Specs */}
          <section aria-label="教師發布的分組基礎資訊">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                    教師發布 · {state.courseSettings.unitTitle.replace(' · ', '')}
                  </span>
                  <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                    {state.courseSettings.courseName}期末專題
                  </h2>
                </div>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-mono text-[12px] leading-[16px] font-medium border border-light-outline-variant/50 tabular-nums shrink-0 whitespace-nowrap">
                  剩 2 天
                </span>
              </header>

              <div className="flex flex-wrap gap-gutter-xs">
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/50">
                  每組 {state.courseSettings.groupSizeLabel.replace('一組', '')}
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/50">
                  承攬上限 {state.courseSettings.workloadCap}%
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/50">
                  {state.courseSettings.deadlineLabel}
                </span>
              </div>

              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                規範：{state.courseSettings.rulesText}
              </p>
            </article>
          </section>

          {/* Step 1: Preferred Topic */}
          <section aria-label="選擇偏好主題" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                1. 偏好的報告主題
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                單選
              </span>
            </div>

            <div className="grid grid-cols-1 gap-gutter-sm">
              {(enabledThemes.length > 0 ? enabledThemes : state.courseSettings.themes).map(
                (theme) => {
                  const active = selectedTopic === theme.title;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedTopic(theme.title)}
                      className={`w-full p-gutter-lg rounded-lg border flex items-center justify-between gap-gutter-md text-left transition-colors duration-state-change cursor-pointer ${
                        active
                          ? 'bg-light-primary text-light-on-primary border-light-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                      }`}
                    >
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-title text-[16px] leading-[24px] font-semibold">
                          {theme.title}
                        </span>
                        <span
                          className={`font-body text-[14px] leading-[22px] ${
                            active ? 'opacity-90' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {theme.subtitle}
                        </span>
                      </div>
                      <Icon
                        name={active ? 'check_circle' : 'radio_button_unchecked'}
                        className={`text-[22px] shrink-0 ${
                          active ? '' : 'text-light-outline'
                        }`}
                      />
                    </button>
                  );
                }
              )}
            </div>
          </section>

          {/* Step 2: Weekly Time Commitment */}
          <section aria-label="每週可投入時間" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                2. 每週可投入時間
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                確保節奏一致
              </span>
            </div>

            <div className="grid grid-cols-3 gap-gutter-sm">
              {TIME_OPTIONS.map((opt) => {
                const active = selectedTime === opt.label;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedTime(opt.label)}
                    className={`min-h-[64px] p-gutter-md rounded-lg border flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    <span className="font-label text-[15px] leading-[20px] font-semibold tabular-nums whitespace-nowrap">
                      {opt.label}
                    </span>
                    <span
                      className={`font-label text-[11px] leading-[16px] font-medium ${
                        active ? 'opacity-90' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Preferred Roles */}
          <section aria-label="意願分工角色" className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
              3. 意願分工角色（可複選）
            </h2>

            <div className="flex flex-wrap gap-gutter-sm">
              {ROLE_OPTIONS.map((role) => {
                const active = selectedRoles.includes(role);
                return (
                  <button
                    key={role}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleRole(role)}
                    className={`inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-warm-cream'
                    }`}
                  >
                    {active && <Icon name="check" className="text-[16px]" />}
                    <span>{role}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Submit Action */}
          <section aria-label="送出匿名志願">
            <button
              type="button"
              onClick={handleSubmit}
              className="w-full inline-flex items-center justify-center min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
            >
              {showSuccess ? '更新匿名志願' : '送出匿名志願'}
            </button>
          </section>
        </main>
      </div>

      <StudentBottomNav active="sel-matching" />
    </MobileFrame>
  );
};
