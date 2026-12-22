import type { ReactNode } from 'react';

import { theme } from 'src/styles/constants/theme';
import { cn } from 'src/utils/cn';

type FieldLabelProps = {
  children: ReactNode;
  /**
   * Dims the label. Leave unset if an ancestor already dims the whole field
   * @default false
   */
  disabled?: boolean;
  /** @default false */
  error?: boolean;
  /**
   * Id of the labelled control. The label doesn't wrap it, so this is the only
   * thing giving the control an accessible name.
   */
  htmlFor: string;
};

/** The label above a form field, shared so inputs, selects and textareas match. */
export const FieldLabel = ({
  children,
  disabled = false,
  error = false,
  htmlFor,
}: FieldLabelProps): ReactNode => (
  <label
    className={cn(
      'mb-2 block flex-none',
      error && 'text-red-600',
      disabled && 'opacity-disabled',
    )}
    htmlFor={htmlFor}
    style={error ? undefined : { color: theme.textColorSecondary }}
  >
    {children}
  </label>
);
