import {
  type CSSProperties,
  type ReactNode,
  useId,
  useMemo,
  useRef,
} from 'react';
import { useInView } from 'react-intersection-observer';
import type {
  ClearIndicatorProps,
  ControlProps,
  DropdownIndicatorProps,
  GroupBase,
  MultiValueGenericProps,
  MultiValueRemoveProps,
  OptionProps,
  Props,
  SelectComponentsConfig,
  SelectInstance,
  StylesConfig,
} from 'react-select';
import ReactSelect, { components as RScomponents } from 'react-select';

import { FieldLabel } from 'src/components/__amino__/FieldLabel';
import { Checkbox } from 'src/components/checkbox/Checkbox';
import {
  HelpText,
  type HelpTextProps,
} from 'src/components/help-text/HelpText';
import { CheckmarkIcon } from 'src/icons/CheckmarkIcon';
import { DoubleChevronIcon } from 'src/icons/DoubleChevronIcon';
import { RemoveCircleIcon } from 'src/icons/RemoveCircleIcon';
import { RemoveIcon } from 'src/icons/RemoveIcon';
import { theme } from 'src/styles/constants/theme';
import type { BaseProps } from 'src/types/BaseProps';
import type { SelectOption, SelectValue } from 'src/types/SelectOption';
import type { Size } from 'src/types/Size';
import { cn } from 'src/utils/cn';
import { getNodeText } from 'src/utils/getNodeText';
import { getTestId } from 'src/utils/getTestId';

const sizeHeight: Record<Size, string> = {
  lg: theme.sizeLg,
  md: theme.sizeMd,
  sm: theme.sizeSm,
  xl: theme.sizeXl,
};

const getRadius = ($size?: Size) => {
  switch ($size) {
    case 'sm':
      return `${theme.radius6}`;
    case 'lg':
      return `${theme.radius10}`;
    case 'xl':
      return `${theme.radius10}`;
    case 'md':
    default:
      return `${theme.radius8}`;
  }
};

type AdditionalProps<Value> = {
  customOption?: (value: Value) => ReactNode;
  hasGroups?: boolean;
  icon?: ReactNode;
  label?: ReactNode;
  size?: Size;
};

const ClearIndicator = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>(
  props: ClearIndicatorProps<Option, IsMulti, Group>,
) => (
  <RScomponents.ClearIndicator {...props}>
    <RemoveCircleIcon size={24} />
  </RScomponents.ClearIndicator>
);

const DropdownIndicator = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>(
  props: DropdownIndicatorProps<Option, IsMulti, Group>,
) => (
  <RScomponents.DropdownIndicator {...props}>
    <DoubleChevronIcon size={24} />
  </RScomponents.DropdownIndicator>
);

const Control = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>(
  props: ControlProps<Option, IsMulti, Group>,
) => {
  const {
    children,
    className,
    getStyles,
    hasValue,
    innerProps,
    innerRef,
    isDisabled,
    isFocused,
    menuIsOpen,
    selectProps,
  } = props;
  const { icon, label, size, value } =
    selectProps as (typeof props)['selectProps'] &
      AdditionalProps<Option['value']>;

  return (
    <div
      ref={innerRef}
      className={cn(
        className,
        'react-select-control',
        hasValue && 'flex items-center',
        icon && 'has-icon flex items-center',
        isFocused && 'is-focused',
        isDisabled && 'opacity-disabled',
        menuIsOpen && 'menu-is-open',
        label || (Array.isArray(value) && value.length > 1) ? 'has-label' : '',
        size === 'sm' && 'h-8',
        size === 'md' && 'h-10',
        size === 'lg' && 'h-12',
        size === 'xl' && 'h-14',
      )}
      style={getStyles('control', props) as CSSProperties}
      {...innerProps}
    >
      {icon && (
        <div
          className="ml-amino-8 -mr-[2px] flex h-6 w-6 items-center
            justify-evenly text-gray-700"
        >
          {icon}
        </div>
      )}
      {children}
    </div>
  );
};

const IconLabel = ({
  children,
  color,
  icon,
}: {
  children: ReactNode;
  color?: string;
  icon?: ReactNode;
}) => (
  <div
    className="[&_svg]:text-gray-1000 flex items-center [&_svg]:mr-1"
    style={{ color: color || 'inherit' }}
  >
    {icon}
    {children}
  </div>
);

const MultiValueLabel = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>({
  children,
  ...props
}: MultiValueGenericProps<Option, IsMulti, Group>) => (
  <RScomponents.MultiValueLabel {...props}>
    <IconLabel icon={props.data.icon}>{children}</IconLabel>
  </RScomponents.MultiValueLabel>
);

const MultiValueRemove = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>({
  innerProps,
}: MultiValueRemoveProps<Option, IsMulti, Group>) => (
  <div {...innerProps} role="button">
    <RemoveIcon size={14} />
  </div>
);

export const CheckboxOptionComponent = <
  Option extends SelectOption,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>(
  props: OptionProps<Option, IsMulti, Group>,
) => {
  const {
    children,
    className,
    data,
    getStyles,
    innerProps,
    innerRef,
    isDisabled,
    isFocused,
    isSelected,
    selectProps,
  } = props;

  // We can have a lot of options, and with things like country select, the icons are a lot to load.
  const { inView, ref } = useInView({
    fallbackInView: true,
    triggerOnce: true,
  });

  const { customOption, hasGroups } =
    selectProps as (typeof props)['selectProps'] &
      AdditionalProps<Option['value']>;

  const { color, ...style } = getStyles('option', props) as CSSProperties;
  if (hasGroups) {
    style.paddingLeft = 48;
  }

  const renderContent = () => {
    if (customOption) {
      return customOption(data.value);
    }

    return (
      <div ref={ref} className="flex items-center justify-between">
        {inView && (
          <IconLabel color={color} icon={data.icon}>
            {children}
          </IconLabel>
        )}
        {isSelected && <CheckmarkIcon color="blue600" size={24} />}
      </div>
    );
  };

  return (
    <div ref={innerRef} {...innerProps}>
      <div
        className={cn(
          className,
          'rounded-lg',
          isFocused && !isDisabled && 'bg-gray-50! dark:bg-gray-100!',
          isDisabled && 'opacity-disabled',
        )}
        style={style}
      >
        {selectProps.isMulti ? (
          <Checkbox
            checked={isSelected}
            /**
             * The checkbox is presentational — react-select's own `innerProps`
             * on the option wrapper drive selection. Without
             * `pointer-events-none` the click lands on the checkbox's `<label>`
             * instead, and native label activation moves focus to the hidden
             * input. That blurs react-select's search input, and the blur
             * closes the menu even when `closeMenuOnSelect` is false.
             */
            className="pointer-events-none"
            disabled={isDisabled}
            icon={data.icon}
            label={data.label}
            labelDescription={data.labelDescription}
            onChange={() => {}}
          />
        ) : (
          renderContent()
        )}
      </div>
    </div>
  );
};

const getMergedStyles = <
  V extends SelectValue,
  Option extends SelectOption<V>,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>(
  stylesProp?: StylesConfig<Option, IsMulti, Group>,
): StylesConfig<Option, IsMulti, Group> => ({
  clearIndicator: (provided, state) => ({
    ...provided,
    color: theme.gray700,
    paddingLeft: '14px !important',
    paddingRight: '4px !important',
    ...stylesProp?.clearIndicator?.(provided, state),
  }),
  // container
  control: (provided, state) => {
    const { size } = state.selectProps as (typeof state)['selectProps'] &
      AdditionalProps<SelectOption['value']>;
    return {
      ...provided,
      backgroundColor: theme.raisedSurfaceColor,
      borderColor: 'unset',
      borderRadius: getRadius(size),
      borderWidth: 0,
      boxShadow: state.isFocused
        ? `${theme.shadowRaisedFocus}`
        : `${theme.shadowRaisedStandard}`,
      color: theme.gray800,
      cursor: 'pointer',
      flexWrap: 'inherit',
      height: size ? sizeHeight[size] : undefined,
      minHeight: size ? sizeHeight[size] : undefined,
      ...stylesProp?.control?.(provided, state),
    };
  },
  dropdownIndicator: (provided, state) => ({
    ...provided,
    color: theme.gray900,
    paddingLeft: '4px !important',
    paddingRight: '10px !important',
    ...stylesProp?.dropdownIndicator?.(provided, state),
  }),
  group: (provided, state) => ({
    ...provided,
    paddingBottom: '0px !important',
    paddingTop: '0px !important',
    ...stylesProp?.group?.(provided, state),
  }),
  // groupHeading
  // indicatorsContainer
  indicatorSeparator: (provided, state) => ({
    ...provided,
    width: 0,
    ...stylesProp?.indicatorSeparator?.(provided, state),
  }),
  input: (provided, state) => ({
    ...provided,
    color: theme.textColor,
    opacity: 0.8,
    ...stylesProp?.input?.(provided, state),
  }),
  // loadingIndicator
  // loadingMessage
  menu: (provided, state) => ({
    ...provided,
    background: theme.surfaceColor,
    borderRadius: 12,
    boxShadow: theme.v3ShadowLarge,
    marginTop: '8px !important',
    zIndex: 20,
    ...stylesProp?.menu?.(provided, state),
  }),
  menuList: (provided, state) => ({
    ...provided,
    padding: '8px !important',
    ...stylesProp?.menuList?.(provided, state),
  }),
  menuPortal: (provided, state) => ({
    ...provided,
    zIndex: 20,
    ...stylesProp?.menuPortal?.(provided, state),
  }),
  multiValue: (provided, state) => ({
    ...provided,
    alignItems: 'center',
    background: theme.gray100,
    borderRadius: theme.radius4,
    fontWeight: 600,
    maxHeight: 20,
    minWidth: 'inherit',
    paddingRight: '2px !important',
    ...stylesProp?.multiValue?.(provided, state),
  }),
  multiValueLabel: (provided, state) => ({
    ...provided,
    color: theme.textColor,
    ...stylesProp?.multiValueLabel?.(provided, state),
  }),
  // multiValueRemove
  // noOptionsMessage
  option: (provided, state) => ({
    ...provided,
    backgroundColor: 'inherit',
    borderRadius: '8px',
    color: state.isSelected ? theme.blue600 : theme.textColor,
    cursor: 'pointer',
    fontWeight: state.isSelected ? 500 : 400,
    paddingBottom: '7px !important',
    paddingLeft: '8px !important',
    paddingRight: '12px !important',
    paddingTop: '7px !important',
    ...stylesProp?.option?.(provided, state),
  }),
  placeholder: (provided, state) => ({
    ...provided,
    '.has-label.is-focused &': {
      opacity: 1,
    },
    color: theme.gray500,
    fontSize: theme.fontSizeBase,
    fontWeight: 400,
    opacity: 1,
    ...stylesProp?.placeholder?.(provided, state),
  }),
  singleValue: (provided, state) => ({
    ...provided,
    color: theme.textColor,
    fontWeight: 500,
    ...stylesProp?.singleValue?.(provided, state),
  }),
  valueContainer: (provided, state) => ({
    ...provided,
    flexWrap: 'nowrap',
    padding: 'unset',
    paddingLeft: '12px !important',
    ...stylesProp?.valueContainer?.(provided, state),
  }),
});

export type StyledReactSelectProps<
  V extends SelectValue,
  Option extends SelectOption<V>,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
> = {
  closeOnOutsideScroll?: boolean;
  components?: SelectComponentsConfig<Option, IsMulti, Group>;
  size?: Size;
  styles?: StylesConfig<Option, IsMulti, Group>;
} & Props<Option, IsMulti, Group> &
  HelpTextProps &
  AdditionalProps<Option['value']> &
  BaseProps;

export const StyledReactSelect = <
  V extends SelectValue,
  Option extends SelectOption<V>,
  IsMulti extends boolean,
  Group extends GroupBase<Option>,
>({
  closeOnOutsideScroll = false,
  components,
  customOption,
  error,
  hasGroups,
  helpText,
  icon,
  inputId: inputIdProp,
  label,
  menuPosition = 'fixed',
  placeholder,
  size = 'md',
  style,
  ...props
}: StyledReactSelectProps<V, Option, IsMulti, Group>) => {
  const generatedId = useId();
  const inputId = inputIdProp || generatedId;
  const additionalProps: AdditionalProps<V> = {
    customOption,
    hasGroups,
    icon,
    label,
    size,
  };
  const testId = useMemo(
    () => getTestId({ componentName: 'select', name: getNodeText(label) }),
    [label],
  );

  const selectElement = useRef<SelectInstance<Option, IsMulti, Group>>(null);

  const closeMenuOnScroll = useMemo(() => {
    if (closeOnOutsideScroll) {
      return (e: Event) => {
        if (e.target instanceof HTMLElement) {
          return !selectElement.current?.menuListRef?.isEqualNode(e.target);
        }
        return true;
      };
    }

    return false;
  }, [closeOnOutsideScroll]);

  const { styles: stylesProp, ...restProps } = props;
  const mergedStyles = getMergedStyles(stylesProp);
  return (
    <div
      className={cn(
        'relative',
        '[&_.react-select-control+div]:z-20',
        '[&_.react-select-control.is-focused]:shadow-[var(--amino-shadow-raised-standard)]',
        '[&_.react-select-control.is-focused:not(.menu-is-open)]:shadow-[var(--amino-shadow-raised-focus)]',
        error && [
          '[&_.has-label]:text-red-600',
          '[&_.react-select-control]:shadow-[var(--amino-shadow-raised-error)]',
          '[&_.react-select-control.is-focused:not(.menu-is-open)]:shadow-[var(--amino-shadow-raised-error-focus)]',
        ],
      )}
      data-testid={testId}
    >
      {label && (
        <FieldLabel disabled={props.isDisabled} error={error} htmlFor={inputId}>
          {label}
        </FieldLabel>
      )}
      <ReactSelect<Option, IsMulti, Group>
        ref={selectElement}
        closeMenuOnScroll={closeMenuOnScroll}
        components={
          {
            ClearIndicator,
            Control,
            DropdownIndicator,
            MultiValueLabel,
            MultiValueRemove,
            Option: CheckboxOptionComponent,
            ...components,
          } as SelectComponentsConfig<Option, IsMulti, Group>
        }
        inputId={inputId}
        menuPosition={menuPosition}
        placeholder={placeholder || ''}
        styles={
          {
            ...style,
            ...mergedStyles,
          } as StylesConfig<Option, IsMulti, Group>
        }
        {...restProps}
        {...additionalProps}
      />
      <HelpText error={error} helpText={helpText} />
    </div>
  );
};
