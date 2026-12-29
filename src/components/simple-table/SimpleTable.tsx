import React, { type ReactNode } from 'react';

import { Checkbox } from 'src/components/checkbox/Checkbox';
import { Skeleton } from 'src/components/skeleton/Skeleton';
import { Text } from 'src/components/text/Text';
import { ArrowDownIcon } from 'src/icons/ArrowDownIcon';
import { ArrowSwapIcon } from 'src/icons/ArrowSwapIcon';
import { ArrowUpIcon } from 'src/icons/ArrowUpIcon';
import type { BaseProps } from 'src/types/BaseProps';
import type { ReactComponent } from 'src/types/ReactComponent';
import type { SortDirection } from 'src/types/SortDirection';
import { cn } from 'src/utils/cn';

import { SimpleTableRow } from './SimpleTableRow';

const getFlexAlignment = (alignment: SimpleTableHeaderBaseProps['align']) => {
  switch (alignment) {
    case 'center':
      return 'center';
    case 'end':
      return 'flex-end';
    case 'start':
    default:
      return 'flex-start';
  }
};

export type SimpleTableHeaderBaseProps = {
  /**
   * Text alignment for a column
   * @default 'start'
   */
  align?: 'start' | 'center' | 'end';
  /**
   * @default false
   * Disable link routing on cells
   */
  disabledLink?: boolean;
  /**
   * @default false
   * Give this column the table's spare width (`layout="auto"` only). Its `width` is ignored
   * and it takes whatever the other columns leave. Without one, spare width goes to unsized
   * columns, or, when every column has a `width`, is shared in proportion to those widths.
   */
  fill?: boolean;
  /**
   * @default 0
   * Minimum width of column in pixels.
   * With `layout="fixed"` (default 80 there), the table gets a `min-width` at which every
   * column reaches its minimum: below it the table scrolls sideways instead of squeezing columns.
   */
  minWidth?: number;
  /**
   * @default false
   * Disable padding on cells
   */
  noPadding?: boolean;
  /**
   * @default false
   * Make the header a button that calls `sort.onSortChange` with this column's key.
   * Has no effect unless the table's `sort` prop is set.
   */
  sortable?: boolean;
  /**
   * Determines cell content wrapping method
   * @default 'nowrap', or 'truncate' with `layout="fixed"`
   */
  textWrapMethod?: 'truncate' | 'normal' | 'nowrap';
  /**
   * Width of column in percent.
   * With `layout="fixed"` it is a weight: columns share the table width in proportion,
   * and columns without one split what the others leave.
   * @default undefined
   */
  width?: number;
};

export type SimpleTableHeader<T extends object> = {
  [Key in keyof T]: {
    /** The key for each record that the header corresponds to */
    key: Key;
    /** null means don't show a header for this column */
    name: ReactNode | null;

    renderCustom?: (value: T[Key], item: T) => React.ReactNode;
  } & SimpleTableHeaderBaseProps;
}[keyof T extends React.Key ? keyof T : never];

export type SimpleTableSort<T extends object> = {
  /** Key of the column the rows are sorted by, or null when unsorted */
  activeKey: keyof T | null;
  /** Direction of the active sort, shown as an arrow on the active header */
  direction: SortDirection;
  /**
   * Called with the clicked column's key. The table holds no sort state: the caller decides
   * the next key and direction (toggle, fixed per column, etc.) and sorts the items.
   */
  onSortChange: (key: keyof T) => void;
};

export type SimpleTableProps<T extends object> = BaseProps & {
  /**
   * Custom component for the link. Defaults to <a>
   */
  CustomLinkComponent?: ReactComponent<{
    children: ReactNode;
    href: string;
  }>;
  /**
   * @default false
   * Use bordered variant of table
   */
  bordered?: boolean;
  /**
   * @default false
   * Enable rows to collapse and expand with more information
   */
  collapsible?: {
    /**
     * Content to show when row is expanded
     */
    collapseContent?: {
      content: ReactNode;
      /**
       * @note Key must match the key of the item it is expanding from
       */
      key: string;
    }[];
    enabled: boolean;
    expandedItemKeys: string[];
    toggleItem: (key: string) => void;
  };
  /**
   * Will make the whole row (each td) an anchor tag so native link functionality exists. If clicking just navigates, use this over onRowClick.
   */
  getRowLink?: (item: T) => string;
  headers: SimpleTableHeader<T>[];
  items: T[];
  /** Adding unique list keys */
  keyExtractor: (item: T) => string;
  /**
   * How columns are sized.
   * - `auto`: the browser sizes columns from their content; `width` is a hint.
   * - `fixed`: columns ignore content. Header `width`s are weights over the table width,
   *   the checkbox and collapse columns are a fixed size, cells truncate by default, and the
   *   table scrolls sideways rather than shrink a column below its `minWidth`.
   * @default 'auto'
   */
  layout?: 'auto' | 'fixed';
  /**
   * Render loading skeleton
   * @default false
   */
  loading?: boolean;
  /**
   * Number of rows to render while loading
   * @default 10
   */
  loadingItems?: number;
  /**
   * Height of loading skeleton
   * @default 13
   */
  loadingSkeletonHeight?: number;
  /**
   * Maximum height of the table. Required for the sticky header to work correctly.
   * @default '100%
   */
  maxHeight?: string;
  /**
   * @default false,
   * Disable hover background color effect on rows
   */
  noHoverBackground?: boolean;
  /**
   * Callback for clicking anywhere on row.
   *
   * If having buttons in the table, remember to call e.stopPropagation() to prevent this from firing.
   */
  onRowClick?: (item: T) => void;
  /** Callback for hovering anywhere on row */
  onRowHover?: (item: T) => void;
  /**
   * Component places at the bottom of the table
   */
  renderFooter?: ReactNode;
  /**
   * @default false
   * Show checkbox on each row, and checkbox for toggling all in header
   */
  selectable?: {
    /**
     * If this is true, then onRowClick will call onRowCheckboxChange with the opposite of the current value
     */
    anySelected?: boolean;
    enabled: boolean;
    headerCheckboxValue?: boolean;
    isRowCheckboxDisabled?: (item: T, index: number) => boolean;
    isRowChecked?: (item: T, index: number) => boolean;
    onHeaderCheckboxChange?: (checked: boolean) => void;
    onRowCheckboxChange?: (checked: boolean, item: T, index: number) => void;
    /**
     * Overrides custom handlers for more control
     */
    renderCustomHeaderCheckbox?: ReactNode;
    /**
     * Overrides custom handlers for more control
     */
    renderCustomRowCheckbox?: (item: T, index: number) => ReactNode;
  };
  /**
   * Controlled column sorting. Headers with `sortable: true` become buttons; the
   * active one shows an arrow for `direction` and sets `aria-sort`.
   */
  sort?: SimpleTableSort<T>;
};

/**
 * SimpleTable provides a flexible, accessible table component for displaying tabular data.
 * It supports features like selectable rows, collapsible rows, custom cell rendering, loading skeletons,
 * and sticky headers. Designed for use cases where you need a straightforward but powerful table UI.
 *
 * @example Basic usage
 * ```tsx
 * type User = { id: number; name: string; age: number };
 * const headers: SimpleTableHeader<User>[] = [
 *   { key: 'name', name: 'Name' },
 *   { key: 'age', name: 'Age' },
 * ];
 * const users: User[] = [
 *   { id: 1, name: 'Alice', age: 30 },
 *   { id: 2, name: 'Bob', age: 25 },
 * ];
 * <SimpleTable
 *   headers={headers}
 *   items={users}
 *   keyExtractor={user => String(user.id)}
 * />
 * ```
 *
 * @example With selectable rows
 * ```tsx
 * const [selected, setSelected] = useState<number[]>([]);
 * <SimpleTable
 *   headers={headers}
 *   items={users}
 *   keyExtractor={user => String(user.id)}
 *   selectable={{
 *     enabled: true,
 *     isRowChecked: (item) => selected.includes(item.id),
 *     onRowCheckboxChange: (checked, item) => {
 *       setSelected(checked
 *         ? [...selected, item.id]
 *         : selected.filter(id => id !== item.id)
 *       );
 *     },
 *   }}
 * />
 * ```
 *
 * @example With collapsible rows
 * ```tsx
 * <SimpleTable
 *   headers={headers}
 *   items={users}
 *   keyExtractor={user => String(user.id)}
 *   collapsible={{
 *     enabled: true,
 *     expandedItemKeys: expandedKeys,
 *     toggleItem: key => setExpandedKeys(keys =>
 *       keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key]
 *     ),
 *     collapseContent: users.map(user => ({
 *       key: String(user.id),
 *       content: <div>More info about {user.name}</div>,
 *     })),
 *   }}
 * />
 * ```
 *
 * @example With custom cell rendering
 * ```tsx
 * const headers: SimpleTableHeader<User>[] = [
 *   { key: 'name', name: 'Name' },
 *   {
 *     key: 'age',
 *     name: 'Age',
 *     renderCustom: (age) => <Text color={age > 25 ? 'green600' : 'red600'}>{age}</Text>,
 *   },
 * ];
 * ```
 *
 * @example With loading skeleton
 * ```tsx
 * <SimpleTable
 *   headers={headers}
 *   items={[]}
 *   keyExtractor={user => String(user.id)}
 *   loading
 * />
 * ```
 *
 * @example With row click handler
 * ```tsx
 * <SimpleTable
 *   headers={headers}
 *   items={users}
 *   keyExtractor={user => String(user.id)}
 *   onRowClick={user => alert(`Clicked: ${user.name}`)}
 * />
 * ```
 */
const CHECKBOX_COLUMN_WIDTH = 40;
const COLLAPSE_COLUMN_WIDTH = 48;
const DEFAULT_FIXED_MIN_WIDTH = 80;

/** Turns header `width` weights into percents that sum to 100 for `layout="fixed"`. */
const getFixedColumnPercents = <T extends object>(
  headers: SimpleTableHeader<T>[],
): number[] => {
  const sized = headers.flatMap(header =>
    header.width !== undefined ? [header.width] : [],
  );
  const sizedTotal = sized.reduce((sum, width) => sum + width, 0);
  const unsizedCount = headers.length - sized.length;
  const unsizedWeight =
    sizedTotal < 100
      ? (100 - sizedTotal) / Math.max(unsizedCount, 1)
      : sizedTotal / Math.max(sized.length, 1);
  const weights = headers.map(header => header.width ?? unsizedWeight);
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;

  return weights.map(weight => (weight / total) * 100);
};

/**
 * Resolves each header's `<col>` percent for `layout="auto"`. Spare width must land on a
 * header column: left alone, auto layout hands it to the unsized selectable checkbox column.
 */
const getAutoColumnWidths = <T extends object>(
  headers: SimpleTableHeader<T>[],
): (number | undefined)[] => {
  const widths = headers.map(header =>
    header.fill ? undefined : header.width,
  );
  const sized = widths.filter(width => width !== undefined);
  const total = sized.reduce((sum, width) => sum + width, 0);

  if (sized.length !== widths.length || total <= 0 || total >= 100) {
    return widths;
  }
  return sized.map(width => (width / total) * 100);
};

export const SimpleTable = <T extends object>({
  bordered = false,
  className,
  collapsible = {
    enabled: false,
    expandedItemKeys: [],
    toggleItem: () => {},
  },
  CustomLinkComponent,
  getRowLink,
  headers,
  items,
  keyExtractor,
  layout = 'auto',
  loading = false,
  loadingItems = 10,
  loadingSkeletonHeight = 13,
  maxHeight = '100%',
  noHoverBackground = false,
  onRowClick,
  onRowHover,
  renderFooter,
  selectable = {
    enabled: false,
  },
  sort,
  style,
}: SimpleTableProps<T>) => {
  const fixed = layout === 'fixed';
  const fixedPercents = fixed ? getFixedColumnPercents(headers) : [];
  const autoWidths = fixed ? [] : getAutoColumnWidths(headers);
  // Smallest table width at which every column's share still reaches its minWidth.
  const fixedMinWidth = fixed
    ? Math.ceil(
        Math.max(
          0,
          ...headers.map(
            (header, index) =>
              ((header.minWidth ?? DEFAULT_FIXED_MIN_WIDTH) * 100) /
              (fixedPercents[index] || 100),
          ),
        ),
      ) +
      (selectable.enabled ? CHECKBOX_COLUMN_WIDTH : 0) +
      (collapsible.enabled ? COLLAPSE_COLUMN_WIDTH : 0)
    : undefined;

  const renderHeaderLabel = (header: SimpleTableHeader<T>) => {
    const label =
      typeof header.name === 'string' ? (
        <Text color="gray800" type="small-header">
          {header.name}
        </Text>
      ) : (
        header.name
      );

    if (!sort || !header.sortable) {
      return label;
    }

    const isActive = sort.activeKey === header.key;
    const ArrowIcon = sort.direction === 'ASC' ? ArrowUpIcon : ArrowDownIcon;

    return (
      <button
        className={cn(
          // Fills the cell so the whole header sorts; baseline items keep the label on the plain headers' text line.
          'group gap-amino-4 inline-flex w-full cursor-pointer items-baseline',
          header.align === 'end' && 'flex-row-reverse',
          header.align === 'center' && 'justify-center',
        )}
        onClick={() => sort.onSortChange(header.key)}
        type="button"
      >
        {label}
        {isActive ? (
          <ArrowIcon className="self-center text-gray-800" size={14} />
        ) : (
          // The caller picks the next direction, so an inactive column hints "sortable" without one.
          <ArrowSwapIcon
            className="rotate-90 self-center text-gray-800 opacity-0
              transition-opacity group-hover:opacity-40
              group-focus-visible:opacity-40"
            size={14}
          />
        )}
      </button>
    );
  };

  const getAriaSort = (header: SimpleTableHeader<T>) => {
    if (!sort || !header.sortable) {
      return undefined;
    }
    if (sort.activeKey !== header.key) {
      return 'none';
    }
    return sort.direction === 'ASC' ? 'ascending' : 'descending';
  };

  const renderRows = () => {
    if (loading) {
      return [...Array(loadingItems).keys()].map(n => (
        <tr key={n}>
          {selectable.enabled && (
            <td className="p-amino-12 h-12 w-px whitespace-nowrap">
              <div>
                <Skeleton key={n} height={loadingSkeletonHeight} />
              </div>
            </td>
          )}
          {headers.map(header => (
            <td
              key={header.key}
              className={cn('p-amino-12 h-12', header.noPadding && 'p-0')}
            >
              <div
                className="flex"
                style={{
                  justifyContent: getFlexAlignment(header.align),
                }}
              >
                <Skeleton
                  key={n}
                  height={loadingSkeletonHeight}
                  style={{
                    width: '70%',
                  }}
                />
              </div>
            </td>
          ))}
          {collapsible.enabled && <td />}
        </tr>
      ));
    }

    return items.map((item, index) => {
      const key = keyExtractor(item);

      return (
        <SimpleTableRow
          key={key}
          CustomLinkComponent={CustomLinkComponent}
          bordered={bordered}
          collapsible={collapsible}
          getRowLink={getRowLink}
          headers={headers}
          index={index}
          item={item}
          layout={layout}
          noHoverBackground={noHoverBackground}
          onRowClick={onRowClick}
          onRowHover={onRowHover}
          rowKey={key}
          selectable={selectable}
        />
      );
    });
  };

  return (
    <div
      className={cn('w-full overflow-auto', className)}
      style={{
        maxHeight,
        ...style,
      }}
    >
      <table
        className={cn(
          `amino-simple-table text-amino-base h-fit w-full border-separate
          border-spacing-0`,
          fixed &&
            `table-fixed [&>thead>tr>th]:overflow-hidden
            [&>thead>tr>th]:text-ellipsis`,
          '[&>tbody>tr]:h-12',
          `[&>thead>tr]:border-b-amino-subtle [&>thead>tr]:h-12
          [&>thead>tr]:border-b`,
          `[&>thead>tr>th]:bg-gray-0 [&>thead>tr>th]:p-amino-12
          [&>thead>tr>th]:border-b-amino-subtle [&>thead>tr>th]:sticky
          [&>thead>tr>th]:top-0 [&>thead>tr>th]:z-1 [&>thead>tr>th]:border-b
          [&>thead>tr>th]:whitespace-nowrap`,
          '[&>thead>tr>th.p-0]:p-0',
          collapsible.enabled &&
            `[&_tr>td:last-child]:w-10 [&_tr>td:last-child>div]:p-0
            [&>tbody_*]:transition-all [&>tbody>tr:not(:has(.h-12))]:h-auto`,
          bordered &&
            `[&_tr:first-child_td]:border-t-amino-subtle
            [&_tr:first-child_td:first-child]:rounded-tl-amino-12
            [&_tr:first-child_td:last-child]:rounded-tr-amino-12
            [&_tr:last-child_td:first-child]:rounded-bl-amino-12
            [&_tr:last-child_td:last-child]:rounded-br-amino-12
            [&_td:first-child]:border-l-amino-subtle
            [&_td:last-child]:border-r-amino-subtle [&_td:first-child]:border-l
            [&_td:last-child]:border-r [&_th]:border-0
            [&_tr:first-child_td]:border-t [&>thead>tr]:border-b-0
            [&>thead>tr>th]:border-b-0`,
          headers.every(header => !header.name) &&
            '[&_thead]:hidden [&_thead]:max-h-0',
        )}
        style={{ minWidth: fixedMinWidth }}
      >
        <colgroup>
          {selectable.enabled &&
            (fixed ? (
              <col style={{ width: CHECKBOX_COLUMN_WIDTH }} />
            ) : (
              <col className="w-px" />
            ))}
          {headers.map((header, index) => {
            const autoWidth = autoWidths[index];
            return fixed ? (
              <col
                key={header.key}
                style={{ width: `${fixedPercents[index]}%` }}
              />
            ) : (
              <col
                key={header.key}
                style={{
                  minWidth:
                    header.minWidth !== undefined
                      ? `${header.minWidth}px`
                      : undefined,
                }}
                width={autoWidth !== undefined ? `${autoWidth}%` : undefined}
              />
            );
          })}
          {collapsible.enabled && (
            <col style={fixed ? { width: COLLAPSE_COLUMN_WIDTH } : undefined} />
          )}
        </colgroup>
        <thead>
          <tr>
            {selectable.enabled && (
              <th className="w-px p-0 whitespace-nowrap">
                {selectable.renderCustomHeaderCheckbox ||
                  (!!selectable.onHeaderCheckboxChange && (
                    <Checkbox
                      checked={
                        (!loading && selectable.headerCheckboxValue) || false
                      }
                      className="p-amino-12 inline-flex"
                      data-testid="amino--header-checkbox"
                      disabled={loading}
                      onChange={selectable.onHeaderCheckboxChange}
                    />
                  ))}
              </th>
            )}
            {headers.map(header => (
              <th
                key={header.key}
                aria-sort={getAriaSort(header)}
                className={cn(header.noPadding && 'p-0')}
                style={{
                  textAlign: header.align || 'start',
                }}
              >
                {renderHeaderLabel(header)}
              </th>
            ))}
            {collapsible.enabled && <th />}
          </tr>
        </thead>
        <tbody>{renderRows()}</tbody>
        {renderFooter}
      </table>
    </div>
  );
};
