import type { ReactNode, ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import type { TextInputProps } from 'react-native';
import type { AppTheme } from '@/features/theme/types';

import { useCallback, useMemo } from 'react'; 
import { useTheme } from '@/features/theme/hooks/useTheme';
import { useThemedStyles } from '@/features/theme/hooks/useThemedStyles';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useToast } from '@/components/ui/components/Toast';

import { Text, TextInput, View } from 'react-native';
import { AnimatedIcon } from '@/components/AnimatedIcon';
import { Message } from './Message';



const VALIDATION_DEBOUNCE_MS = 400;



const createStyles = (theme: AppTheme) =>
(
	{
		container:
		{
			gap: theme.spacing.sm,
			position: 'relative'
		},
		inputWrapper:
		{
			justifyContent: 'center',
			zIndex: theme.zIndex.base
		},
		label:
		{
			color: theme.colors.neutral.secondary,
			...theme.typography.inputLabel,
		},
		input:
		{
			paddingVertical: theme.spacing.lg,
			paddingHorizontal: theme.spacing.lg,

			color: theme.colors.neutral.primary,

			backgroundColor: theme.colors.action.secondary,
			borderColor: theme.colors.neutral.divider,
			borderWidth: 1,
			borderRadius: theme.radii.lg,

			...theme.typography.bodySmall,
		},

		side:
		{
			position: 'absolute',
			top: 0,
			bottom: 0,
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md,
		},
		sideLeft:
		{
			left: theme.spacing.lg,
		},
		sideRight:
		{
			right: theme.spacing.lg,
		}
	}
);



type Side = 'left' | 'right';

type FieldBlurToast =
{
	type?: 'error' | 'success' | 'info' | 'warning';
	title: string;
	message: string;
};

type FieldProps = TextInputProps &
{
	label: string
	Icon?: ComponentType<SvgProps>
	iconPosition?: Side
	Action?: { icon: ComponentType<SvgProps>; onPress: () => void }
	actionPosition?: Side
	validate?: (value: string) => string | null
	validateBlur?: (value: string) => FieldBlurToast | null
};



function Field
(
	{
		label,
		value,

		Icon = undefined,
		iconPosition = 'right',
		Action = undefined,
		actionPosition = 'right',

		validate,
		validateBlur,
		onBlur,

		...props
	}: FieldProps
)
{
	const { theme } = useTheme();
	const toast = useToast();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	const stringValue = value == null ? '' : String(value);
	const debouncedValue = useDebouncedValue(stringValue, VALIDATION_DEBOUNCE_MS);

	const error = useMemo
	(
		() => (validate ? validate(debouncedValue) : null),
		[validate, debouncedValue]
	);

	const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>
	(
		(event) =>
		{
			if (validateBlur && stringValue)
			{
				const result = validateBlur(stringValue);
				if (result)
				{
					toast.showToast({ type: result.type ?? 'error', title: result.title, message: result.message });
				}
			}
			onBlur?.(event);
		},
		[validateBlur, stringValue, onBlur, toast]
	);

	const ActionIcon = Action?.icon;

	const iconSide  = Icon ? iconPosition : null;
	const actionSide = ActionIcon ? actionPosition : null;

	const leftCount  = (iconSide  === 'left'  ? 1 : 0) + (actionSide === 'left'  ? 1 : 0);
	const rightCount = (iconSide  === 'right' ? 1 : 0) + (actionSide === 'right' ? 1 : 0);

	const slot = theme.iconSizes.md + theme.spacing.md;
	const paddingLeft  = theme.spacing.lg + leftCount  * slot;
	const paddingRight = theme.spacing.lg + rightCount * slot;

	const iconNode = Icon ? <Icon key="icon" width={theme.iconSizes.md} height={theme.iconSizes.md} color={theme.colors.neutral.tertiary}/> : null;
	const actionNode = ActionIcon
		?
		(
			<AnimatedIcon key="action" onPress={Action!.onPress} hitSlop={8}>
				<ActionIcon width={theme.iconSizes.md} height={theme.iconSizes.md} color={theme.colors.neutral.tertiary}/>
			</AnimatedIcon>
		)
		: null;

	const leftItems:  ReactNode[] = [];
	const rightItems: ReactNode[] = [];

	if (iconSide   === 'left')  { leftItems.push(iconNode); }
	if (actionSide === 'left')  { leftItems.push(actionNode); }
	if (iconSide   === 'right') { rightItems.push(iconNode); }
	if (actionSide === 'right') { rightItems.push(actionNode); }

	return (
		<View style={styles.container}>
			<Text style={styles.label}>{label}</Text>

			<View>
				<View style={styles.inputWrapper}>
					<TextInput
						accessibilityLabel={label}  placeholderTextColor={theme.colors.neutral.tertiary}
						value={value}

						style={[styles.input, { paddingLeft, paddingRight }]}
						
						onBlur={handleBlur}
						
						{...props}
					/>

					{leftItems.length > 0 && (<View style={[styles.side, styles.sideLeft]} pointerEvents="box-none">{leftItems}</View>)}
					{rightItems.length > 0 && (<View style={[styles.side, styles.sideRight]} pointerEvents="box-none">{rightItems}</View>)}
				</View>

				<Message error={error || undefined} />
			</View>
		</View>
	);
}



export type { FieldProps, FieldBlurToast };

export { Field };