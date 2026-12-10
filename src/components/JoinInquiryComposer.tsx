import React, { useState } from 'react';

interface JoinInquiryComposerProps {
  contactEmail: string;
}

export const JoinInquiryComposer: React.FC<JoinInquiryComposerProps> = ({
  contactEmail,
}) => {
  const [name, setName] = useState('');
  const [area, setArea] = useState('Engineering & Systems Architecture');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const subject = encodeURIComponent(
    `[PARENT Inquiry] ${area}${name.trim() ? ` — ${name.trim()}` : ''}`
  );
  const body = encodeURIComponent(
    `Name: ${name.trim() || '(Not provided)'}\nArea of Interest: ${area}\n\nNote:\n${
      message.trim() || '(Please include your background or area of inquiry.)'
    }`
  );
  const mailtoHref = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="bg-surface-elevated border border-outline rounded-sm p-6 sm:p-10 flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="text-label-sm uppercase text-accent-bronze">Direct Correspondence</span>
        <h2 className="text-headline-md text-on-surface">Prepare an introduction</h2>
        <p className="text-body-md text-on-surface-muted text-pretty">
          Compose a message below to open your email client addressed to the organization&apos;s
          configured contact address, or copy the address directly.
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
          <span className="text-label-md text-on-surface">Area of Focus</span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-outline-strong rounded-sm text-body-md text-on-surface focus:border-primary focus:outline-none"
          >
            <option>Engineering &amp; Systems Architecture</option>
            <option>Product &amp; Research</option>
            <option>Venture Collaboration</option>
            <option>General Institutional Inquiry</option>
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
        <a
          href={mailtoHref}
          className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-6 py-3 rounded-sm font-label text-label-md hover:bg-ocean-deep transition-colors duration-150"
        >
          <span>Open in Email Client</span>
        </a>

        <button
          type="button"
          onClick={handleCopyEmail}
          className="inline-flex items-center justify-center gap-2 bg-surface-elevated text-on-surface border border-outline-strong px-5 py-3 rounded-sm font-label text-label-md hover:bg-surface-tinted transition-colors duration-150"
        >
          <span>{copied ? 'Address Copied' : `Copy ${contactEmail}`}</span>
        </button>
      </div>
    </div>
  );
};
