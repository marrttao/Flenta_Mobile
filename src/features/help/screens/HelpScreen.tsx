import { useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Button, Icon, Screen } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';



const createStyles = (theme: AppTheme) =>
(
	{
		eyebrow:
		{
			...theme.typography.secondaryLabel,

			letterSpacing: 1,
			color: theme.colors.action.link,
		},
		heading:
		{
			...theme.typography.h3,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		intro:
		{
			gap: theme.spacing.sm,
		},

		search:
		{
			height: 54,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,

			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		input:
		{
			flex: 1,

			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},

		categories:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.sm,
		},
		category:
		{
			flex: 1,

			paddingVertical: theme.spacing.md,

			alignItems: 'center' as const,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		category_active:
		{
			backgroundColor: theme.colors.action.secondary,
		},
		category_text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		category_text_active:
		{
			color: theme.colors.action.link,
		},

		list:
		{
			gap: theme.spacing.md,
		},
		item:
		{
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		question:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,
		},
		question_text:
		{
			flex: 1,

			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		answer:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},

		support:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.action.secondary,
		},
		support_text:
		{
			flex: 1,
			gap: theme.spacing.xs,
		},
		support_title:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		support_body:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.action.secondaryText,
		},
	}
);



type Category = 'cards' | 'payments' | 'security';

const FAQ: Record<Category, readonly number[]> =
{
	cards: [1, 2, 3],
	payments: [4, 5],
	security: [6, 1],
};

const CATEGORIES: readonly Category[] = ['cards', 'payments', 'security'];



function HelpScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();

	const styles = useThemedStyles(createStyles);

	const [query, setQuery] = useState('');
	const [category, setCategory] = useState<Category>('cards');
	const [open, setOpen] = useState<number | null>(1);

	const searching = query.trim().length > 0;

	const items = useMemo
	(
		() =>
		{
			const all = [1, 2, 3, 4, 5, 6].map((number) => ({ number, question: translate(`help.faq.q${number}`), answer: translate(`help.faq.a${number}`) }));

			if (!searching) { return FAQ[category].map((number) => all[number - 1]); }

			const needle = query.trim().toLowerCase();

			return all.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(needle));
		},
		[searching, category, query, translate]
	);

	return (
		<Screen nav={false} title={translate('help.title')} headerAction={<Pressable accessibilityRole="button" accessibilityLabel={translate('help.chat')} hitSlop={8} onPress={() => router.push('/support')}><Icon name="chat" size={20}/></Pressable>}>
			<View style={styles.intro}>
				<Text style={styles.eyebrow}>{translate('help.eyebrow')}</Text>
				<Text style={styles.heading}>{translate('help.heading')}</Text>
				<Text style={styles.text}>{translate('help.text')}</Text>
			</View>

			<View style={styles.search}>
				<Icon name="search" size={20} color={theme.colors.neutral.secondary}/>
				<TextInput accessibilityLabel={translate('help.search')} placeholder={translate('help.search')} placeholderTextColor={theme.colors.neutral.secondary} value={query} onChangeText={setQuery} style={styles.input} autoCorrect={false}/>
			</View>

			{!searching && (
				<View style={styles.categories}>
					{
						CATEGORIES.map
						(
							(item) =>
							(
								<Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: item === category }} onPress={() => { setCategory(item); setOpen(null); }} style={[styles.category, item === category && styles.category_active]}>
									<Text style={[styles.category_text, item === category && styles.category_text_active]}>{translate(`help.${item}`)}</Text>
								</Pressable>
							)
						)
					}
				</View>
			)}

			<View style={styles.list}>
				{
					items.map
					(
						(item) =>
						(
							<Pressable key={item.number} accessibilityRole="button" accessibilityState={{ expanded: open === item.number }} onPress={() => setOpen(open === item.number ? null : item.number)} style={styles.item}>
								<View style={styles.question}>
									<Text style={styles.question_text}>{item.question}</Text>
									<Icon name={open === item.number ? 'chevron-up' : 'chevron-down'} size={20} color={theme.colors.neutral.secondary}/>
								</View>

								{open === item.number && <Text style={styles.answer}>{item.answer}</Text>}
							</Pressable>
						)
					)
				}

				{items.length === 0 && <Text style={styles.text}>{translate('help.empty')}</Text>}
			</View>

			<View style={styles.support}>
				<Icon name="chat" size={28} color={theme.colors.action.link}/>

				<View style={styles.support_text}>
					<Text style={styles.support_title}>{translate('help.stillNeed')}</Text>
					<Text style={styles.support_body}>{translate('help.chatText')}</Text>
				</View>
			</View>

			<Button title={translate('help.chat')} onPress={() => router.push('/support')}/>
		</Screen>
	);
}



export { HelpScreen };
