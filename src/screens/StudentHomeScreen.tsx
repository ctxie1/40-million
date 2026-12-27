import React, { useState } from 'react';
import { Icon, MobileFrame, StudentAvatar, StudentBottomNav } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { SCENE_META } from '../data/seedData';
import { CheckinScene } from '../types';

export const StudentHomeScreen: React.FC = () => {
  const { state, assignedGroup, assignedGroupPeers, navigate, updateStudentName } = useApp();
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(state.studentName || '');

  const openNicknameEditor = () => {
    setDraftName(state.studentName || '');
    setEditingName(true);
  };

  const commitNickname = () => {
    updateStudentName(draftName);
    setEditingName(false);
  };

  const avgScore =
    state.checkIns.length > 0
      ? (
          state.checkIns.reduce((acc, item) => acc + item.score, 0) /
          state.checkIns.length
        ).toFixed(1)
      : '0.0';

  const sceneCounts = state.checkIns.reduce<Record<string, number>>((acc, item) => {
    acc[item.scene] = (acc[item.scene] || 0) + 1;
    return acc;
  }, {});
  const topSceneEntry = Object.entries(sceneCounts).sort((a, b) => b[1] - a[1])[0];
  const topSceneLabel = topSceneEntry
    ? SCENE_META[topSceneEntry[0] as CheckinScene]?.shortLabel || '傳訊息前'
    : '尚無紀錄';

  const quickScenes: {
    scene: CheckinScene;
    icon: string;
    bgClass: string;
    title: string;
    subtitle: string;
  }[] = [
    {
      scene: 'grouping',
      icon: 'groups',
      bgClass: 'bg-warm-cream',
      title: '選組當下',
      subtitle: '擔心落單或被社交資本審判',
    },
    {
      scene: 'messaging',
      icon: 'chat_bubble_outline',
      bgClass: 'bg-nude-pink/50',
      title: '群組訊息傳送前',
      subtitle: '反覆修改文字、遲疑不敢發送',
    },
    {
      scene: 'task',
      icon: 'assignment',
      bgClass: 'bg-soft-beige/60',
      title: '任務分配時',
      subtitle: '害怕承擔過多或進度失衡',
    },
  ];

  const primaryRole = state.selPreference.roles[0] || '資料蒐集';

  return (
    <MobileFrame className="pb-24">
      <div>
        {/* Top App Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <button
                type="button"
                onClick={() => navigate('role-login')}
                className="flex items-center gap-gutter-sm text-left hover:opacity-80 cursor-pointer"
              >
                <StudentAvatar
                  icon={state.avatarIcon || 'spa'}
                  image={state.avatarImage}
                  sizeClass="w-8 h-8"
                  iconClass="text-[18px]"
                  alt="我的頭像"
                />
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant whitespace-nowrap">
                  輕合 CoCalm · 切換身分
                </span>
              </button>
              <div className="flex items-center gap-gutter-xs min-w-0">
                <h1 className="font-headline text-[24px] leading-[32px] font-bold tracking-[-0.2px] text-light-on-surface truncate">
                  早安，{state.studentName || '同學'}
                </h1>
                <button
                  type="button"
                  onClick={openNicknameEditor}
                  aria-label="修改暱稱"
                  title="修改暱稱"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-surface-container-low text-light-primary border border-light-outline-variant/60 hover:bg-warm-cream transition-colors cursor-pointer shrink-0"
                >
                  <Icon name="edit" className="text-[16px]" />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('alias-setup')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant/60 hover:bg-warm-cream transition-colors cursor-pointer shrink-0"
            >
              <Icon name="face" className="text-[14px] text-calm-green" />
              <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
                頭像 / 代號
              </span>
            </button>
          </div>

          {editingName && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                commitNickname();
              }}
              className="p-gutter-sm rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex items-center gap-gutter-xs"
            >
              <input
                type="text"
                autoFocus
                maxLength={20}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setEditingName(false);
                }}
                placeholder="輸入你的暱稱（例如：晴天、阿凱）"
                aria-label="輸入新暱稱"
                className="flex-1 min-w-0 min-h-10 px-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-body text-[14px] focus:outline-none focus:border-light-primary"
              />
              <button
                type="submit"
                className="min-h-10 px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container cursor-pointer shrink-0"
              >
                儲存
              </button>
              <button
                type="button"
                onClick={() => setEditingName(false)}
                className="min-h-10 px-gutter-md rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant font-label text-[12px] font-medium hover:bg-warm-cream cursor-pointer shrink-0"
              >
                取消
              </button>
            </form>
          )}
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-section">
          {/* Primary Action Hero Card */}
          <section aria-label="微觀焦慮快速紀錄">
            <article className="w-full p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-lg">
              <header className="flex flex-col gap-gutter-xs">
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-primary">
                  無痛分組 · 安心合作
                </span>
                <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface text-balance">
                  現在正準備分組或傳訊息嗎？
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                  花 15 秒記錄當下感受與心理耗竭指數，幫自己看見壓力來源。
                </p>
              </header>
              <footer className="flex flex-col gap-gutter-sm">
                <button
                  type="button"
                  onClick={() =>
                    navigate('micro-checkin', { scene: 'grouping', backTo: 'student-home' })
                  }
                  className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
                >
                  <Icon name="edit_note" className="text-[20px]" />
                  <span>開始 15 秒 Check-in</span>
                </button>
              </footer>
            </article>
          </section>

          {/* Quick Scenario Shortcuts */}
          <section aria-label="快速情境抽樣" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                一鍵選取當下情境
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                點擊即記錄
              </span>
            </div>
            <div className="grid grid-cols-1 gap-gutter-sm">
              {quickScenes.map((item) => (
                <button
                  key={item.scene}
                  type="button"
                  onClick={() =>
                    navigate('micro-checkin', {
                      scene: item.scene,
                      backTo: 'student-home',
                    })
                  }
                  className="w-full p-gutter-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/70 flex items-center justify-between gap-gutter-md text-left transition-colors duration-state-change hover:bg-warm-cream cursor-pointer"
                >
                  <div className="flex items-center gap-gutter-md">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-full ${item.bgClass} text-light-primary shrink-0`}
                    >
                      <Icon name={item.icon} className="text-[20px]" />
                    </span>
                    <div className="flex flex-col gap-gutter-xs">
                      <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                        {item.title}
                      </h3>
                      <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <Icon
                    name="chevron_right"
                    className="text-light-primary text-[22px] shrink-0"
                  />
                </button>
              ))}
            </div>
          </section>

          {/* Glanceable Weekly Summary */}
          <section aria-label="本週心理狀態摘要" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                本週狀態概覽
              </h2>
              <button
                type="button"
                onClick={() => navigate('anxiety-insights')}
                className="inline-flex items-center gap-gutter-xs text-light-primary font-label text-[13px] leading-[18px] font-medium hover:underline cursor-pointer"
              >
                <span>查看詳細圖表</span>
                <Icon name="arrow_forward" className="text-[16px]" />
              </button>
            </div>

            <div className="grid grid-cols-2 items-stretch gap-gutter-md">
              <article className="h-full p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col justify-between gap-gutter-sm">
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant">
                  平均心理耗竭
                </span>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums">
                    {avgScore}
                  </span>
                  <span className="font-mono text-[12px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums">
                    / 10
                  </span>
                </div>
                <span className="inline-flex items-center gap-gutter-xs text-calm-green font-label text-[11px] leading-[16px] font-medium">
                  <Icon name="trending_down" className="text-[14px]" />
                  <span>較上週緩和 18%</span>
                </span>
              </article>

              <article className="h-full p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/60 flex flex-col justify-between gap-gutter-sm">
                <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant">
                  本週紀錄次數
                </span>
                <div className="flex items-baseline gap-gutter-xs">
                  <span className="font-mono text-[24px] leading-[30px] font-semibold text-light-primary tabular-nums">
                    {state.checkIns.length}
                  </span>
                  <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant">
                    次抽樣
                  </span>
                </div>
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  最常發生：{topSceneLabel}
                </span>
              </article>
            </div>
          </section>

          {/* Current Course & Teacher-Published Grouping Specs */}
          <section aria-label="進行中的課程分組">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-md">
              <header className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                    教師發布規範 · {state.courseSettings.unitTitle.replace(' · ', '')}
                  </span>
                  <h3 className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface">
                    {state.courseSettings.courseName}期末報告
                  </h3>
                </div>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-primary font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/50 shrink-0 whitespace-nowrap">
                  {state.courseSettings.groupSizeLabel.replace('一組', '')}
                </span>
              </header>
              <div className="flex flex-wrap gap-gutter-xs">
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/50">
                  {state.courseSettings.reportFormat}
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-[11px] leading-[16px] font-medium border border-light-outline-variant/50">
                  承攬上限 {state.courseSettings.workloadCap}%
                </span>
              </div>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                你目前的意願角色為「{primaryRole}」，組內進度均為系統去個人化核對，無需擔心衝突。
              </p>
            </article>
          </section>

          {/* Active Anonymous Messaging & Coordination Case */}
          <section aria-label="匿名訊息交流案件" className="flex flex-col gap-gutter-md pb-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                匿名訊息交流
              </h2>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                {state.teacherUnreadForStudent > 0
                  ? `${state.teacherUnreadForStudent} 則師長新回覆`
                  : '已讀最新訊息'}
              </span>
            </div>

            <article className="p-gutter-lg rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/70 flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-[11px] leading-[16px] font-medium text-calm-green">
                    {assignedGroup
                      ? `匿名代號：${state.alias} · ${assignedGroup.label}`
                      : `匿名代號：${state.alias} · 尚未完成分組媒合`}
                  </span>
                  <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    {assignedGroup
                      ? `${assignedGroup.label} · ${assignedGroup.topic}`
                      : '完成匿名志願媒合以分配組別'}
                  </h3>
                </div>
                <span
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-[11px] leading-[16px] font-medium shrink-0 whitespace-nowrap ${
                    assignedGroup
                      ? 'bg-warm-cream text-calm-green border border-calm-green/30'
                      : 'bg-nude-pink/40 text-light-primary'
                  }`}
                >
                  {assignedGroup ? assignedGroup.label : '待媒合'}
                </span>
              </div>
              <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                {assignedGroup
                  ? `你已分配至${assignedGroup.label}${
                      assignedGroupPeers.length > 0
                        ? `（目前有 ${assignedGroupPeers.length} 位其他帳號與你同組）`
                        : ''
                    }，可隨時進入組內匿名對話或與師長一對一協調。`
                  : '填寫匿名志願調查後，系統會立即為你安排組別並開啟同組專屬匿名對話頻道。'}
              </p>
              <footer className="flex flex-wrap items-center justify-end gap-gutter-sm">
                {assignedGroup ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('midterm-survey', { backTo: 'student-home' })
                      }
                      className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change hover:bg-soft-beige cursor-pointer"
                    >
                      期中滿意度
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('anonymous-chat', {
                          channel: 'group',
                          backTo: 'student-home',
                        })
                      }
                      className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
                    >
                      <Icon name="forum" className="text-[18px]" />
                      <span>{assignedGroup.label}匿名對話</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('anonymous-chat', {
                          channel: 'teacher',
                          backTo: 'student-home',
                        })
                      }
                      className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-warm-cream text-light-on-surface border border-light-outline-variant font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change hover:bg-soft-beige cursor-pointer"
                    >
                      聯絡師長
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('sel-matching')}
                      className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
                    >
                      <Icon name="diversity_3" className="text-[18px]" />
                      <span>填寫媒合調查</span>
                    </button>
                  </>
                )}
              </footer>
            </article>
          </section>
        </main>
      </div>

      <StudentBottomNav active="student-home" />
    </MobileFrame>
  );
};
