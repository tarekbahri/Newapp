import React, { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, GripHorizontal, Layers, Plus } from 'lucide-react';
import type { AppLanguage } from '../i18n/translations';
import {
  CUE_PALETTE_CATEGORIES,
  getCueEnvelopeSvgPaths,
  getPaletteItemsByCategory,
  type CuePaletteItem,
  type PaletteCategoryId,
} from '../stage/timecodePalette';

interface TimecodeCuePaletteProps {
  language: AppLanguage;
  orientation: 'portrait' | 'landscape';
  collapsed: boolean;
  onToggleCollapse: () => void;
  onQuickAddItem: (item: CuePaletteItem) => void;
  onStartDragItem: (item: CuePaletteItem, pointerEvent: React.PointerEvent<HTMLElement>) => void;
}

export const TimecodeCuePalette: React.FC<TimecodeCuePaletteProps> = ({
  language,
  orientation,
  collapsed,
  onToggleCollapse,
  onQuickAddItem,
  onStartDragItem,
}) => {
  const [activeCategory, setActiveCategory] = useState<PaletteCategoryId>('laser_beams');
  const didDragRef = useRef<boolean>(false);

  const items = useMemo(() => getPaletteItemsByCategory(activeCategory), [activeCategory]);
  const isPortrait = orientation === 'portrait';

  const getCatLabel = (cat: (typeof CUE_PALETTE_CATEGORIES)[number]) =>
    language === 'ar' ? cat.labelAr : language === 'fr' ? cat.labelFr : cat.label;

  const getItemTitle = (item: CuePaletteItem) =>
    language === 'ar' ? item.titleAr : item.title;

  const renderCard = (item: CuePaletteItem) => {
    const env = getCueEnvelopeSvgPaths(item.envelope);
    const title = getItemTitle(item);
    return (
      <button
        key={item.id}
        type="button"
        data-testid={`tc-palette-item-${item.id}`}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          didDragRef.current = false;
          const startX = e.clientX;
          const startY = e.clientY;
          const onMoveCheck = (ev: PointerEvent) => {
            if (Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
              didDragRef.current = true;
              window.removeEventListener('pointermove', onMoveCheck);
            }
          };
          const onUpCheck = () => {
            window.removeEventListener('pointermove', onMoveCheck);
            window.removeEventListener('pointerup', onUpCheck);
            window.removeEventListener('pointercancel', onUpCheck);
          };
          window.addEventListener('pointermove', onMoveCheck);
          window.addEventListener('pointerup', onUpCheck);
          window.addEventListener('pointercancel', onUpCheck);
          onStartDragItem(item, e);
        }}
        onClick={() => {
          if (didDragRef.current) {
            didDragRef.current = false;
            return;
          }
          onQuickAddItem(item);
        }}
        title={`${item.shortCode} · ${title} (${item.defaultDurationSec}s) — Drag onto any track or tap to add`}
        className={`group relative rounded-md border border-[#2a3140] hover:border-cyan-400/70 bg-[#161a24] hover:bg-[#1b202d] text-left cursor-grab active:cursor-grabbing transition-colors touch-none select-none overflow-hidden flex flex-col justify-between ${
          isPortrait ? 'w-[126px] h-[62px] shrink-0 p-1.5' : 'w-full h-[64px] p-1.5'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute top-0 inset-x-0 h-[2px]"
          style={{ backgroundColor: item.color }}
        />

        <div className="flex items-center justify-between gap-1 min-w-0">
          <span
            className="font-mono-tabular text-[8.5px] font-bold px-1 py-px rounded leading-none shrink-0 text-[#0a0d12]"
            style={{ backgroundColor: item.color }}
          >
            {item.shortCode}
          </span>
          <span className="text-[9px] font-mono-tabular text-slate-400 whitespace-nowrap">
            {item.defaultDurationSec}s
          </span>
        </div>

        <div className="flex items-center justify-between gap-1 min-w-0">
          <span className="text-[10px] font-semibold text-slate-100 truncate leading-tight">
            {title}
          </span>
          <GripHorizontal className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 shrink-0" />
        </div>

        {/* Mini SVG envelope preview */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 24"
          preserveAspectRatio="none"
          className="w-full h-3 opacity-85 pointer-events-none"
        >
          <polygon points={env.fill} fill={item.color} fillOpacity="0.18" />
          <polyline
            points={env.line}
            fill="none"
            stroke={item.color}
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </button>
    );
  };

  if (isPortrait) {
    return (
      <aside
        data-testid="tc-cue-palette"
        aria-label="Cue and Effect Palette"
        className="shrink-0 bg-[#10131a] border-t border-[#252b38] flex flex-col select-none overscroll-none"
      >
        <div className="h-8 px-2 flex items-center justify-between gap-2 border-b border-[#1d222d]">
          <button
            type="button"
            data-testid="tc-palette-toggle"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-200 hover:text-cyan-300 cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>{language === 'ar' ? 'مكتبة التأثيرات' : 'Cue Palette'}</span>
            {collapsed ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>
          <span className="text-[9.5px] text-slate-500 truncate">
            {language === 'ar' ? 'اسحب إلى أي مسار أو اضغط للإضافة' : 'Drag to track or tap to add'}
          </span>
        </div>

        {!collapsed && (
          <div className="p-1.5 flex flex-col gap-1.5">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {CUE_PALETTE_CATEGORIES.map((cat) => {
                const active = cat.id === activeCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-testid={`tc-palette-cat-${cat.id}`}
                    aria-pressed={active}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`h-7 px-2.5 rounded border text-[9.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#1c2230] border-cyan-400/70 text-slate-100'
                        : 'bg-[#141821] border-[#252b38] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {getCatLabel(cat)}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 touch-pan-x">
              {items.map(renderCard)}
            </div>
          </div>
        )}
      </aside>
    );
  }

  // Landscape collapsible side dock
  return (
    <aside
      data-testid="tc-cue-palette"
      aria-label="Cue and Effect Palette"
      className={`shrink-0 bg-[#10131a] border-l border-[#252b38] flex flex-col min-h-0 select-none overscroll-none transition-[width] duration-150 ${
        collapsed ? 'w-9' : 'w-[244px] xl:w-[268px]'
      }`}
    >
      {collapsed ? (
        <button
          type="button"
          data-testid="tc-palette-toggle"
          onClick={onToggleCollapse}
          aria-expanded={false}
          title="Expand Cue Palette"
          aria-label="Expand Cue Palette"
          className="h-full w-full flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-cyan-300 hover:bg-[#151a24] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span
            className="text-[9.5px] font-bold uppercase tracking-widest whitespace-nowrap"
            style={{ writingMode: 'vertical-rl' }}
          >
            Palette
          </span>
        </button>
      ) : (
        <>
          <div className="h-8 px-2.5 flex items-center justify-between gap-2 border-b border-[#1d222d] shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-200 truncate">
                {language === 'ar' ? 'مكتبة التأثيرات' : 'Cue Palette'}
              </span>
            </div>
            <button
              type="button"
              data-testid="tc-palette-toggle"
              onClick={onToggleCollapse}
              aria-expanded={true}
              aria-label="Collapse Cue Palette"
              className="w-6 h-6 rounded hover:bg-[#1b2130] text-slate-400 hover:text-slate-100 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-1.5 border-b border-[#1d222d] grid grid-cols-2 gap-1 shrink-0">
            {CUE_PALETTE_CATEGORIES.map((cat) => {
              const active = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`tc-palette-cat-${cat.id}`}
                  aria-pressed={active}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`h-7 px-1.5 rounded border text-[9.5px] font-bold truncate cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1c2230] border-cyan-400/70 text-slate-100'
                      : 'bg-[#141821] border-[#252b38] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {getCatLabel(cat)}
                </button>
              );
            })}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto console-scroll p-1.5 flex flex-col gap-1.5">
            {items.map(renderCard)}
            <div className="mt-1 px-2 py-1.5 rounded border border-dashed border-[#252c3a] text-[9.5px] text-slate-500 flex items-center gap-1.5">
              <Plus className="w-3 h-3 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'اسحب أي تأثير فوق مسار لإسقاطه على الشبكة.'
                  : 'Drag any cue onto a track lane to snap-drop.'}
              </span>
            </div>
          </div>
        </>
      )}
    </aside>
  );
};
