import React, { useEffect, useState } from 'react';
import {
  getScarousCountdownState,
  SCAROUS_LAUNCH_DATE_LABEL,
  type ScarousCountdownState,
} from '@/lib/scarousCountdown';

export interface ScarousCountdownProps {
  theme?: 'dark' | 'light';
  showProductLink?: boolean;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export const ScarousCountdown: React.FC<ScarousCountdownProps> = ({
  theme = 'dark',
  showProductLink = false,
}) => {
  const [state, setState] = useState<ScarousCountdownState | null>(null);

  useEffect(() => {
    const sync = () => {
      setState(getScarousCountdownState(Date.now()));
    };
    sync();
    const intervalId = window.setInterval(sync, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const isDark = theme === 'dark';
  const boxClasses = isDark
    ? 'bg-on-footer/[0.04] border border-on-footer-muted/25 text-on-footer'
    : 'bg-surface border border-outline text-on-surface';
  const labelClasses = isDark ? 'text-on-footer-muted' : 'text-on-surface-muted';
  const accentTextClasses = isDark ? 'text-accent' : 'text-accent-bronze';
  const headingClasses = isDark ? 'text-on-footer' : 'text-on-surface';

  const units = state
    ? [
        { label: 'Days', value: padTwo(state.days) },
        { label: 'Hours', value: padTwo(state.hours) },
        { label: 'Minutes', value: padTwo(state.minutes) },
        { label: 'Seconds', value: padTwo(state.seconds) },
      ]
    : [
        { label: 'Days', value: '--' },
        { label: 'Hours', value: '--' },
        { label: 'Minutes', value: '--' },
        { label: 'Seconds', value: '--' },
      ];

  return (
    <div
      data-scarous-countdown
      data-countdown-mode={state?.mode ?? 'pending'}
      className="flex flex-col gap-4"
    >
      {(!state || state.mode === 'countdown') && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" aria-live="off">
            {units.map((unit) => (
              <div
                key={unit.label}
                className={`${boxClasses} rounded-sm px-4 py-3.5 flex flex-col gap-1`}
              >
                <span
                  data-countdown-unit={unit.label.toLowerCase()}
                  className="font-mono text-2xl sm:text-[1.75rem] leading-none font-medium tabular-nums"
                >
                  {unit.value}
                </span>
                <span className={`font-mono text-[11px] uppercase tracking-wider ${labelClasses}`}>
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <p className={`text-body-sm ${labelClasses} text-pretty`}>
            Date-based countdown targeting the start of <span className={accentTextClasses}>{SCAROUS_LAUNCH_DATE_LABEL}</span> in India Standard Time (Asia/Kolkata). No release hour has been announced, and pre-release engineering, privacy, auditing, and legal readiness checks remain in progress.
          </p>
        </>
      )}

      {state?.mode === 'launch-day' && (
        <div
          role="status"
          aria-live="polite"
          className={`${boxClasses} rounded-sm p-5 sm:p-6 flex flex-col gap-2.5`}
        >
          <span className={`font-label text-label-sm uppercase ${accentTextClasses}`}>
            Launch Day — Asia/Kolkata
          </span>
          <p className={`text-title-lg ${headingClasses}`}>
            Launch day: {SCAROUS_LAUNCH_DATE_LABEL}
          </p>
          <p className={`text-body-sm ${labelClasses} text-pretty`}>
            The announced target launch date has arrived in India Standard Time (Asia/Kolkata). Visit the official Scarous AI product page for release timing, readiness verification, and availability updates.
          </p>
          {showProductLink && (
            <div className="pt-1">
              <a
                href="/products/scarous"
                className={`font-label text-label-md underline underline-offset-4 ${headingClasses}`}
              >
                Check Scarous AI Status
              </a>
            </div>
          )}
        </div>
      )}

      {state?.mode === 'post-date' && (
        <div
          role="status"
          aria-live="polite"
          className={`${boxClasses} rounded-sm p-5 sm:p-6 flex flex-col gap-2.5`}
        >
          <span className={`font-label text-label-sm uppercase ${accentTextClasses}`}>
            Target Date Update
          </span>
          <p className={`text-title-lg ${headingClasses}`}>
            Announced launch date passed ({SCAROUS_LAUNCH_DATE_LABEL})
          </p>
          <p className={`text-body-sm ${labelClasses} text-pretty`}>
            The announced {SCAROUS_LAUNCH_DATE_LABEL} target date (Asia/Kolkata) has passed. Visit the official Scarous AI page for the latest release status.
          </p>
          {showProductLink && (
            <div className="pt-1">
              <a
                href="/products/scarous"
                className={`font-label text-label-md underline underline-offset-4 ${headingClasses}`}
              >
                View Latest Scarous AI Status
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
