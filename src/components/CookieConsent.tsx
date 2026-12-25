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
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const dialogRef = useRef<HTMLElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const detailsButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const restoreTriggerFocus = useCallback(() => {
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    window.requestAnimationFrame(() => {
      if (trigger && document.contains(trigger)) {
        trigger.focus();
      } else if (detailsButtonRef.current && document.contains(detailsButtonRef.current)) {
        detailsButtonRef.current.focus();
      }
    });
  }, []);

  const closeDetails = useCallback(() => {
    setDetailsOpen(false);
    if (savedState) {
      setBannerVisible(false);
    }
    restoreTriggerFocus();
  }, [savedState, restoreTriggerFocus]);

  useEffect(() => {
    const existing = readConsentState();
    setSavedState(existing);
    setBannerVisible(!existing);
    setHydrated(true);

    const openDetails = (trigger?: HTMLElement | null) => {
      if (trigger) lastTriggerRef.current = trigger;
      setDetailsOpen(true);
      setBannerVisible(true);
    };

    const handleCustomOpen = () => {
      openDetails(
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      );
    };

    const handleDelegatedTrigger = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest('[data-open-cookie-settings]');
      if (!button) return;
      event.preventDefault();
      openDetails(button instanceof HTMLElement ? button : null);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleCustomOpen);
    document.addEventListener('click', handleDelegatedTrigger);

    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleCustomOpen);
      document.removeEventListener('click', handleDelegatedTrigger);
    };
  }, []);

  useEffect(() => {
    if (detailsOpen) {
      dialogHeadingRef.current?.focus();
    }
  }, [detailsOpen]);

  useEffect(() => {
    if (!detailsOpen) return;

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
        closeDetails();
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
  }, [detailsOpen, closeDetails]);

  const acknowledgeStorage = (label: string) => {
    const next = writeConsentState();
    setSavedState(next);
    setDetailsOpen(false);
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
          role={detailsOpen ? 'dialog' : 'region'}
          aria-modal={detailsOpen ? true : undefined}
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
                {detailsOpen ? 'Browser Storage & Cookie Notice' : 'Essential Browser Storage'}
              </h2>
              <p className="text-body-sm text-on-surface-muted text-pretty">
                ASCEDENCY does not run analytics, advertising cookies, or third-party measurement scripts. Acknowledging this notice stores only one essential local preference so this message is not repeated on every visit.{' '}
                <a
                  href="/cookie-policy"
                  className="text-on-surface underline decoration-outline-strong underline-offset-4 hover:decoration-primary"
                >
                  Read Cookie Policy
                </a>
              </p>
            </div>

            {detailsOpen && (
              <div className="border-t border-b border-outline py-3.5 flex flex-col gap-3.5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-label-md text-on-surface">
                      Essential Browser Storage
                    </span>
                    <span className="text-body-sm text-on-surface-muted">
                      Saves your notice acknowledgment locally under{' '}
                      <code className="font-mono text-[0.9em] text-on-surface">
                        ascedency_cookie_consent_v1
                      </code>{' '}
                      strictly to remember dismissal.
                    </span>
                  </div>
                  <span className="text-label-sm uppercase text-ocean-deep shrink-0 pt-0.5">
                    Active Only
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-label-md text-on-surface">
                      Analytics &amp; Optional Tracking
                    </span>
                    <span className="text-body-sm text-on-surface-muted">
                      Not implemented on this website. No analytics scripts, pixels, or third-party cookies are loaded.
                    </span>
                  </div>
                  <span className="text-label-sm uppercase text-on-surface-muted shrink-0 pt-0.5">
                    Not Used
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {detailsOpen ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      acknowledgeStorage('Essential browser storage preference saved.')
                    }
                    className="btn-square-fill min-h-11 sm:min-h-0 px-4 py-2 bg-primary text-on-primary border border-primary rounded-sm font-label text-label-md"
                  >
                    <span>Acknowledge &amp; Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeDetails}
                    className="min-h-11 sm:min-h-0 px-3 py-2 text-on-surface-muted hover:text-on-surface font-label text-label-md ml-auto"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      acknowledgeStorage('Essential browser storage preference saved.')
                    }
                    className="btn-square-fill min-h-11 sm:min-h-0 px-4 py-2 bg-primary text-on-primary border border-primary rounded-sm font-label text-label-md"
                  >
                    <span>Understood</span>
                  </button>
                  <button
                    ref={detailsButtonRef}
                    type="button"
                    onClick={(event) => {
                      lastTriggerRef.current = event.currentTarget;
                      setDetailsOpen(true);
                    }}
                    className="min-h-11 sm:min-h-0 px-3 py-2 text-on-surface-muted hover:text-on-surface underline decoration-outline-strong underline-offset-4 font-label text-label-md"
                  >
                    Storage Details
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
