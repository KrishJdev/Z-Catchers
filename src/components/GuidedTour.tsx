'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FoxMascot } from '@/components/FoxMascot';
import {
  computeTooltipPosition,
  getTourSpotlight,
  getTourCardHeightLimit,
  resolveStepSelector,
  type ComputedTooltipPosition,
  type GuidedTourStep,
  type RectBox,
  type SizeBox,
} from '@/lib/guidedTourSteps';

export interface GuidedTourProps {
  steps: readonly GuidedTourStep[];
  isOpen: boolean;
  currentStepIndex: number;
  targetMemberId?: string | null;
  onStepChange: (nextIndex: number) => void;
  onSkip: () => void;
  onComplete: () => void;
}

interface GuidedTourTooltipCardProps {
  activeStep: GuidedTourStep;
  safeIndex: number;
  stepCount: number;
  isFirstStep: boolean;
  isLastStep: boolean;
  position: ComputedTooltipPosition;
  viewportHeight: number;
  heightLimit?: number;
  titleId: string;
  descId: string;
  tooltipRef: React.Ref<HTMLDivElement>;
  onStepChange: (nextIndex: number) => void;
  onSkip: () => void;
  onComplete: () => void;
}

export function getTourTabWrapTarget(
  container: HTMLElement,
  activeElement: Element | null,
  focusables: readonly HTMLElement[],
  shiftKey: boolean,
): HTMLElement | null {
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (!first || !last) return null;

  if (!container.contains(activeElement) || activeElement === container) {
    return shiftKey ? last : first;
  }
  if (shiftKey && activeElement === first) return last;
  if (!shiftKey && activeElement === last) return first;
  return null;
}

export function GuidedTourTooltipCard({
  activeStep,
  safeIndex,
  stepCount,
  isFirstStep,
  isLastStep,
  position,
  viewportHeight,
  heightLimit,
  titleId,
  descId,
  tooltipRef,
  onStepChange,
  onSkip,
  onComplete,
}: GuidedTourTooltipCardProps) {
  const progressPercent = Math.round(((safeIndex + 1) / stepCount) * 100);

  return (
    <div
      ref={tooltipRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      tabIndex={-1}
      data-tour-tooltip-card="true"
      style={{
        top: position.top,
        left: position.left,
        maxHeight: heightLimit ?? Math.max(1, viewportHeight - 24),
      }}
      className="fixed z-[72] flex w-[min(22rem,calc(100vw-24px))] flex-col rounded-2xl border border-status-amber/50 bg-night-surface p-4 text-cream-primary shadow-2xl outline-none [@media(max-height:640px)]:p-3"
    >
      {/* Directional pointer caret */}
      {position.actualPlacement === 'bottom' && (
        <span
          aria-hidden="true"
          data-tour-caret="true"
          style={{ left: position.arrowOffset - 6 }}
          className="absolute -top-[7px] h-3 w-3 rotate-45 border-l border-t border-status-amber/50 bg-night-surface"
        />
      )}
      {position.actualPlacement === 'top' && (
        <span
          aria-hidden="true"
          data-tour-caret="true"
          style={{ left: position.arrowOffset - 6 }}
          className="absolute -bottom-[7px] h-3 w-3 rotate-45 border-b border-r border-status-amber/50 bg-night-surface"
        />
      )}
      {position.actualPlacement === 'right' && (
        <span
          aria-hidden="true"
          data-tour-caret="true"
          style={{ top: position.arrowOffset - 6 }}
          className="absolute -left-[7px] h-3 w-3 rotate-45 border-b border-l border-status-amber/50 bg-night-surface"
        />
      )}
      {position.actualPlacement === 'left' && (
        <span
          aria-hidden="true"
          data-tour-caret="true"
          style={{ top: position.arrowOffset - 6 }}
          className="absolute -right-[7px] h-3 w-3 rotate-45 border-r border-t border-status-amber/50 bg-night-surface"
        />
      )}

      <div
        data-tour-scroll-region="true"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {/* Header: Fox pose + Step progress + Skip action */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="shrink-0">
              <FoxMascot state={activeStep.foxState ?? 'logo'} size={32} />
            </span>
            <span className="text-xs font-semibold tabular-nums text-status-amber">
              Step {safeIndex + 1} of {stepCount}
            </span>
          </div>

          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip guided tour"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl px-2.5 text-xs font-semibold text-cream-secondary transition-colors hover:bg-night-elevated hover:text-cream-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-amber focus-visible:ring-offset-2 focus-visible:ring-offset-night-surface"
          >
            <span>Skip</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Title and feature copywriting */}
        <div className="mt-1.5 space-y-1.5">
          <h2 id={titleId} className="text-base font-bold leading-snug text-cream-primary">
            {activeStep.title}
          </h2>
          <p id={descId} className="text-sm leading-relaxed text-cream-secondary [@media(max-height:640px)]:leading-5">
            {activeStep.description}
          </p>
        </div>

        {/* Progress track */}
        <div
          className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-night-elevated"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-status-amber transition-[width] duration-200 ease-out motion-reduce:transition-none"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Footer controls remain reachable while long copy scrolls above. */}
      <div className="mt-3.5 [@media(max-height:640px)]:mt-2 flex shrink-0 items-center justify-between gap-2">
        <button
          type="button"
          disabled={isFirstStep}
          onClick={() => onStepChange(safeIndex - 1)}
          className="inline-flex min-h-[44px] min-w-[44px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-night-border bg-night-elevated px-3 text-sm font-semibold text-cream-primary transition-colors hover:bg-night-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-amber focus-visible:ring-offset-2 focus-visible:ring-offset-night-surface disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-night-elevated"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Prev</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (isLastStep) onComplete();
            else onStepChange(safeIndex + 1);
          }}
          className="inline-flex min-h-[44px] min-w-[44px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-status-amber px-3 text-sm font-bold text-night-bg transition-colors hover:bg-fox-amber focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-primary focus-visible:ring-offset-2 focus-visible:ring-offset-night-surface"
        >
          <span>{isLastStep ? 'Got it!' : 'Next'}</span>
          {!isLastStep && <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        Step {safeIndex + 1} of {stepCount}: {activeStep.title}
      </p>
    </div>
  );
}

/**
 * Interactive guided tour overlay and tooltip popover styled in the Warm Dark design system.
 * Highlights one feature at a time with a spotlight cutout, contextual Sleepy Fox pose,
 * clear title and feature copywriting, and Prev / Next / Skip controls.
 */
export function GuidedTour({
  steps,
  isOpen,
  currentStepIndex,
  targetMemberId,
  onStepChange,
  onSkip,
  onComplete,
}: GuidedTourProps) {
  const [secondaryRect, setSecondaryRect] = useState<DOMRect | null>(null);
  const titleId = useId();
  const descId = useId();
  const tooltipRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [tooltipSize, setTooltipSize] = useState<SizeBox>({ width: 352, height: 240 });
  const [viewport, setViewport] = useState<SizeBox>({ width: 1280, height: 800 });

  const safeIndex = Math.min(Math.max(0, currentStepIndex), Math.max(0, steps.length - 1));
  const activeStep = steps[safeIndex];
  const isFirstStep = safeIndex === 0;
  const isLastStep = safeIndex >= steps.length - 1;

  const measure = useCallback(() => {
    if (typeof window === 'undefined' || !activeStep) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ width: vw, height: vh });

    const selector = resolveStepSelector(activeStep, vw);
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const visibleTarget =
      candidates.find((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
      }) ?? null;

    const secondary = activeStep.secondaryTarget && document.querySelector(activeStep.secondaryTarget);
    const bounds = secondary ? secondary.getBoundingClientRect() : null;
    setSecondaryRect(bounds && bounds.width && bounds.top >= 0 && bounds.bottom < vh - 80 ? bounds : null);

    if (visibleTarget) {
      const rect = visibleTarget.getBoundingClientRect();
      setTargetRect({
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      });
    } else {
      setTargetRect(null);
    }

    if (tooltipRef.current) {
      const tRect = tooltipRef.current.getBoundingClientRect();
      if (tRect.width > 0 && tRect.height > 0) {
        setTooltipSize({ width: tRect.width, height: tRect.height });
      }
    }
  }, [activeStep]);

  // Capture the replay origin once, before any step can scroll the page.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousScroll = window.scrollY;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      window.scrollTo({ top: previousScroll, behavior: 'instant' });
    };
  }, [isOpen]);

  // Scroll the target element into comfortable view whenever the active step changes
  useEffect(() => {
    if (!isOpen || !activeStep || typeof window === 'undefined') return;

    const selector = resolveStepSelector(activeStep, window.innerWidth);
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const visibleTarget = candidates.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });

    if (visibleTarget) {
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const rect = visibleTarget.getBoundingClientRect();
      const marginTop = 84;
      const marginBottom = window.innerWidth < 768 ? 160 : 48;
      const compactRoster = window.innerHeight < 700 && window.innerWidth < 640 &&
        (activeStep.id === 'roster-buckets' || activeStep.id === 'buddy-filter' ||
          (activeStep.id === 'member-card-nag' && getComputedStyle(visibleTarget).position !== 'fixed'));
      if (compactRoster) {
        window.scrollBy({ top: rect.top - marginTop, behavior: 'instant' });
      } else if (rect.top < marginTop || rect.bottom > window.innerHeight - marginBottom) {
        visibleTarget.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
          inline: 'nearest',
        });
      }
    }

    tooltipRef.current?.querySelector('[data-tour-scroll-region]')?.scrollTo(0, 0);
    measure();
    const timer = window.setTimeout(measure, 350);
    return () => window.clearTimeout(timer);
  }, [isOpen, safeIndex, activeStep, measure, targetMemberId]);

  // Track viewport resize, scroll, and tooltip size changes while open
  useLayoutEffect(() => {
    if (!isOpen) return;
    measure();

    const handleSync = () => measure();
    window.addEventListener('resize', handleSync);
    window.addEventListener('scroll', handleSync, true);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && tooltipRef.current) {
      observer = new ResizeObserver(handleSync);
      observer.observe(tooltipRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('scroll', handleSync, true);
      observer?.disconnect();
    };
  }, [isOpen, measure, safeIndex, targetMemberId]);

  // Manage focus entry, restore on close, and handle Escape / Arrow keys
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusTimer = window.setTimeout(() => {
      tooltipRef.current?.focus({ preventScroll: true });
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (event.key === 'Escape') {
        event.preventDefault();
        onSkip();
      } else if (event.key === 'Tab' && tooltipRef.current) {
        const focusables = Array.from(
          tooltipRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible');

        if (focusables.length === 0) {
          event.preventDefault();
          return;
        }
        const wrapTarget = getTourTabWrapTarget(
          tooltipRef.current,
          document.activeElement,
          focusables,
          event.shiftKey,
        );
        if (wrapTarget) {
          event.preventDefault();
          wrapTarget.focus();
        }
      } else if (!isEditing && event.key === 'ArrowRight') {
        event.preventDefault();
        if (isLastStep) onComplete();
        else onStepChange(safeIndex + 1);
      } else if (!isEditing && event.key === 'ArrowLeft' && !isFirstStep) {
        event.preventDefault();
        onStepChange(safeIndex - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFirstStep, isLastStep, safeIndex, onStepChange, onSkip, onComplete]);

  if (!isOpen || !activeStep) return null;

  // Reserve space below the filter for the star when both fit above the tooltip.
  const showStar = secondaryRect && targetRect && secondaryRect.bottom + tooltipSize.height + 28 <= viewport.height;
  const anchor = showStar ? { ...targetRect, height: secondaryRect.bottom - targetRect.top } : targetRect;
  const heightLimit = getTourCardHeightLimit(anchor, viewport);
  const position = computeTooltipPosition(
    anchor, { ...tooltipSize, height: Math.min(tooltipSize.height, heightLimit) }, viewport, activeStep.placement ?? 'auto'
  );
  const rings = [targetRect, showStar ? secondaryRect : null]
    .map(rect => rect && getTourSpotlight(rect, viewport))
    .filter(ring => ring !== null);

  return (
    <div className="fixed inset-0 z-[70]" aria-hidden={false}>
      {/* Click shield over background so stray taps do not trigger underlying controls */}
      <div
        className="fixed inset-0 cursor-default"
        onClick={(e) => e.stopPropagation()}
        aria-hidden="true"
      />

      {/* Cut holes geometrically so extensions cannot recolor a luminance mask. */}
      <svg className="pointer-events-none fixed inset-0 h-full w-full" aria-hidden="true">
        <path fill="#120F0D" fillOpacity="0.80" fillRule="evenodd"
          d={`M0 0H${viewport.width}V${viewport.height}H0Z ${rings.map(ring => ring.path).join(' ')}`}
        />
        {rings.map(({ path }, index) => (
          <path key={index} d={path} fill="none" stroke="currentColor" strokeWidth={2} className="text-status-amber" />
        ))}
      </svg>

      <GuidedTourTooltipCard
        activeStep={activeStep}
        safeIndex={safeIndex}
        stepCount={steps.length}
        isFirstStep={isFirstStep}
        isLastStep={isLastStep}
        position={position}
        viewportHeight={viewport.height}
        heightLimit={heightLimit}
        titleId={titleId}
        descId={descId}
        tooltipRef={tooltipRef}
        onStepChange={onStepChange}
        onSkip={onSkip}
        onComplete={onComplete}
      />
    </div>
  );
}
