import React, { useEffect } from 'react';
import { Clock, SlidersHorizontal, X } from 'lucide-react';
import type { AppLanguage } from '../i18n/translations';
import { computeOverlayAnchorPosition } from '../stage/timecodePalette';
import { formatCueDurationCompact, type TimelineCue } from '../utils/timecodeEngine';

interface TimecodeLongPressMenuProps {
  cue: TimelineCue;
  anchorRect: { left: number; top: number; width: number; height: number };
  language: AppLanguage;
  onOpenDuration: (cue: TimelineCue) => void;
  onOpenInspector: (cue: TimelineCue) => void;
  onClose: () => void;
}

export const TimecodeLongPressMenu: React.FC<TimecodeLongPressMenuProps> = ({
  cue,
  anchorRect,
  language,
  onOpenDuration,
  onOpenInspector,
  onClose,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 768;
  const menuW = 196;
  const menuH = 98;
  const pos = computeOverlayAnchorPosition(anchorRect, vw, vh, menuW, menuH, 10);
  const durLabel = formatCueDurationCompact(cue.durationSec ?? 2.5);

  return (
    <div
      className="fixed inset-0 z-[120] touch-none"
      onPointerDown={(e) => {
        e.stopPropagation();
        onClose();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div
        role="menu"
        data-testid="tc-longpress-menu"
        aria-label={`Quick actions for ${cue.label}`}
        style={{ left: `${pos.left}px`, top: `${pos.top}px`, width: `${menuW}px` }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="fixed rounded-xl bg-[#141822] border border-cyan-400/50 shadow-[0_18px_48px_rgba(0,0,0,0.75)] p-2 text-slate-100 select-none"
      >
        <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-[#252c3b]">
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-slate-100 truncate leading-tight">
              {cue.label}
            </div>
            <div className="text-[9px] font-mono-tabular text-slate-400 leading-tight">
              {cue.timeSec.toFixed(2)}s · {durLabel}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss quick actions"
            className="w-6 h-6 rounded hover:bg-[#232938] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            role="menuitem"
            data-testid="tc-longpress-duration-btn"
            onClick={() => {
              onOpenDuration(cue);
              onClose();
            }}
            className="min-h-[48px] px-2 py-1.5 rounded-lg bg-[#1b2232] hover:bg-amber-500/20 border border-[#2d364a] hover:border-amber-400/70 text-slate-100 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] font-bold whitespace-nowrap">
              {language === 'ar' ? 'المدة' : 'Duration'}
            </span>
          </button>

          <button
            type="button"
            role="menuitem"
            data-testid="tc-longpress-edit-btn"
            onClick={() => {
              onOpenInspector(cue);
              onClose();
            }}
            className="min-h-[48px] px-2 py-1.5 rounded-lg bg-[#1b2232] hover:bg-cyan-500/20 border border-[#2d364a] hover:border-cyan-400/70 text-slate-100 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
          >
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] font-bold whitespace-nowrap">
              {language === 'ar' ? 'تعديل' : 'Edit FX'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
