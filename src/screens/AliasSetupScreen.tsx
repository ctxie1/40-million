import React, { useRef, useState } from 'react';
import { Icon, MobileFrame, StudentAvatar } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { ALIAS_CHIPS, ALIAS_RANDOM_POOL, AVATAR_OPTIONS } from '../data/seedData';
import { AvatarIconId, CustomAvatarItem } from '../types';
import { MAX_CUSTOM_AVATARS, processAvatarFile } from '../utils/avatarImage';

export const AliasSetupScreen: React.FC = () => {
  const { state, navigate, saveAlias, showReceived } = useApp();
  const isEditing = state.hasOnboarded;

  const [studentName, setStudentName] = useState(state.studentName || '');
  const [selectedIcon, setSelectedIcon] = useState<AvatarIconId>(state.avatarIcon || 'spa');
  const [selectedImage, setSelectedImage] = useState<string | null>(state.avatarImage ?? null);
  const [customAvatars, setCustomAvatars] = useState<CustomAvatarItem[]>(
    state.customAvatars || []
  );
  const [alias, setAlias] = useState(
    state.hasOnboarded ? state.alias : '奶油小羊 #04'
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleRandomize = () => {
    const candidates = ALIAS_RANDOM_POOL.filter((item) => item !== alias);
    const pool = candidates.length > 0 ? candidates : ALIAS_RANDOM_POOL;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setAlias(next);
  };

  const handleOpenAlbum = () => {
    setUploadError(null);
    if (customAvatars.length >= MAX_CUSTOM_AVATARS) {
      setUploadError(`自訂圖示最多可保留 ${MAX_CUSTOM_AVATARS} 張，請先刪除不需要的頭像。`);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // 清空 input 值，確保使用者可以重複選取同一張圖片
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setIsProcessing(true);
    try {
      const dataUrl = await processAvatarFile(file);
      const nextItem: CustomAvatarItem = {
        id: 'ca-' + Date.now(),
        label: `相簿 ${customAvatars.length + 1}`,
        dataUrl,
      };
      setCustomAvatars((prev) => [...prev, nextItem]);
      setSelectedImage(dataUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : '圖片處理失敗，請改選其他照片。'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveCustomAvatar = (item: CustomAvatarItem) => {
    setCustomAvatars((prev) => prev.filter((a) => a.id !== item.id));
    if (selectedImage === item.dataUrl) {
      setSelectedImage(null);
    }
    setUploadError(null);
  };

  const selectedIconLabel =
    AVATAR_OPTIONS.find((opt) => opt.id === selectedIcon)?.label || '暖葉';

  return (
    <MobileFrame className="pb-28">
      <div>
        {/* Onboarding / Profile Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => navigate(isEditing ? 'student-home' : 'role-login')}
              aria-label={isEditing ? '返回學生首頁' : '返回登入頁'}
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col">
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                {isEditing ? '個人化設定 · 隨時可更改' : '首次登入設定 · 步驟 1 / 1'}
              </span>
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface">
                {isEditing ? '暱稱、頭像與匿名代號' : '設定暱稱與匿名代號'}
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
          <section aria-label="個人化設定說明" className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface text-balance">
              打造專屬於你的安心身分
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
              你可以自由設定首頁招呼暱稱、挑選可愛圖示或從相簿新增頭像；同學只會看到你的匿名代號與頭像。
            </p>
          </section>

          {/* Live Alias Preview Card */}
          <section aria-label="名片預覽">
            <article className="w-full p-gutter-xl rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex items-center gap-gutter-lg">
              <StudentAvatar
                icon={selectedIcon}
                image={selectedImage}
                sizeClass="w-16 h-16"
                iconClass="text-[30px]"
                className="bg-light-surface-container-lowest border border-light-outline-variant/60"
                alt="預覽頭像"
              />
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-primary">
                  同學看到的你
                </span>
                <p className="font-title text-[18px] leading-[26px] font-semibold text-light-on-surface truncate">
                  {alias.trim() || '匿名小夥伴'}
                </p>
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant truncate">
                  首頁暱稱：{studentName.trim() || '同學'} · 僅自己可見
                </span>
              </div>
            </article>
          </section>

          {/* Step 1: Personal Nickname */}
          <section aria-label="設定個人暱稱" className="flex flex-col gap-gutter-sm">
            <label
              htmlFor="student-nickname-input"
              className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
            >
              1. 你的個人暱稱（僅首頁顯示）
            </label>
            <input
              id="student-nickname-input"
              type="text"
              maxLength={20}
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="例如：晴天、阿凱、小雨"
              className="w-full min-h-[48px] px-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[16px] leading-[24px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary"
            />
            <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
              學生端首頁會用這個名字向你打招呼（未填寫時顯示「同學」）。
            </span>
          </section>

          {/* Step 2: Avatar Icon Picker + Album Upload */}
          <section aria-label="挑選柔和頭像或從相簿新增" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                2. 挑選代表圖示
              </h3>
              <button
                type="button"
                onClick={handleOpenAlbum}
                disabled={isProcessing}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-[11px] leading-[16px] font-medium hover:bg-light-primary-container disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Icon name="add_photo_alternate" className="text-[16px]" />
                <span>{isProcessing ? '處理中...' : '從相簿新增'}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                aria-label="從相簿選擇頭像圖片"
              />
            </div>

            {uploadError && (
              <p
                role="alert"
                className="px-gutter-md py-gutter-sm rounded-lg bg-light-error-container text-light-on-error-container font-label text-[12px] leading-[18px] font-medium"
              >
                {uploadError}
              </p>
            )}

            {/* Custom Uploaded Avatars */}
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                  我的自訂圖示（相簿上傳）
                </span>
                <span className="font-mono text-[11px] leading-[16px] font-medium text-light-on-surface-variant tabular-nums">
                  {customAvatars.length} / {MAX_CUSTOM_AVATARS}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleOpenAlbum}
                  disabled={isProcessing}
                  className="min-h-[72px] p-gutter-xs rounded-xl border border-dashed border-light-primary/60 bg-light-surface-container-low text-light-primary flex flex-col items-center justify-center gap-gutter-xs transition-colors hover:bg-warm-cream disabled:opacity-60 cursor-pointer"
                >
                  <Icon name="photo_library" className="text-[22px]" />
                  <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
                    開啟相簿
                  </span>
                </button>

                {customAvatars.map((item) => {
                  const active = selectedImage === item.dataUrl;
                  return (
                    <div key={item.id} className="relative">
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedImage(item.dataUrl)}
                        className={`w-full min-h-[72px] p-gutter-xs rounded-xl border flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change cursor-pointer ${
                          active
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-warm-cream'
                        }`}
                      >
                        <img
                          src={item.dataUrl}
                          alt={item.label}
                          className="w-9 h-9 rounded-full object-cover border border-light-outline-variant/50 bg-light-surface-container-lowest"
                        />
                        <span className="font-label text-[11px] leading-[16px] font-medium truncate max-w-full">
                          {item.label}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomAvatar(item)}
                        aria-label={`刪除${item.label}`}
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant flex items-center justify-center hover:bg-light-error-container hover:text-light-on-error-container hover:border-light-error/40 cursor-pointer shadow-sm"
                      >
                        <Icon name="close" className="text-[14px]" />
                      </button>
                    </div>
                  );
                })}
              </div>
              {customAvatars.length === 0 && (
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  點擊「開啟相簿」即可挑選照片並自動裁切壓縮成專屬圓形頭像。
                </span>
              )}
            </div>

            {/* Preset Icons Grid (16 options) */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-[12px] leading-[16px] font-medium text-light-on-surface-variant">
                內建柔和圖示（{AVATAR_OPTIONS.length} 款）
              </span>
              <div className="grid grid-cols-4 gap-gutter-sm">
                {AVATAR_OPTIONS.map((opt) => {
                  const active = !selectedImage && selectedIcon === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelectedIcon(opt.id);
                        setSelectedImage(null);
                      }}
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
                      <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Step 3: Alias Input + Randomizer */}
          <section aria-label="輸入或隨機產生匿名代號" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label
                htmlFor="alias-input"
                className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface"
              >
                3. 你的匿名代號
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
              maxLength={24}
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
                自訂相簿頭像僅儲存在你的裝置瀏覽器，不會上傳至外部伺服器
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
            const finalNickname = studentName.trim();
            saveAlias(finalAlias, selectedIcon, {
              studentName: finalNickname,
              avatarImage: selectedImage,
              customAvatars,
            });
            showReceived({
              sourceLabel: isEditing ? '更新個人化設定' : '設定暱稱與匿名代號',
              message: '你的暱稱、頭像與匿名代號已儲存完成，之後媒合與任務認領都會使用這份安心設定。',
              summaryLines: [
                `首頁暱稱：${finalNickname || '同學'}`,
                `匿名代號：${finalAlias}`,
                `代表頭像：${selectedImage ? '自訂相簿頭像' : selectedIconLabel}`,
              ],
              primaryAction: {
                label: '進入安心首頁',
                target: 'student-home',
                icon: 'home',
              },
            });
          }}
          className="w-full inline-flex items-center justify-center min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-[15px] leading-[20px] font-semibold transition-colors duration-state-change hover:bg-light-primary-container active:scale-[0.98] cursor-pointer"
        >
          儲存設定並進入首頁
        </button>
      </div>
    </MobileFrame>
  );
};
