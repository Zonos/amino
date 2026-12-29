import type { BaseProps } from 'src/types/BaseProps';
import { cn } from 'src/utils/cn';

type Props = BaseProps & {
  /**
   * @default false
   */
  noMargin?: boolean;
  /**
   * @default false
   */
  vertical?: boolean;
};

/**
 * Divider component creates a visual separation between content sections.
 * It can be displayed horizontally or vertically and supports custom styling.
 *
 * @example Basic horizontal divider
 * <Divider />
 *
 * @example Vertical divider
 * <div style={{ height: '50px', display: 'flex' }}>
 *   <span>Left content</span>
 *   <Divider vertical />
 *   <span>Right content</span>
 * </div>
 *
 * @example Without margin
 * <Divider noMargin />
 *
 * @example Custom styling
 * <Divider className="custom-divider" style={{ borderColor: '#ff0000' }} />
 *
 * @example In a card layout
 * <Card>
 *   <CardHeader>Section 1</CardHeader>
 *   <CardContent>Content for section 1</CardContent>
 *   <Divider />
 *   <CardHeader>Section 2</CardHeader>
 *   <CardContent>Content for section 2</CardContent>
 * </Card>
 *
 * @example Between form fields
 * <VStack>
 *   <InputSimple label="First Name" />
 *   <Divider />
 *   <InputSimple label="Last Name" />
 * </VStack>
 *
 * @example In sidebar navigation
 * <VStack>
 *   <NavItem>Home</NavItem>
 *   <NavItem>Dashboard</NavItem>
 *   <Divider />
 *   <NavItem>Settings</NavItem>
 *   <NavItem>Profile</NavItem>
 * </VStack>
 */
export const Divider = ({
  className,
  noMargin = false,
  style,
  vertical = false,
}: Props) =>
  vertical ? (
    <hr
      className={cn(
        'border-amino h-auto self-stretch border-0 border-r border-solid',
        noMargin ? 'm-0' : 'mx-amino-24',
        className,
      )}
      style={style}
    />
  ) : (
    <hr
      className={cn(
        'border-amino',
        noMargin ? 'm-0' : 'my-amino-24',
        className,
      )}
      style={style}
    />
  );
