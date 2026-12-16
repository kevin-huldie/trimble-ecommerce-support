import { X } from 'lucide-react';

export const PDF_DOWNLOAD_TOAST_MESSAGE = 'Email downloaded as PDF and logged to audit history.';

type PdfDownloadToastProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * Success toast for the archived snapshot PDF download. The live region stays mounted so
 * screen readers announce the message when it appears, and focus is never moved to the toast.
 */
export function PdfDownloadToast({ open, onClose }: PdfDownloadToastProps) {
  return (
    <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-[9999]">
      {open ? (
        <div className="flex w-auto max-w-md items-center gap-3 rounded-lg border border-[#2E7D32] bg-[#E5F1E3] px-4 py-3 text-xs font-semibold text-[#14321A] shadow-lg">
          <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="11" fill="#2E7D32" />
            <path
              d="M7 12.5l3.2 3.2L17 9"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-medium leading-relaxed">{PDF_DOWNLOAD_TOAST_MESSAGE}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="ml-auto flex items-center justify-center pl-3 text-[#525866] transition-colors hover:text-[#121212] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
