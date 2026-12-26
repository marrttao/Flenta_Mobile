import type { AppTheme } from '../../theme/types';

import { Pressable, Text, View } from 'react-native';

import { Loader, Message, Screen } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { usePreferences, type CardDesign } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { BankCard } from '../components/BankCard';
import { useCard } from '../hooks/useCard';

import { isBlocked } from '../utils/card';



const createStyles = (theme: AppTheme) =>
(
	{
		heading:
		{
			...theme.typography.h4,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		option:
		{
			gap: theme.spacing.sm,
		},
		label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.primary,
		},
	}
);



function CardDesignScreen()
{
	const { translate } = useTranslation();
	const { preferences, setCardDesign } = usePreferences();

	const styles = useThemedStyles(createStyles);

	const { card, display, pending, error } = useCard();

	const blocked = card ? isBlocked(card) : false;

	if (card && blocked)
	{
		return (
			<Screen title={translate('cardDesign.title')}>
				<Message error={error || translate('blocked.unavailable')}/>
			</Screen>
		);
	}

	const current: CardDesign = (card && preferences.cardDesigns[card.id]) || 'original';

	const options: { design: CardDesign; label: string; hint: string }[] =
	[
		{ design: 'original', label: translate('cardDesign.original'), hint: translate('cardDesign.originalHint') },
		{ design: 'minimal', label: translate('cardDesign.minimal'), hint: translate('cardDesign.minimalHint') },
	];

	return (
		<Screen title={translate('cardDesign.title')}>
			<Message error={error}/>
			{pending && !card && <Loader overlay/>}

			<View style={styles.option}>
				<Text style={styles.heading}>{translate('cardDesign.heading')}</Text>
				<Text style={styles.text}>{translate('cardDesign.text')}</Text>
			</View>

			{
				card && display && options.map
				(
					(option) =>
					(
						<Pressable key={option.design} accessibilityRole="radio" accessibilityState={{ selected: current === option.design }} onPress={() => setCardDesign(card.id, option.design)} style={styles.option}>
							<BankCard {...display} design={option.design} selected={current === option.design}/>
							<Text style={styles.label}>{`${option.label} · ${option.hint}`}</Text>
						</Pressable>
					)
				)
			}

			<Text style={styles.text}>{translate('ui.localOnly')}</Text>
		</Screen>
	);
}



export { CardDesignScreen };
