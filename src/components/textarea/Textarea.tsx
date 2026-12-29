import {
  forwardRef,
  type ReactNode,
  type TextareaHTMLAttributes,
  useId,
  useRef,
} from 'react';

import { FieldLabel } from 'src/components/__amino__/FieldLabel';
import { Flex } from 'src/components/flex/Flex';
import { HelpText } from 'src/components/help-text/HelpText';
import { cn } from 'src/utils/cn';
import { useHeightAdjustTextarea } from 'src/utils/hooks/useHeightAdjustTextarea';

type TextareaAdjustableHeightType = {
  /**
   * If set to true, the textarea will not expand to fit the content
   * @default false
   */
  disableExpand?: boolean;
  /**
   * Max rows that the textarea can expand to when disableExpand is not set
   * @default 20
   */
  maxRows?: number;
};

type TextareaType = {
  /**
   * Actions to be displayed in a footer within the textarea
   */
  actions?: ReactNode;
  /**
   * Sets the error state styling with red border
   * @default false
   */
  error?: boolean;
  /**
   * Help text to be displayed below the textarea
   */
  helpText?: ReactNode;
  /**
   * Label text to be displayed above the textarea
   */
  label?: ReactNode;
  /**
   * A value (in px) that will determine how wide the input is
   * @default 100%
   */
  width?: number;
} & TextareaAdjustableHeightType;

export type TextareaProps = TextareaType &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children'>;

/**
 * Textarea component provides a multi-line text input field with support for labels,
 * help text, error states, and auto-expanding height.
 *
 * @example Basic usage
 * ```tsx
 * const [value, setValue] = useState('');
 *
 * <Textarea
 *   label="Description"
 *   placeholder="Enter description..."
 *   value={value}
 *   onChange={e => setValue(e.target.value)}
 * />
 * ```
 *
 * @example With error state and help text
 * ```tsx
 * <Textarea
 *   label="Description"
 *   placeholder="Enter description..."
 *   value={value}
 *   onChange={handleChange}
 *   error={!value.trim() && isSubmitted}
 *   helpText="This field is required"
 * />
 * ```
 *
 * @example With custom width and actions
 * ```tsx
 * <Textarea
 *   label="Comments"
 *   width={500}
 *   value={comments}
 *   onChange={handleCommentsChange}
 *   actions={
 *     <Flex>
 *       <Button onClick={handleClear}>Clear</Button>
 *       <Button variant="primary" onClick={handleSave}>Save</Button>
 *     </Flex>
 *   }
 * />
 * ```
 *
 * @example With disabled expand and maximum rows
 * ```tsx
 * <Textarea
 *   label="Limited Input"
 *   value={value}
 *   onChange={handleChange}
 *   disableExpand={false}
 *   maxRows={5}
 * />
 * ```
 *
 * @example Disabled state
 * ```tsx
 * <Textarea
 *   label="Read-only Content"
 *   value="This content cannot be edited"
 *   disabled={true}
 * />
 * ```
 *
 * @example With form integration
 * ```tsx
 * <form onSubmit={handleSubmit}>
 *   <Textarea
 *     label="Cover Letter"
 *     name="coverLetter"
 *     value={formData.coverLetter}
 *     onChange={e => setFormData({...formData, coverLetter: e.target.value})}
 *     required
 *   />
 *   <Button type="submit">Submit</Button>
 * </form>
 * ```
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      actions,
      className,
      disabled,
      disableExpand,
      error,
      helpText,
      id: idProp,
      label,
      maxRows,
      rows,
      style,
      value,
      width,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = idProp || generatedId;
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const actionsRef = useRef<HTMLDivElement | null>(null);

    useHeightAdjustTextarea({
      maxRows,
      ref: textareaRef,
      shouldExpand: !disableExpand,
      textareaValue: value?.toString() || '',
    });

    return (
      <Flex
        flexDirection="column"
        gap={4}
        justifyContent="space-between"
        style={{ width: width || '100%', ...style }}
      >
        <div className="w-full">
          {label && (
            <FieldLabel disabled={disabled} error={error} htmlFor={id}>
              {label}
            </FieldLabel>
          )}
          <div
            className={cn(
              `amino-input-wrapper relative w-full overflow-hidden
              rounded-[12px] border p-0`,
              error ? 'shadow-glow-error border-transparent' : 'border-amino',
              disabled && [
                '*:cursor-not-allowed',
                '[&_.fields]:opacity-disabled',
                '[&_.styledTextarea]:select-none',
              ],
              className,
            )}
          >
            <textarea
              ref={node => {
                if (ref && typeof ref === 'function') {
                  ref(node);
                } else if (ref) {
                  ref.current = node;
                }
                textareaRef.current = node;
              }}
              className={cn(
                `text-amino-base bg-amino-input box-border block w-full
                flex-grow resize-none border-0 px-4 py-2 leading-normal
                font-medium outline-none`,
                // Min-heights replicate the pre-Tailwind cascade: the global
                // reset's `textarea:not([rows]) { min-height: 10em }` beat the
                // module's 50px, except with actions where 5em won.
                rows
                  ? 'min-h-[50px]'
                  : actions
                    ? 'min-h-[5em]'
                    : 'min-h-[10em]',
                `placeholder:font-normal placeholder:text-gray-400
                placeholder:opacity-60 placeholder:transition-all
                placeholder:duration-300 placeholder:ease-in-out`,
                'focus:outline-none',
              )}
              {...props}
              disabled={disabled}
              id={id}
              rows={rows}
              value={value}
            />

            {actions && (
              <div
                ref={actionsRef}
                className="bg-page flex items-center justify-end px-4 py-4"
              >
                <Flex alignItems="center" fullHeight justifyContent="flex-end">
                  {actions}
                </Flex>
              </div>
            )}
          </div>
        </div>

        <HelpText error={error} helpText={helpText} withoutMargin />
      </Flex>
    );
  },
);
