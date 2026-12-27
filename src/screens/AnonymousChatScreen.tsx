import React, { useEffect, useRef, useState } from 'react';
import { Icon, MobileFrame, StudentAvatar } from '../components/AppShell';
import { useApp } from '../context/AppContext';
import { ChatChannel, ChatMessageReply } from '../types';

export const AnonymousChatScreen: React.FC = () => {
  const {
    state,
    assignedGroup,
    assignedGroupPeers,
    chatInitialChannel,
    backTarget,
    navigate,
    sendChatMessage,
  } = useApp();
  const [channel, setChannel] = useState<ChatChannel>(chatInitialChannel);
  const [input, setInput] = useState('');
  const [replyTarget, setReplyTarget] = useState<ChatMessageReply | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const highlightTimerRef = useRef<number | null>(null);

  const isTeacherUser = state.role === 'teacher';
  const effectiveChannel: ChatChannel = isTeacherUser ? 'teacher' : channel;
  const messages =
    effectiveChannel === 'teacher' ? state.teacherMessages : state.groupMessages;
  const groupLocked = !isTeacherUser && effectiveChannel === 'group' && !assignedGroup;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, effectiveChannel]);

  useEffect(() => {
    setReplyTarget(null);
  }, [effectiveChannel]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const handleSelectReply = (target: ChatMessageReply) => {
    if (groupLocked) return;
    setReplyTarget(target);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleJumpToMessage = (messageId: string) => {
    const el = messageRefs.current[messageId];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedMsgId(messageId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedMsgId(null);
    }, 1600);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || groupLocked) return;
    sendChatMessage(
      effectiveChannel,
      input,
      isTeacherUser ? 'teacher' : 'student',
      replyTarget ?? undefined
    );
    setInput('');
    setReplyTarget(null);
  };

  const handleBack = () => {
    if (isTeacherUser) {
      navigate(
        backTarget === 'teacher-groups' ? 'teacher-groups' : 'teacher-dashboard'
      );
    } else {
      navigate(backTarget === 'anonymous-chat' ? 'student-home' : backTarget);
    }
  };

  return (
    <MobileFrame className={replyTarget ? 'pb-40' : 'pb-24'}>
      <div className="flex flex-col flex-1">
        {/* Contextual Header */}
        <header className="px-page-margin pt-gutter-xl pb-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label="返回"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-low text-light-on-surface border border-light-outline-variant transition-colors hover:bg-warm-cream cursor-pointer shrink-0"
            >
              <Icon name="arrow_back" className="text-[20px]" />
            </button>
            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-[20px] leading-[28px] font-semibold text-light-on-surface truncate">
                {effectiveChannel === 'group' && assignedGroup
                  ? `${assignedGroup.label} · 匿名交流`
                  : '匿名交流處'}
              </h1>
              <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant truncate">
                {isTeacherUser
                  ? '身分：授課師長 · 林教授'
                  : `你的代號：${state.alias}${assignedGroup ? ` · ${assignedGroup.label}` : ''}`}
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-high text-calm-green border border-light-outline-variant/60 shrink-0">
            <Icon name="visibility_off" className="text-[14px]" />
            <span className="font-label text-[11px] leading-[16px] font-medium whitespace-nowrap">
              全程匿名
            </span>
          </span>
        </header>

        {/* Main Content */}
        <main className="px-page-margin flex flex-col gap-gutter-lg flex-1">
          {/* Channel Switcher Tabs (students only; teachers can only access teacher coordination) */}
          {isTeacherUser ? (
            <div className="p-gutter-md rounded-xl bg-light-surface-container-low border border-calm-green/35 flex items-center gap-gutter-sm">
              <Icon name="shield_lock" className="text-calm-green text-[20px] shrink-0" />
              <div className="flex flex-col">
                <span className="font-label text-[13px] leading-[18px] font-semibold text-light-on-surface">
                  師長協調頻道（僅一對一匿名協調）
                </span>
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  為保護學生隱私，教師端已隱藏且無法查看「同組匿名交流」內容。
                </span>
              </div>
            </div>
          ) : (
            <div
              role="tablist"
              aria-label="匿名交流頻道切換"
              className="grid grid-cols-2 p-gutter-xs rounded-full bg-light-surface-container-high border border-light-outline-variant/40"
            >
              <button
                role="tab"
                type="button"
                aria-selected={effectiveChannel === 'teacher'}
                onClick={() => setChannel('teacher')}
                className={`min-h-11 rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors cursor-pointer ${
                  effectiveChannel === 'teacher'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                師長協調頻道
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={effectiveChannel === 'group'}
                onClick={() => setChannel('group')}
                className={`min-h-11 rounded-full font-label text-[13px] leading-[18px] font-medium transition-colors cursor-pointer ${
                  effectiveChannel === 'group'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-[0_1px_2px_rgba(32,27,20,0.06)]'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {assignedGroup ? `${assignedGroup.label}匿名交流` : '同組匿名交流'}
              </button>
            </div>
          )}

          {effectiveChannel === 'teacher' ? (
            <article className="p-gutter-md rounded-xl bg-nude-pink/40 border border-caution-amber/30 flex items-start gap-gutter-sm">
              <Icon
                name="notifications_active"
                className="text-light-primary text-[20px] shrink-0"
              />
              <p className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface text-pretty">
                系統通知：{assignedGroup?.label || '第 1 組'}期中調查出現分工協調需求，已為您開啟與授課師長的個人匿名協調。點選他人訊息即可引用回覆。
              </p>
            </article>
          ) : assignedGroup ? (
            <article className="p-gutter-md rounded-xl bg-warm-cream/60 border border-light-outline-variant/50 flex flex-col gap-gutter-sm">
              <div className="flex items-start gap-gutter-sm">
                <Icon name="diversity_3" className="text-calm-green text-[20px] shrink-0" />
                <p className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface text-pretty">
                  {assignedGroup.label}（{assignedGroup.topic}）專屬匿名交流區：僅同組成員可見，授課師長無法查看此頻道。點選他人訊息即可引用回覆。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                  同組匿名成員：
                </span>
                {assignedGroup.members.map((memberAlias) => {
                  const isSelf = memberAlias === state.alias;
                  return (
                    <span
                      key={memberAlias}
                      className={`px-gutter-sm py-0.5 rounded-full font-label text-[11px] leading-[16px] font-medium ${
                        isSelf
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant/60'
                      }`}
                    >
                      {isSelf ? `你 · ${memberAlias}` : memberAlias}
                    </span>
                  );
                })}
              </div>
              {assignedGroupPeers.length > 0 && (
                <span className="font-label text-[11px] leading-[16px] font-medium text-calm-green">
                  目前已偵測到 {assignedGroupPeers.length} 位其他已登入帳號也在本組，切換帳號或另開分頁即可即時匿名對話。
                </span>
              )}
            </article>
          ) : (
            <article className="p-gutter-xl rounded-xl bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col items-center text-center gap-gutter-md">
              <Icon name="diversity_3" className="text-light-primary text-[32px]" />
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  尚未完成組別安排
                </h2>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                  請先完成匿名志願媒合調查，系統分配組別後會自動為你開啟專屬的同組匿名交流頻道。
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('sel-matching')}
                className="inline-flex items-center justify-center gap-gutter-xs min-h-11 px-gutter-xl rounded-full bg-light-primary text-light-on-primary font-label text-[13px] leading-[18px] font-semibold hover:bg-light-primary-container cursor-pointer"
              >
                <Icon name="diversity_3" className="text-[18px]" />
                <span>前往填寫媒合調查</span>
              </button>
            </article>
          )}

          {/* Chat Thread */}
          {!groupLocked && (
            <div className="flex flex-col gap-gutter-md pb-4">
              {messages.length === 0 ? (
                <div className="p-gutter-lg rounded-xl bg-light-surface-container-low border border-dashed border-light-outline-variant text-center">
                  <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant">
                    這組目前還沒有訊息，先用你的匿名代號「{state.alias}」向組員打個招呼吧！
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = isTeacherUser
                    ? msg.senderRole === 'teacher'
                    : msg.senderAccountId
                    ? msg.senderAccountId === state.activeAccountId
                    : msg.senderRole === 'student';

                  const aliasText = msg.senderAlias || msg.senderLabel;
                  const displaySender =
                    msg.senderRole === 'teacher'
                      ? msg.senderLabel
                      : isTeacherUser
                      ? `學生 · ${aliasText}`
                      : isMine
                      ? `你 · ${aliasText}`
                      : msg.senderRole === 'peer'
                      ? msg.senderLabel
                      : `組員 · ${aliasText}`;

                  // 引用標籤僅保留匿名身分或師長頭銜，絕不暴露帳號與私密暱稱
                  const replySenderLabel =
                    msg.senderRole === 'teacher'
                      ? msg.senderLabel
                      : msg.senderRole === 'peer'
                      ? msg.senderLabel
                      : `組員 · ${aliasText}`;

                  const isBeingReplied = replyTarget?.id === msg.id;
                  const isHighlighted = highlightedMsgId === msg.id;

                  const selectThisMessage = () => {
                    handleSelectReply({
                      id: msg.id,
                      senderLabel: replySenderLabel,
                      text: msg.text,
                    });
                  };

                  return (
                    <div
                      key={msg.id}
                      ref={(el) => {
                        messageRefs.current[msg.id] = el;
                      }}
                      className={`flex flex-col gap-gutter-xs max-w-[85%] rounded-2xl transition-colors duration-300 ${
                        isMine ? 'items-end self-end' : 'items-start self-start'
                      } ${isHighlighted ? 'bg-warm-cream/90 p-1.5 -m-1.5' : ''}`}
                    >
                      <div className="flex items-center gap-gutter-xs px-gutter-xs">
                        {!isMine && msg.senderRole !== 'teacher' && (
                          <StudentAvatar
                            icon={msg.senderAvatarIcon || 'spa'}
                            image={msg.senderAvatarImage}
                            sizeClass="w-5 h-5"
                            iconClass="text-[12px]"
                            alt={displaySender}
                          />
                        )}
                        <span
                          className={`font-label text-[11px] leading-[16px] font-medium ${
                            isMine
                              ? 'text-light-on-surface-variant'
                              : msg.tone === 'calm'
                              ? 'text-calm-green'
                              : 'text-light-primary'
                          }`}
                        >
                          {displaySender}
                        </span>
                      </div>

                      <div className="flex items-end gap-gutter-xs">
                        <div
                          className={`p-gutter-lg rounded-xl flex flex-col gap-gutter-xs transition-all ${
                            isMine
                              ? 'rounded-tr-sm bg-light-primary text-light-on-primary'
                              : `rounded-tl-sm bg-light-surface-container-lowest border text-light-on-surface ${
                                  isBeingReplied
                                    ? 'border-light-primary ring-2 ring-light-primary/25'
                                    : 'border-light-outline-variant/60 hover:bg-warm-cream/40'
                                }`
                          }`}
                        >
                          {msg.replyTo && (
                            <button
                              type="button"
                              onClick={() => handleJumpToMessage(msg.replyTo!.id)}
                              aria-label={`跳轉至被回覆的訊息：${msg.replyTo.senderLabel}`}
                              className={`text-left px-gutter-sm py-1.5 rounded-lg border-l-2 flex flex-col gap-0.5 cursor-pointer transition-opacity hover:opacity-90 ${
                                isMine
                                  ? 'bg-white/15 border-white/70 text-light-on-primary'
                                  : 'bg-warm-cream/70 border-light-primary text-light-on-surface'
                              }`}
                            >
                              <span
                                className={`font-label text-[11px] leading-[14px] font-semibold ${
                                  isMine ? 'opacity-90' : 'text-light-primary'
                                }`}
                              >
                                回覆 {msg.replyTo.senderLabel}
                              </span>
                              <span
                                className={`font-body text-[12px] leading-[16px] line-clamp-2 ${
                                  isMine ? 'opacity-85' : 'text-light-on-surface-variant'
                                }`}
                              >
                                {msg.replyTo.text}
                              </span>
                            </button>
                          )}
                          {isMine ? (
                            <p className="font-body text-[14px] leading-[22px] text-pretty">
                              {msg.text}
                            </p>
                          ) : (
                            <button
                              type="button"
                              onClick={selectThisMessage}
                              aria-label={`點選回覆 ${replySenderLabel} 的訊息`}
                              title="點選此訊息即可回覆"
                              className="text-left font-body text-[14px] leading-[22px] text-pretty text-light-on-surface cursor-pointer focus:outline-none focus-visible:underline"
                            >
                              {msg.text}
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-gutter-sm px-gutter-xs">
                        <span className="font-label text-[11px] leading-[16px] font-medium text-light-on-surface-variant">
                          {msg.timeLabel}
                        </span>
                        {!isMine && (
                          <button
                            type="button"
                            onClick={selectThisMessage}
                            className={`inline-flex items-center gap-0.5 px-gutter-xs py-0.5 rounded-full font-label text-[11px] leading-[16px] font-medium transition-colors cursor-pointer ${
                              isBeingReplied
                                ? 'bg-light-primary text-light-on-primary'
                                : 'text-light-primary hover:bg-warm-cream'
                            }`}
                          >
                            <Icon name="reply" className="text-[14px]" />
                            <span>{isBeingReplied ? '回覆中' : '回覆'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </main>
      </div>

      {/* Fixed Message Composer Bar */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[402px] bg-light-surface/95 backdrop-blur-sm border-t border-light-outline-variant/50 px-page-margin py-gutter-md z-40 sm:rounded-b-[28px] flex flex-col gap-gutter-xs">
        {replyTarget && !groupLocked && (
          <div
            role="status"
            className="flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-xs rounded-xl bg-warm-cream/85 border border-light-outline-variant/60"
          >
            <div className="flex items-start gap-gutter-xs min-w-0">
              <Icon
                name="reply"
                className="text-light-primary text-[16px] shrink-0 mt-0.5"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-label text-[11px] leading-[15px] font-semibold text-light-primary truncate">
                  正在回覆 {replyTarget.senderLabel}
                </span>
                <span className="font-body text-[12px] leading-[16px] text-light-on-surface-variant truncate">
                  {replyTarget.text}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              aria-label="取消回覆"
              className="inline-flex items-center justify-center w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-soft-beige hover:text-light-on-surface cursor-pointer shrink-0"
            >
              <Icon name="close" className="text-[16px]" />
            </button>
          </div>
        )}

        <form onSubmit={handleSend} className="flex items-center gap-gutter-sm">
          <input
            ref={inputRef}
            type="text"
            value={input}
            disabled={groupLocked}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && replyTarget) {
                setReplyTarget(null);
              }
            }}
            aria-label="輸入匿名訊息"
            placeholder={
              groupLocked
                ? '請先完成媒合調查以解鎖同組對話...'
                : replyTarget
                ? `回覆「${replyTarget.senderLabel}」...`
                : isTeacherUser
                ? '以「林教授」回覆匿名協調訊息...'
                : effectiveChannel === 'teacher'
                ? '傳送匿名協調訊息給授課師長...'
                : `以「${state.alias}」在${assignedGroup?.label || '組內'}匿名發言...`
            }
            className="flex-1 min-w-0 min-h-[48px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant/70 font-body text-[14px] leading-[22px] focus:outline-none focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={groupLocked}
            aria-label="傳送訊息"
            className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-light-primary text-light-on-primary transition-colors hover:bg-light-primary-container active:scale-[0.96] shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="send" className="text-[20px]" />
          </button>
        </form>
      </div>
    </MobileFrame>
  );
};
