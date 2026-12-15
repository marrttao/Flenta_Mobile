import { router } from 'expo-router';

import type { AppTheme } from '@/features/theme/types';

import { useMemo } from 'react';
import { useTheme, useThemedStyles } from '@/features/theme';
import { useTranslation } from '@/features/localization';
import { useKyc } from '@/features/kyc/providers/KycProvider';
import { useAuth } from '@/features/auth/providers/AuthProvider';

import { View, Text } from 'react-native';
import { Redirect } from 'expo-router';
import { Page, Button, Loader } from '@/components/ui';
import { ProgressBar } from '@/components/ProgressBar';
import { HeaderWithBack } from '@/components/Header';

import ClockIcon from '@/assets/icons/clock.svg';
import ShieldTickIcon from '@/assets/icons/shield-tick.svg';
import AlertCircleIcon from '@/assets/icons/alert-circle.svg';

import CheckIcon from '@/assets/icons/check.svg'


type KycStatusState = 'verifying' | 'verified' | 'error';



const createStyles = (theme: AppTheme) =>
(
	{
		innerMain:
		{
			height: "100%",
		},

		headerView:
		{
			gap: theme.spacing.sm
		},
		stepText:
		{
			color: theme.colors.action.primary,

			...theme.typography.secondaryLabel
		},
		titleText:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.h2
		},
		descriptionText:
		{
			color: theme.colors.neutral.secondary,

			...theme.typography.bodySmall
		},

		iconView:
		{
			marginVertical: theme.spacing.xxl,
			paddingVertical: theme.spacing.xxl,

			alignItems: 'center',
		},
		iconWrapper:
		{
			width: (theme.iconSizes.xl * 3) + (theme.iconSizes.sm / 2),
			height: (theme.iconSizes.xl * 3) + (theme.iconSizes.sm / 2),

			alignItems: 'center',
			justifyContent: 'center',

			borderRadius: theme.radii.xxl
		},
		icon:
		{
			width: theme.iconSizes.xxl,
			height: theme.iconSizes.xxl,
		},

		contentView:
		{
			gap: theme.spacing.lg
		},

		cardView:
		{
			backgroundColor: theme.colors.neutral.base,

			padding: theme.spacing.lg,
			gap: theme.spacing.lg,

			borderRadius: theme.radii.xl
		},
		cardTitle:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.h6
		},

		row:
		{
			flexDirection: 'row',
			alignItems: 'center',

			gap: theme.spacing.md
		},
		rowText:
		{
			flex: 1,
			flexShrink: 1,

			color: theme.colors.neutral.primary,

			...theme.typography.bodySmall
		},
		rowIcon:
		{
			width: theme.iconSizes.md,
			height: theme.iconSizes.md
		},

		cardProgressTrack:
		{
			height: 4,

			backgroundColor: theme.colors.neutral.divider,

			borderRadius: theme.radii.full,
			overflow: 'hidden'
		},
		cardProgressFill:
		{
			width: '50%',
			height: '100%',

			backgroundColor: theme.colors.action.primary,

			borderRadius: theme.radii.full
		},

		errorCard:
		{
			backgroundColor: theme.colors.feedback.bg.error,

			padding: theme.spacing.lg,
			gap: theme.spacing.sm,

			borderRadius: theme.radii.xl
		},
		errorCardHeader:
		{
			flexDirection: 'row',
			alignItems: 'center',

			gap: theme.spacing.sm
		},
		errorCardTitle:
		{
			flex: 1,

			color: theme.colors.neutral.primary,

			...theme.typography.bodyText
		},
		errorCardDescription:
		{
			color: theme.colors.neutral.secondary,

			paddingLeft: theme.iconSizes.md + theme.spacing.sm,

			...theme.typography.bodySmall
		},

		footerView:
		{
			marginTop: 'auto',
			gap: theme.spacing.md
		}
	}
);



function KycStatusScreen()
{
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	const { theme } = useTheme();
	const { translate } = useTranslation();
	const kyc = useKyc();
	const auth = useAuth();

	const state: KycStatusState = useMemo
	(
		() =>
		{
			if (!kyc.status) { return 'verifying'; }

			switch (kyc.status.status)
			{
				case 'Verified': return 'verified';
				case 'InProgress': case 'PendingReview': return 'verifying';
				case 'Rejected': case 'NeedsResubmission': case 'Expired': return 'error';

				default: return 'verifying';
			}
		},
		[kyc.status]
	);

	const config =
	{
		verifying:
		{
			icon: <ClockIcon color={theme.colors.feedback.color.warning} style={styles.icon} />,
			iconBackgroundColor: theme.colors.feedback.bg.warning,
		},
		verified:
		{
			icon: <ShieldTickIcon color={theme.colors.feedback.color.success} style={styles.icon} />,
			iconBackgroundColor: theme.colors.feedback.bg.success,
		},
		error:
		{
			icon: <AlertCircleIcon color={theme.colors.feedback.color.error} style={styles.icon} />,
			iconBackgroundColor: theme.colors.feedback.bg.error,
		},
	}
	[state];

	const userName =
		(auth.user as any)?.fullName?.split?.(' ')?.[0]
		|| (auth.user as any)?.firstName
		|| '';

	const subtitle =
		state === 'verified'
		? translate('kyc.status.verified.subtitle').replace('{name}', userName || 'there')
		: translate(`kyc.status.${state}.subtitle`);

	const errorReason =
		(kyc.status as any)?.reason
		|| translate('kyc.status.error.reason_default');

	const handleBackSignUp = () =>
	{
		router.replace('/auth/sign-up');
	};

	const handleSupport = () => { router.push('/support' as any); };

	if (!auth.user) { return <Redirect href="/auth/log-in"/>; }

	return (
		<Page title={translate('kyc.status.header')} non_scrollable>
			<View style={styles.innerMain}>
				<View style={styles.headerView}>
					<HeaderWithBack textForBackButton={translate('kyc.status.header')}/>

					<ProgressBar countOfSteps={3} currentStep={3}/>

					<Text style={styles.stepText}>{translate(`kyc.status.${state}.step`).toUpperCase()}</Text>
					<Text style={styles.titleText}>{translate(`kyc.status.${state}.title`)}</Text>
					<Text style={styles.descriptionText}>{subtitle}</Text>
				</View>

				<View style={styles.iconView}>
					<View style={[styles.iconWrapper, { backgroundColor: config.iconBackgroundColor }]}>
						{config.icon}
					</View>
				</View>

				{
                    state === 'verifying' &&
                    (
                        <View style={styles.cardView}>
                            <View style={styles.row}>
                                <CheckIcon color={theme.colors.feedback.color.success} style={styles.rowIcon}/>
                                <Text style={styles.rowText}>{translate('kyc.status.verifying.details_received')}</Text>
                            </View>

                            <View style={styles.row}>
                                <CheckIcon color={theme.colors.feedback.color.success} style={styles.rowIcon}/>
                                <Text style={styles.rowText}>{translate('kyc.status.verifying.documents_uploaded')}</Text>
                            </View>

                            <View style={styles.row}>
                                <ClockIcon color={theme.colors.feedback.color.warning} style={styles.rowIcon}/>
                                <Text style={styles.rowText}>{translate('kyc.status.verifying.in_progress')}</Text>
                            </View>

                            <View style={styles.cardProgressTrack}>
                                <View style={styles.cardProgressFill}/>
                            </View>
                        </View>
                    )
                }

				{
                    state === 'verified' &&
                    (
                        <View style={styles.cardView}>
                            <Text style={styles.cardTitle}>{translate('kyc.status.verified.unlocked_title')}</Text>

                            <View style={styles.row}>
								<CheckIcon color={theme.colors.feedback.color.success} style={styles.rowIcon}/>
                                <Text style={styles.rowText}>{translate('kyc.status.verified.item_transfers')}</Text>
                            </View>

                            <View style={styles.row}>
								<CheckIcon color={theme.colors.feedback.color.success} style={styles.rowIcon}/>
                                <Text style={styles.rowText}>{translate('kyc.status.verified.item_accounts')}</Text>
                            </View>

                            <View style={styles.row}>
								<CheckIcon color={theme.colors.feedback.color.success} style={styles.rowIcon}/>
                                <Text style={styles.rowText}>{translate('kyc.status.verified.item_cards')}</Text>
                            </View>
                        </View>
                    )
                }

				{
                    state === 'error' &&
                    (
                        <View style={styles.contentView}>
                            <View style={styles.errorCard}>
                                <View style={styles.errorCardHeader}>
                                    <AlertCircleIcon color={theme.colors.feedback.color.error} width={theme.iconSizes.md} height={theme.iconSizes.md}/>
                                    <Text style={styles.errorCardTitle}>{translate('kyc.status.error.reason_title')}</Text>
                                </View>
                                <Text style={styles.errorCardDescription}>{errorReason}</Text>
                            </View>
                        </View>
                    )
                }

				<View style={styles.footerView}>
					{
                        state === 'verifying' &&
                        (
                            <Button
                                title={translate('kyc.status.verifying.button')}

                                icon
                                iconPosition='left'
                                secondary

                                onPress={handleBackSignUp}
                            />
                        )
                    }

                    {
                        state === 'verified' &&
                        (
                            <Button
                                title={translate('kyc.status.verified.button')}

                                icon
                                iconPosition='right'

                                onPress={handleBackSignUp}
                            />
                        )
                    }

					{
                        state === 'error' &&
                        (
                            <>
                                <Button
                                    title={translate('kyc.status.error.retry')}

                                    icon
                                    iconPosition='right'

                                    onPress={() => router.replace('/kyc/personal-details')}
                                />

                                <Button
                                    title={translate('kyc.status.error.contact_support')}

                                    secondary

                                    onPress={handleSupport}
                                />
                            </>
                        )
                    }
				</View>

				{ kyc.pending && <Loader overlay/> }
			</View>
		</Page>
	);
}



export { KycStatusScreen };