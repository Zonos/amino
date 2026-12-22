import type { ChangeEventHandler, InputHTMLAttributes, RefObject } from 'react';

import {
  HelpText,
  type HelpTextProps,
} from 'src/components/help-text/HelpText';
import { DateInput } from 'src/components/input/input-type/_DateInput';
import {
  FloatLabelInput,
  type FloatLabelInputProps,
} from 'src/components/input/input-type/_FloatLabelInput';
import { NumberInput } from 'src/components/input/input-type/_NumberInput';
import { PasswordInput } from 'src/components/input/input-type/_PasswordInput';
import { TimeInput } from 'src/components/input/input-type/_TimeInput';
import { theme } from 'src/styles/constants/theme';
import { cn } from 'src/utils/cn';

type InputType = {
  /** Need to pass the ref here to preserve generics, as forwardRef doesn't allow it
   * @link https://stackoverflow.com/questions/58469229/react-with-typescript-generics-while-using-react-forwardref
   */
  inputRef?: RefObject<HTMLInputElement | null>;
  /**
   * @default false
   */
  noBorder?: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  /** A value (in px) that will determine how wide the input is. If nothing is passed, it defaults to 100% */
  width?: number;
} & Omit<FloatLabelInputProps, 'onChange'> &
  HelpTextProps;

export type InputFloatingLabelProps = InputType &
  Omit<InputHTMLAttributes<HTMLInputElement>, keyof InputType>;

/**
 * Input whose label sits inside the field and floats up on focus or when it has a value.
 *
 * Floating labels are no longer part of the standard Zonos design system. Use
 * `InputSimple` by default, and only use this where a floating label is
 * specifically needed.
 *
 * @example Basic text input
 * <InputFloatingLabel
 *   label="Username"
 *   placeholder="Enter your username"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example Password input
 * <InputFloatingLabel
 *   type="password"
 *   label="Password"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example Number input
 * <InputFloatingLabel
 *   type="number"
 *   label="Age"
 *   onChange={e => setValue(e.target.valueAsNumber)}
 *   value={value}
 * />
 *
 * @example Date input
 * <InputFloatingLabel
 *   type="date"
 *   label="Birth Date"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example With help text
 * <InputFloatingLabel
 *   label="Email"
 *   helpText="We'll never share your email"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example With error state
 * <InputFloatingLabel
 *   label="Username"
 *   error={true}
 *   helpText="Username is required"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example With prefix icon
 * <InputFloatingLabel
 *   label="Search"
 *   prefix={<SearchIcon />}
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example With suffix
 * <InputFloatingLabel
 *   label="Weight"
 *   suffix="kg"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example Value prefix (for partial content)
 * <InputFloatingLabel
 *   label="Phone"
 *   valuePrefix="+1"
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example Disabled state
 * <InputFloatingLabel
 *   label="Username"
 *   disabled
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 *
 * @example Required field
 * <InputFloatingLabel
 *   label="Email"
 *   required
 *   onChange={e => setValue(e.target.value)}
 *   value={value}
 * />
 */
export const InputFloatingLabel = ({
  autoFocus,
  className,
  disabled,
  error,
  helpText,
  inputMode,
  inputRef,
  label,
  noBorder = false,
  onChange,
  onKeyDown,
  pattern,
  placeholder,
  prefix,
  readOnly,
  required,
  size = 'xl',
  style,
  suffix,
  tabIndex,
  type,
  value,
  valuePrefix,
  width,
  ...props
}: InputFloatingLabelProps) => {
  const renderInput = () => {
    switch (type) {
      case 'password':
        return (
          <PasswordInput
            ref={inputRef}
            autoFocus={autoFocus}
            disabled={disabled}
            error={error}
            inputMode={inputMode}
            label={label}
            noBorder={noBorder}
            onChange={onChange}
            onKeyDown={onKeyDown}
            pattern={pattern}
            placeholder={placeholder}
            prefix={prefix}
            readOnly={readOnly}
            required={required}
            size={size}
            suffix={suffix}
            tabIndex={tabIndex}
            value={value || ''}
            valuePrefix={valuePrefix}
            {...props}
          />
        );
      case 'date':
      case 'datetime-local':
        return (
          <DateInput
            ref={inputRef}
            autoFocus={autoFocus}
            disabled={disabled}
            error={error}
            inputMode={inputMode}
            label={label}
            noBorder={noBorder}
            onChange={onChange}
            onKeyDown={onKeyDown}
            pattern={pattern}
            placeholder={placeholder}
            prefix={prefix}
            readOnly={readOnly}
            required={required}
            size={size}
            suffix={suffix}
            tabIndex={tabIndex}
            type={type}
            value={value || ''}
            valuePrefix={valuePrefix}
            {...props}
          />
        );
      case 'number':
        return (
          <NumberInput
            ref={inputRef}
            autoFocus={autoFocus}
            disabled={disabled}
            error={error}
            inputMode={inputMode}
            label={label}
            noBorder={noBorder}
            onChange={onChange}
            onKeyDown={onKeyDown}
            pattern={pattern}
            placeholder={placeholder}
            prefix={prefix}
            readOnly={readOnly}
            required={required}
            size={size}
            suffix={suffix}
            tabIndex={tabIndex}
            value={value || ''}
            valuePrefix={valuePrefix}
            {...props}
          />
        );

      case 'time':
        return (
          <TimeInput
            ref={inputRef}
            autoFocus={autoFocus}
            disabled={disabled}
            error={error}
            inputMode={inputMode}
            label={label}
            noBorder={noBorder}
            onChange={onChange}
            onKeyDown={onKeyDown}
            pattern={pattern}
            placeholder={placeholder}
            prefix={prefix}
            readOnly={readOnly}
            required={required}
            size={size}
            suffix={suffix}
            tabIndex={tabIndex}
            value={value || ''}
            valuePrefix={valuePrefix}
            {...props}
          />
        );
      default:
        return (
          <FloatLabelInput
            ref={inputRef}
            autoFocus={autoFocus}
            className={className}
            disabled={disabled}
            error={error}
            inputMode={inputMode}
            label={label}
            noBorder={noBorder}
            onChange={onChange}
            onKeyDown={onKeyDown}
            pattern={pattern}
            placeholder={placeholder}
            prefix={prefix}
            readOnly={readOnly}
            required={required}
            size={size}
            suffix={suffix}
            tabIndex={tabIndex}
            type={type}
            value={value || ''}
            valuePrefix={valuePrefix}
            {...props}
          />
        );
    }
  };

  const getRadius = () => {
    switch (size) {
      case 'sm':
        return `${theme.radius6}`;
      case 'lg':
        return `${theme.radius10}`;
      case 'xl':
        return `${theme.radius12}`;
      case 'md':
      default:
        return `${theme.radius8}`;
    }
  };

  return (
    <div
      className={cn(
        'amino-input-wrapper relative w-(--amino-input-width)',
        disabled && ['disabled', 'opacity-disabled'],
        className,
      )}
      style={{
        '--amino-input-border-radius': getRadius(),
        '--amino-input-width': width ? `${width}px` : '100%',
        ...style,
      }}
    >
      <div
        className={cn(
          'flex flex-row items-center',
          !noBorder &&
            `border-amino rounded-[var(--amino-input-border-radius)] border
            hover:border-gray-300`,
        )}
      >
        {renderInput()}
      </div>

      <HelpText error={error} helpText={helpText} />
    </div>
  );
};
