import React, { useState } from 'react';
import { Icon, MobileFrame, StudentAvatar } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export const RoleLoginScreen: React.FC = () => {
  const { state, loginAs, savedStudentAccounts, switchStudentAccount } = useApp();
  const [role, setRole] = useState<UserRole>('student');
  const [nickname, setNickname] = useState('');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);

  const isStudent = role === 'student';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAs(role, isStudent ? nickname : undefined, isStudent ? account : undefined);
  };

  return (
    <MobileFrame className="justify-center px-page-margin py-gutter-xl gap-section">
      {/* Brand Header */}
      <header className="flex flex-col items-center text-center gap-gutter-sm">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-warm-cream text-light-primary border border-light-outline-variant/50">
          <Icon name="spa" className="text-[28px]" />
        </span>
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-display text-[28px] leading-[36px] tracking-[-0.25px] font-bold text-light-on-surface">
            輕合 CoCalm
          </h1>
          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
            無痛分組，安心合作 · 請選擇你的身分登入
          </p>
        </div>
      </header>

      {/* Role Selector Cards */}
      <section aria-label="選擇登入身分" className="flex flex-col gap-gutter-sm">
        <div className="grid grid-cols-2 gap-gutter-sm" role="tablist" aria-label="登入身分切換">
          <button
            role="tab"
            aria-selected={isStudent}
            type="button"
            onClick={() => setRole('student')}
            className={`p-gutter-lg rounded-xl border flex flex-col items-start gap-gutter-sm text-left transition-colors duration-state-change cursor-pointer ${
              isStudent
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
            }`}
          >
            <Icon
              name="person"
              className={`text-[24px] ${isStudent ? '' : 'text-light-primary'}`}
            />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-[16px] leading-[24px] font-semibold">
                我是學生
              </span>
              <span
                className={`font-label text-[11px] leading-[16px] font-medium ${
                  isStudent ? 'opacity-90' : 'text-light-on-surface-variant'
                }`}
              >
                焦慮紀錄 · 匿名媒合
              </span>
            </div>
          </button>

          <button
            role="tab"
            aria-selected={!isStudent}
            type="button"
            onClick={() => setRole('teacher')}
            className={`p-gutter-lg rounded-xl border flex flex-col items-start gap-gutter-sm text-left transition-colors duration-state-change cursor-pointer ${
              !isStudent
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
            }`}
          >
            <Icon
              name="school"
              className={`text-[24px] ${!isStudent ? '' : 'text-light-primary'}`}
            />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-[16px] leading-[24px] font-semibold">
                我是師長
              </span>
              <span
                className={`font-label text-[11px] leading-[16px] font-medium ${
                  !isStudent ? 'opacity-90' : 'text-light-on-surface-variant'
                }`}
              >
                班級報告 · 發布分組
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Login Form Card */}
      <main>
        <article className="p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-gutter-lg">
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
            {/* Student Nickname Input */}
            {isStudent && (
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="nickname-input"
                  className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
                >
                  你的暱稱（選填）
                </label>
                <input
                  id="nickname-input"
                  type="text"
                  maxLength={20}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="例如：晴天、阿凱、小雨（進入後也可修改）"
                  className="w-full min-h-[48px] px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  僅用於你個人首頁的招呼顯示，不會透露給其他同學。
                </span>
              </div>
            )}

            {/* Account Input */}
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="account-input"
                className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
              >
                {isStudent ? '學校信箱或學號' : '教師帳號或教職員信箱'}
              </label>
              <input
                id="account-input"
                type="text"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder={
                  isStudent ? '例如：b11202018@ntu.edu.tw' : '例如：prof.lin@ntu.edu.tw'
                }
                className="w-full min-h-[48px] px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
              />
            </div>

            {/* Password Input */}
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password-input"
                  className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
                >
                  密碼
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice((prev) => !prev)}
                  className="font-label text-[11px] leading-[16px] font-medium text-light-primary hover:underline cursor-pointer"
                >
                  忘記密碼？
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  id="password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="請輸入密碼"
                  className="w-full min-h-[48px] pl-gutter-lg pr-12 py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="顯示或隱藏密碼"
                  className="absolute right-2 inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-warm-cream cursor-pointer"
                >
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} className="text-[20px]" />
                </button>
              </div>
              {forgotNotice && (
                <p className="font-label text-[11px] leading-[16px] text-calm-green pt-gutter-xs">
                  本系統支援免密碼體驗，直接點擊下方登入或學校 SSO 即可進入。
                </p>
              )}
            </div>

            {/* Privacy Note */}
            <div className="p-gutter-md rounded-lg bg-warm-cream/70 border border-light-outline-variant/40 flex items-center gap-gutter-sm">
              <Icon name="shield_lock" className="text-calm-green text-[18px] shrink-0" />
              <p className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant text-pretty">
                {isStudent
                  ? '你的焦慮紀錄與匿名志願僅自己或去識別化後可見。'
                  : '登入後可檢視班級 SEL 報告、核准緩衝與發布分組規範。'}
              </p>
            </div>

            {/* Primary Login CTA */}
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
            >
              {isStudent ? '以學生身分登入' : '以師長身分登入'}
            </button>
          </form>

          {/* SSO Alternative */}
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant/40">
            <button
              type="button"
              onClick={() =>
                loginAs(role, isStudent ? nickname : undefined, isStudent ? account : undefined)
              }
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[48px] px-gutter-xl py-gutter-md rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change hover:bg-warm-cream cursor-pointer"
            >
              <Icon name="verified_user" className="text-[18px] text-light-primary" />
              <span>
                {isStudent ? '使用學校單一入口網（SSO）登入' : '使用教職員入口網（SSO）登入'}
              </span>
            </button>
          </div>

          {/* Quick switch between locally stored student accounts */}
          {isStudent && savedStudentAccounts.length > 0 && (
            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant/40">
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                本機已登入過的學生帳號（點擊快速切換，也可另開分頁同時對話）
              </span>
              <div className="flex flex-col gap-gutter-xs">
                {savedStudentAccounts.map((acc) => {
                  const grp = acc.assignedGroupId
                    ? state.groups.find((g) => g.id === acc.assignedGroupId)
                    : null;
                  return (
                    <button
                      key={acc.accountId}
                      type="button"
                      onClick={() => switchStudentAccount(acc.accountId)}
                      className="w-full p-gutter-sm rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/70 flex items-center justify-between gap-gutter-sm text-left hover:bg-warm-cream transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-gutter-sm min-w-0">
                        <StudentAvatar
                          icon={acc.avatarIcon}
                          image={acc.avatarImage}
                          sizeClass="w-8 h-8"
                          iconClass="text-[16px]"
                          alt={acc.alias}
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="font-label text-[13px] leading-[18px] font-semibold text-light-on-surface truncate">
                            {acc.studentName || acc.alias}
                            <span className="font-normal text-light-on-surface-variant">
                              {' '}· {acc.alias}
                            </span>
                          </span>
                          <span className="font-label text-[11px] leading-[16px] text-light-on-surface-variant truncate">
                            {acc.accountId}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`px-gutter-sm py-0.5 rounded-full font-label text-[11px] leading-[16px] font-medium shrink-0 whitespace-nowrap ${
                          grp
                            ? 'bg-warm-cream text-calm-green border border-calm-green/30'
                            : 'bg-light-surface-container-high text-light-on-surface-variant'
                        }`}
                      >
                        {grp ? grp.label : '未分組'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </article>
      </main>
    </MobileFrame>
  );
};
