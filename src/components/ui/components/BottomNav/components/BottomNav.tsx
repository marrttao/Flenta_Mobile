import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';
import { useTheme } from '../../../../../features/theme';
import { useTranslation } from '../../../../../features/localization';

import { router, usePathname } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '../../Icon/components/Icon';



const createStyles = (theme: AppTheme) =>
(
	{
		wrapper:
		{
			paddingHorizontal: theme.spacing.lg,
			paddingTop: theme.spacing.sm,

			backgroundColor: theme.colors.neutral.bg,
		},

		bar:
		{
			height: 75,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-around' as const,

			paddingHorizontal: theme.spacing.xxxl,

			borderRadius: theme.radii.full,
			backgroundColor: theme.colors.neutral.base,
		},

		item:
		{
			width: 44,
			height: 75,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,
		},

		indicator:
		{
			position: 'absolute' as const,
			top: 0,

			width: 50,
			height: 4,

			borderBottomLeftRadius: theme.radii.sm / 2,
			borderBottomRightRadius: theme.radii.sm / 2,
			backgroundColor: theme.colors.action.primary,
		},
	}
);



interface TabDefinition
{
	name: string;
	href: '/home' | '/analytics' | '/cards' | '/profile';
	icon: IconName;
	label: string;
}

/** Screens that live outside the four tabs but belong to one of them keep that tab highlighted. */
const SECTION_OF: Record<string, string> =
{
	transactions: 'home',
	exchange: 'home',
	'top-up': 'home',
	transfer: 'home',
	'mobile-top-up': 'home',
	banking: 'home',
	finance: 'home',
	
	'change-pin': 'cards',
	'order-card': 'cards',

	'card-details': 'cards',
	'card-settings': 'cards',
	'card-design': 'cards',
	'digital-wallets': 'cards',
	'spending-limits': 'cards',

	'transaction-filters': 'home',
	'select-dates': 'home',
	'transaction-details': 'home'
};

function BottomNav()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();

	const styles = useThemedStyles(createStyles);
	const insets = useSafeAreaInsets();

	const tabs: TabDefinition[] =
	[
		{ name: 'home', href: '/home', icon: 'home', label: translate('navigation.home') },
		{ name: 'analytics', href: '/analytics', icon: 'analytics', label: translate('navigation.analytics') },
		{ name: 'cards', href: '/cards', icon: 'cards', label: translate('navigation.cards') },
		{ name: 'profile', href: '/profile', icon: 'profile', label: translate('navigation.profile') },
	];

	const pathname = usePathname();
	const current = pathname.replace(/^\//, '');

	const section = SECTION_OF[current] ?? current;
	const activeIndex = tabs.findIndex((tab) => tab.name === section);

	return (
		<View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, theme.spacing.lg) }]}>
			<View style={styles.bar}>
				{
					tabs.map
					(
						(tab, index) =>
						{
							const active = index === activeIndex;

							return (
								<Pressable
									key={tab.name}
									accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected: active }}
									onPress={() => { if (current !== tab.name) { router.replace(tab.href); } }}
									style={styles.item}
								>
									{active && <View style={styles.indicator}/>}
									<Icon name={tab.icon} size={24} color={active ? theme.colors.action.primary : theme.colors.neutral.secondary}/>
								</Pressable>
							);
						}
					)
				}
			</View>
		</View>
	);
}



export { BottomNav };
