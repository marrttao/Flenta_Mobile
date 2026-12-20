import type { ReactNode } from 'react';
import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';
import { useTheme } from '../../../../../features/theme';

import { Pressable, Text, View } from 'react-native';

import { Icon, type IconName } from '../../Icon/components/Icon';
import { Toggle } from '../../Toggle/components/Toggle';



const createStyles = (theme: AppTheme) =>
(
	{
		row:
		{
			minHeight: 68,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,

			paddingVertical: theme.spacing.md,
		},
		row_bordered:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},

		icon:
		{
			width: 36,
			height: 36,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			borderRadius: theme.radii.sm,
			backgroundColor: theme.colors.neutral.input,
		},

		details:
		{
			flex: 1,
			gap: theme.spacing.xxs,
		},
		title:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		description:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.neutral.secondary,
		},

		value:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.action.link,
		},
	}
);



interface SettingRowProps
{
	icon: IconName;
	title: string;
	description?: string;

	value?: string;
	trailing?: ReactNode;

	toggle?: { value: boolean; onChange: (value: boolean) => void; disabled?: boolean };
	onPress?: () => void;

	disabled?: boolean;
	bordered?: boolean;
}



function SettingRow({ icon, title, description, value, trailing, toggle, onPress, disabled = false, bordered = false }: SettingRowProps)
{
	const { theme } = useTheme();
	const styles = useThemedStyles(createStyles);

	const content =
	(
		<>
			<View style={styles.icon}><Icon name={icon} size={20} color={theme.colors.action.link}/></View>

			<View style={styles.details}>
				<Text style={styles.title}>{title}</Text>
				{description ? <Text style={styles.description}>{description}</Text> : null}
			</View>

			{value ? <Text style={styles.value}>{value}</Text> : null}
			{trailing}
			{toggle ? <Toggle value={toggle.value} label={title} disabled={toggle.disabled} onChange={toggle.onChange}/> : null}
			{onPress && !toggle ? <Icon name="chevron-right" size={16} color={theme.colors.neutral.secondary}/> : null}
		</>
	);

	if (!onPress || toggle) { return <View style={[styles.row, bordered && styles.row_bordered]}>{content}</View>; }

	return (
		<Pressable accessibilityRole="button" accessibilityLabel={title} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.row, bordered && styles.row_bordered, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}>
			{content}
		</Pressable>
	);
}



export type { SettingRowProps };

export { SettingRow };
