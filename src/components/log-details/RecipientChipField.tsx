import {
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { isValidEmailAddress, parseEmailListInput } from '../../utils/emailValidation';

export const RECIPIENT_CHIP_FORMAT_ERROR =
  'Invalid email address format. Ensure domain includes a valid extension (e.g., name@company.com).';

const CHIP_CONTAINER_BASE =
  'flex w-full min-h-[42px] items-center gap-2 rounded border bg-white px-3 py-1.5 focus-within:ring-1';
const CHIP_CONTAINER_DEFAULT = 'border-[#C4C9D0] focus-within:border-[#0063A3] focus-within:ring-[#0063A3]';
const CHIP_CONTAINER_DANGER = 'border-[#A81E1E] focus-within:border-[#A81E1E] focus-within:ring-[#A81E1E]';

type RecipientChipFieldProps = {
  id: string;
  errorId: string;
  label: ReactNode;
  /** Committed recipients only, as a comma-separated list. The in-progress draft stays local. */
  value: string;
  onChange: (next: string) => void;
  showError: boolean;
  disabled?: boolean;
  placeholder?: string;
  inlineErrorMessage?: string;
};

function removeAddress(raw: string, address: string): string {
  return parseEmailListInput(raw)
    .filter((part) => part !== address)
    .join(', ');
}

function ValidRecipientChip({
  address,
  onRemove,
  disabled,
}: {
  address: string;
  onRemove: () => void;
  disabled?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CED4DA] bg-[#DFE3E8] px-2.5 py-1 text-xs text-gray-900">
      <span>{address}</span>
      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        className="text-gray-600 hover:text-gray-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={`Remove ${address}`}
      >
        ✕
      </button>
    </span>
  );
}

function InvalidRecipientChip({
  address,
  onRemove,
  disabled,
}: {
  address: string;
  onRemove: () => void;
  disabled?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A81E1E] bg-[#FDE7E7] px-2.5 py-1 text-xs font-medium text-[#A81E1E]">
      <span aria-hidden className="text-[11px] font-bold">
        !
      </span>
      <span>{address}</span>
      <button
        type="button"
        disabled={disabled}
        onClick={onRemove}
        className="font-bold text-[#A81E1E] hover:text-red-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={`Remove invalid recipient ${address}`}
      >
        ✕
      </button>
    </span>
  );
}

function RecipientChipInlineError({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1 flex items-center gap-1.5 text-xs font-normal text-[#A81E1E]"
    >
      <span
        aria-hidden
        className="inline-block h-3.5 w-3.5 rounded-full border border-[#A81E1E] text-center text-[10px] font-bold leading-3"
      >
        !
      </span>
      {message}
    </p>
  );
}

/**
 * Multi-recipient input. Typing stays in a plain text draft; the draft is only committed to a
 * chip on Enter, Tab, comma, semicolon, or blur. Format is validated at commit time, so an
 * invalid address appears as a red chip rather than as the user types.
 */
export function RecipientChipField({
  id,
  errorId,
  label,
  value,
  onChange,
  showError,
  disabled = false,
  placeholder = 'Add emails separated by commas',
  inlineErrorMessage = RECIPIENT_CHIP_FORMAT_ERROR,
}: RecipientChipFieldProps) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const tokens = parseEmailListInput(value);
  const hasInvalidToken = tokens.some((token) => !isValidEmailAddress(token));
  const showMessage = showError || hasInvalidToken;

  /** Appends parsed addresses from `raw` to the committed list, skipping duplicates. */
  const commit = (raw: string) => {
    const incoming = parseEmailListInput(raw).filter(
      (address, index, all) => !tokens.includes(address) && all.indexOf(address) === index,
    );
    if (incoming.length > 0) {
      onChange([...tokens, ...incoming].join(', '));
    }
  };

  const commitDraft = () => {
    commit(draft);
    setDraft('');
  };

  const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value;
    if (!/[,;]/.test(next)) {
      setDraft(next);
      return;
    }
    // Pasted or typed lists: commit every complete address before the last separator.
    const pieces = next.split(/[,;]/);
    const remainder = pieces.pop() ?? '';
    commit(pieces.join(' '));
    setDraft(remainder);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (event.key === 'Enter') {
      // With nothing pending, let Enter submit the form as usual.
      if (draft.trim() === '') return;
      event.preventDefault();
      commitDraft();
      return;
    }

    if (event.key === 'Tab') {
      // Commit but keep the default focus movement.
      if (draft.trim() !== '') commitDraft();
      return;
    }

    if (event.key === ',' || event.key === ';') {
      event.preventDefault();
      if (draft.trim() !== '') commitDraft();
      return;
    }

    if (event.key === 'Backspace' && draft === '' && tokens.length > 0) {
      // Pull the last chip back into the input so it can be edited or deleted.
      event.preventDefault();
      const last = tokens[tokens.length - 1];
      onChange(tokens.slice(0, -1).join(', '));
      setDraft(last);
    }
  };

  const handleBlur = () => {
    if (draft.trim() !== '') commitDraft();
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-gray-900">
        {label}
      </label>
      <div
        className={[
          CHIP_CONTAINER_BASE,
          showMessage ? CHIP_CONTAINER_DANGER : CHIP_CONTAINER_DEFAULT,
          disabled ? 'cursor-not-allowed opacity-60' : '',
        ].join(' ')}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {tokens.map((address) => {
            const valid = isValidEmailAddress(address);
            const remove = () => onChange(removeAddress(value, address));
            return valid ? (
              <ValidRecipientChip
                key={address}
                address={address}
                disabled={disabled}
                onRemove={remove}
              />
            ) : (
              <InvalidRecipientChip
                key={address}
                address={address}
                disabled={disabled}
                onRemove={remove}
              />
            );
          })}
          <input
            ref={inputRef}
            id={id}
            type="text"
            value={draft}
            disabled={disabled}
            placeholder={tokens.length === 0 ? placeholder : undefined}
            aria-invalid={showMessage || undefined}
            aria-describedby={showMessage ? errorId : undefined}
            onChange={handleDraftChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className="min-w-[160px] flex-1 border-0 bg-transparent p-0 text-xs text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
          />
        </div>
        <span
          className="pointer-events-none shrink-0 select-none pl-2 text-xs text-gray-500"
          aria-hidden
        >
          ▼
        </span>
      </div>
      {showMessage ? (
        <RecipientChipInlineError id={errorId} message={inlineErrorMessage} />
      ) : null}
    </div>
  );
}
