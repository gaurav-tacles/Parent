import React, { useState } from 'react';

interface JoinInquiryComposerProps {
  contactEmail: string;
  isEmailConfigured: boolean;
}

export const JoinInquiryComposer: React.FC<JoinInquiryComposerProps> = ({
  contactEmail,
  isEmailConfigured,
}) => {
  const [name, setName] = useState('');
  const [area, setArea] = useState('Engineering & Systems');
  const [message, setMessage] = useState('');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle');

  const formattedSubject = `[PARENT Inquiry] ${area}${name.trim() ? ` — ${name.trim()}` : ''}`;
  const formattedBody = `Name: ${name.trim() || '(Not provided)'}\nArea of Interest: ${area}\n\nNote:\n${
    message.trim() || '(Please include your background or area of interest.)'
  }`;
  const fullDraft = `Subject: ${formattedSubject}\n\n${formattedBody}`;

  const mailtoHref = `mailto:${contactEmail}?subject=${encodeURIComponent(
    formattedSubject
  )}&body=${encodeURIComponent(formattedBody)}`;

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(fullDraft);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2500);
    } catch {
      setCopyStatus('manual');
    }
  };

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label="Local introduction draft composer"
      className="bg-surface-elevated border border-outline rounded-sm p-6 sm:p-10 flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <span className="text-label-sm uppercase text-accent-bronze">Local Draft Composer</span>
        <h2 className="text-headline-md text-on-surface">Prepare an introduction</h2>
        <p className="text-body-md text-on-surface-muted text-pretty">
          {isEmailConfigured
            ? 'Compose a note below to open your email client addressed to the configured contact address, or copy the draft directly.'
            : 'No backend submission or active public inbox is enabled during pre-incorporation. Use this helper to format and copy a clean introduction draft locally.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">Your Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Optional"
            className="w-full px-3.5 py-2.5 bg-surface border border-outline-strong rounded-sm text-body-md text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-label-md text-on-surface">Area of Interest</span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-outline-strong rounded-sm text-body-md text-on-surface focus:border-primary focus:outline-none"
          >
            <option>Engineering &amp; Systems</option>
            <option>Product &amp; Research</option>
            <option>Interface &amp; Typography</option>
            <option>Operational Craft</option>
            <option>General Inquiry</option>
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-label-md text-on-surface">Brief Note</span>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share what you are building, researching, or exploring..."
          className="w-full px-3.5 py-2.5 bg-surface border border-outline-strong rounded-sm text-body-md text-on-surface placeholder:text-muted focus:border-primary focus:outline-none"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        {isEmailConfigured && (
          <a
            href={mailtoHref}
            className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm font-label text-label-md hover:bg-ocean-deep transition-colors duration-150"
          >
            <span>Open in Email Client</span>
          </a>
        )}

        <button
          type="button"
          onClick={handleCopyDraft}
          className={`min-h-11 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm font-label text-label-md transition-colors duration-150 ${
            isEmailConfigured
              ? 'bg-surface-elevated text-on-surface border border-outline-strong hover:bg-surface-tinted'
              : 'bg-primary text-on-primary border border-primary hover:bg-ocean-deep hover:border-ocean-deep'
          }`}
        >
          <span>
            {copyStatus === 'copied'
              ? 'Introduction Draft Copied'
              : 'Copy Introduction Draft'}
          </span>
        </button>

        {!isEmailConfigured && (
          <span className="font-mono text-[11px] text-on-surface-muted">
            Local-only draft — not transmitted over the network
          </span>
        )}
      </div>

      <div role="status" aria-live="polite" className="text-body-sm text-on-surface-muted">
        {copyStatus === 'copied' && 'Formatted introduction draft copied to your clipboard.'}
        {copyStatus === 'manual' && (
          <div className="mt-2 p-4 bg-surface border border-outline rounded-sm flex flex-col gap-2">
            <span>Clipboard access is unavailable in this browser context. Copy the draft manually below:</span>
            <pre className="font-mono text-[12px] text-on-surface whitespace-pre-wrap select-all">
              {fullDraft}
            </pre>
          </div>
        )}
      </div>
    </form>
  );
};
