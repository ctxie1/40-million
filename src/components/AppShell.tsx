import React from 'react';
import { ScreenId } from '../types';
import { useApp } from '../context/AppContext';

export const Icon: React.FC<{
  name: string;
  filled?: boolean;
  className?: string;
}> = ({ name, filled = false, className = '' }) => (
  <span
    className={`material-symbols-outlined ${filled ? 'material-symbols-filled' : ''} ${className}`}
    aria-hidden="true"
  >
    {name}
  </span>
);

export const StudentAvatar: React.FC<{
  icon: string;
  image?: string | null;
  sizeClass?: string;
  iconClass?: string;
  className?: string;
  alt?: string;
}> = ({
  icon,
  image,
  sizeClass = 'w-8 h-8',
  iconClass = 'text-[18px]',
  className = '',
  alt = '學生頭像',
}) => {
  if (image) {
    return (
      <span
        className={`inline-flex items-center justify-center ${sizeClass} rounded-full overflow-hidden border border-light-outline-variant/60 bg-warm-cream shrink-0 ${className}`}
      >
        <img src={image} alt={alt} className="w-full h-full object-cover" />
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center justify-center ${sizeClass} rounded-full bg-warm-cream text-light-primary shrink-0 ${className}`}
    >
      <Icon name={icon || 'spa'} className={iconClass} />
    </span>
  );
};

export const MobileFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className="min-h-screen w-full sm:py-6 flex justify-center bg-[#F4EAE0] max-sm:bg-light-surface">
    <div
      className={`min-h-screen sm:min-h-[calc(100vh-48px)] w-full max-w-[402px] bg-light-surface sm:rounded-[28px] sm:border sm:border-light-outline-variant/50 sm:shadow-[0_12px_40px_-18px_rgba(96,69,50,0.18)] flex flex-col justify-between relative overflow-x-clip ${className}`}
    >
      {children}
    </div>
  </div>
);

export const StudentBottomNav: React.FC<{ active: ScreenId }> = ({ active }) => {
  const { navigate } = useApp();
  const items: { id: ScreenId; icon: string; label: string }[] = [
    { id: 'student-home', icon: 'home', label: '首頁' },
    { id: 'anxiety-insights', icon: 'insights', label: '趨勢剖析' },
    { id: 'sel-matching', icon: 'diversity_3', label: '匿名媒合' },
    { id: 'task-board', icon: 'checklist', label: '任務板' },
  ];

  return (
    <nav
      aria-label="主要導航"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[402px] bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant/60 px-gutter-md py-gutter-sm z-40 sm:rounded-b-[28px]"
    >
      <div className="grid grid-cols-4 gap-gutter-xs">
        {items.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center py-gutter-xs rounded-lg transition-colors duration-state-change cursor-pointer ${
                isActive
                  ? 'text-light-primary bg-warm-cream/70'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
              }`}
            >
              <Icon name={item.icon} filled={isActive} className="text-[22px]" />
              <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const TeacherHeaderAndTabs: React.FC<{
  title: string;
  active: 'teacher-dashboard' | 'teacher-groups' | 'teacher-publish';
}> = ({ title, active }) => {
  const { navigate, state } = useApp();
  const tabs: { id: 'teacher-dashboard' | 'teacher-groups' | 'teacher-publish'; label: string }[] = [
    { id: 'teacher-dashboard', label: 'SEL 報告' },
    { id: 'teacher-groups', label: '分組名單' },
    { id: 'teacher-publish', label: '課堂發布' },
  ];

  return (
    <>
      <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <button
            type="button"
            onClick={() => navigate('role-login')}
            className="flex items-center gap-gutter-sm hover:opacity-80 text-left cursor-pointer"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-warm-cream text-light-primary shrink-0">
              <Icon name="school" className="text-[18px]" />
            </span>
            <span className="font-label text-[13px] leading-[18px] font-medium text-light-on-surface-variant whitespace-nowrap">
              輕合 CoCalm · 切換身分
            </span>
          </button>
          <h1 className="font-headline text-[24px] leading-[32px] font-bold tracking-[-0.2px] text-light-on-surface">
            {title}
          </h1>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-light-on-surface-variant border border-light-outline-variant/60 shrink-0">
          <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
            {state.courseSettings.courseName} · {state.courseSettings.studentCount} 人
          </span>
        </span>
      </header>

      <div className="px-page-margin pb-section">
        <nav
          aria-label="教師端檢視模式"
          className="grid grid-cols-3 p-gutter-xs rounded-full bg-light-surface-container-high border border-light-outline-variant/40"
        >
          {tabs.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center justify-center min-h-11 rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
};
