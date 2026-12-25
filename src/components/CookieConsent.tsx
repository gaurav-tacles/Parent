import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  readConsentState,
  writeConsentState,
  type CookieConsentState,
} from '@/lib/consent';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const CookieConsent: React.FC = () => {
  const [hydrated, setHydrated] = useState(false);
  const [savedState, setSavedState] = useState<CookieConsentState | null>(null);
  const [bannerVisible, setBannerVisible] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [optionalAnalytics, setOptionalAnalytics] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const dialogRef = useRef<HTMLElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const manageButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const restoreTriggerFocus = useCallback(() => {
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    window.requestAnimationFrame(() => {
      if (trigger && document.contains(trigger)) {
        trigger.focus();
      } else if (manageButtonRef.current && document.contains(manageButtonRef.current)) {
        manageButtonRef.current.focus();
      }
    });
  }, []);

  const closePreferences = useCallback(() => {
    setPreferencesOpen(false);
    if (savedState) {
      setBannerVisible(false);
    }
    restoreTriggerFocus();
  }, [savedState, restoreTriggerFocus]);

  useEffect(() => {
    const existing = readConsentState();
    setSavedState(existing);
    if (existing) {
      setOptionalAnalytics(existing.optionalAnalytics);
      setBannerVisible(false);
    } else {
      setBannerVisible(true);
    }
    setHydrated(true);

    const openPreferences = (trigger?: HTMLElement | null) => {
      if (trigger) lastTriggerRef.current = trigger;
      const current = readConsentState();
      setOptionalAnalytics(current ? current.optionalAnalytics : false);
      setPreferencesOpen(true);
      setBannerVisible(true);
    };

    const handleCustomOpen = () => {
      openPreferences(
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      );
    };

    const handleDelegatedTrigger = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest('[data-open-cookie-settings]');
      if (!button) return;
      event.preventDefault();
      openPreferences(button instanceof HTMLElement ? button : null);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleCustomOpen);
    document.addEventListener('click', handleDelegatedTrigger);

    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleCustomOpen);
      document.removeEventListener('click', handleDelegatedTrigger);
    };
  }, []);

  useEffect(() => {
    if (preferencesOpen) {
      dialogHeadingRef.current?.focus();
    }
  }, [preferencesOpen]);

  useEffect(() => {
    if (!preferencesOpen) return;

    const getFocusableElements = (): HTMLElement[] => {
      const container = dialogRef.current;
      if (!container) return [];
      return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0 && !el.hasAttribute('disabled')
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePreferences();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getFocusableElements();
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement | null;
        const container = dialogRef.current;

        if (event.shiftKey) {
          if (
            !active ||
            !container?.contains(active) ||
            active === first ||
            active === dialogHeadingRef.current
          ) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (!active || !container?.contains(active) || active === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [preferencesOpen, closePreferences]);

  const commitChoice = (enableOptional: boolean, label: string) => {
    const next = writeConsentState(enableOptional);
    setSavedState(next);
    setOptionalAnalytics(next.optionalAnalytics);
    setPreferencesOpen(false);
    setBannerVisible(false);
    setAnnouncement(label);
    restoreTriggerFocus();
  };

  if (!hydrated) {
    return null;
  }

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {bannerVisible && (
        <aside
          ref={dialogRef}
          id="cookie-consent-banner"
          role={preferencesOpen ? 'dialog' : 'region'}
          aria-modal={preferencesOpen ? true : undefined}
          aria-labelledby="cookie-consent-heading"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-lg z-50 bg-surface-elevated border border-control-border rounded-sm p-5 sm:p-6 shadow-sm"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <h2
                ref={dialogHeadingRef}
                id="cookie-consent-heading"
                tabIndex={-1}
                className="text-title-md text-on-surface focus:outline-none"
              >
                {preferencesOpen ? 'Cookie & Storage Preferences' : 'Privacy & Storage Notice'}
              </h2>
              <p className="text-body-sm text-on-surface-muted text-pretty">
                ASCEDENCY does not run advertising cookies or third-party tracking scripts. Choosing a preference saves only an essential setting locally in your browser.{' '}
                <a
                  href="/cookie-policy"
                  className="text-on-surface underline decoration-outline-strong underline-offset-4 hover:decoration-primary"
                >
                  Read Cookie Policy
                </a>
              </p>
            </div>

            {preferencesOpen && (
              <div className="border-t border-b border-outline py-3.5 flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-label-md text-on-surface">
                      Essential Browser Storage
                    </span>
                    <span className="text-body-sm text-on-surface-muted">
                      Stores only your saved consent preference locally so this banner remembers your choice.
                    </span>
                  </div>
                  <span className="text-label-sm uppercase text-ocean-deep shrink-0 pt-0.5">
                    Always Active
                  </span>
                </div>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-label-md text-on-surface">
                      Optional Analytics
                    </span>
                    <span className="text-body-sm text-on-surface-muted">
                      Not active on this site. Saving this setting only records whether future optional measurement may initialize.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={optionalAnalytics}
                    onChange={(e) => setOptionalAnalytics(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-primary shrink-0 cursor-pointer"
                  />
                </label>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {preferencesOpen ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      commitChoice(
                        optionalAnalytics,
                        `Cookie preferences saved (${optionalAnalytics ? 'essential and future optional enabled' : 'essential only'}).`
                      )
                    }
                    className="btn-square-fill min-h-11 sm:min-h-0 px-4 py-2 bg-primary text-on-primary border border-primary rounded-sm font-label text-label-md"
                  >
                    <span>Save Preferences</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => commitChoice(false, 'Optional cookies rejected. Essential storage only.')}
                    className="min-h-11 sm:min-h-0 px-4 py-2 bg-surface text-on-surface border border-control-border rounded-sm font-label text-label-md hover:bg-surface-tinted transition-colors"
                  >
                    <span>Reject Optional</span>
                  </button>
                  <button
                    type="button"
                    onClick={closePreferences}
                    className="min-h-11 sm:min-h-0 px-3 py-2 text-on-surface-muted hover:text-on-surface font-label text-label-md ml-auto"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => commitChoice(false, 'Essential storage accepted; optional cookies rejected.')}
                    className="btn-square-fill min-h-11 sm:min-h-0 px-4 py-2 bg-primary text-on-primary border border-primary rounded-sm font-label text-label-md"
                  >
                    <span>Accept Essential</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => commitChoice(true, 'Cookie preferences accepted.')}
                    className="min-h-11 sm:min-h-0 px-4 py-2 bg-surface text-on-surface border border-control-border rounded-sm font-label text-label-md hover:bg-surface-tinted transition-colors"
                  >
                    <span>Accept All</span>
                  </button>
                  <button
                    ref={manageButtonRef}
                    type="button"
                    onClick={(event) => {
                      lastTriggerRef.current = event.currentTarget;
                      setPreferencesOpen(true);
                    }}
                    className="min-h-11 sm:min-h-0 px-3 py-2 text-on-surface-muted hover:text-on-surface underline decoration-outline-strong underline-offset-4 font-label text-label-md"
                  >
                    Manage
                  </button>
                </>
              )}
            </div>
          </div>
        </aside>
      )}
    </>
  );
};
