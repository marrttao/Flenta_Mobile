import { router } from 'expo-router';

import type { AppTheme } from '@/features/theme/types';

import { useMemo } from 'react';
import { useTheme, useThemedStyles } from '@/features/theme';
import { useTranslation } from '@/features/localization';
import { useToast } from '@/components/ui';
import { useKyc } from '../providers/KycProvider';

import { View, Text } from 'react-native';
import { Loader, Button } from '@/components/ui';

import ScanLineIcon from '@/assets/icons/scan-line.svg';
import ScanFaceIcon from '@/assets/icons/scan-face.svg';
import ClockIcon from '@/assets/icons/clock.svg';
import ShieldTickIcon from '@/assets/icons/shield-tick.svg'
import AlertCircleIcon from '@/assets/icons/alert-circle.svg'



const createStyles = (theme: AppTheme) =>
(
	{
		splashView:
		{
			flexDirection: 'row',
			justifyContent: 'center',
			alignItems: 'center',

			padding: theme.spacing.lg,
			
			backgroundColor: theme.colors.neutral.base,
			
			borderRadius: theme.radii.lg,
			borderWidth: 1,
			borderColor: theme.colors.neutral.divider,
		},
		splashIconWrapper:
		{
			width: theme.iconSizes.md * 2,
			height: theme.iconSizes.md * 2,
			
			marginRight: theme.spacing.md,

			alignItems: 'center',
			justifyContent: 'center',
			
			borderRadius: theme.radii.lg,
		},
		splashIcon:
		{
			width: theme.iconSizes.lg,
			height: theme.iconSizes.lg
		},

		content:
		{
			flex: 1,
			gap: theme.spacing.xxs,
		},
		title:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.bodyText,
		},
		subtitle:
		{
			color: theme.colors.neutral.secondary,

			...theme.typography.secondaryLabel,
		},

		buttonIcon:
		{
			width: theme.iconSizes.xl / 2,
			height: theme.iconSizes.xl / 2
		},
		button:
		{
			marginTop: theme.spacing.md
		}
	}
);



type CardState = 'action_required' | 'verifying' | 'verified' | 'error';

interface KycStatusCardProps
{
    /** Resolve to false to stay on the current flow instead of opening KYC. */
    onBeforeNavigate?: () => void | boolean | Promise<void | boolean>;
}



function KycStatusCard({ onBeforeNavigate }: KycStatusCardProps)
{
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);
	
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { showToast } = useToast();

	const kyc = useKyc();
	
	const state: CardState = useMemo
	(
		() =>
		{
			if (!kyc.status) { return 'action_required'; }

			switch (kyc.status.status)
			{
				case 'Verified': { return 'verified'; }
				case 'InProgress': case 'PendingReview': { return 'verifying'; }
				case 'Rejected': case 'NeedsResubmission': case 'Expired': { return 'error'; }
				default: { return 'action_required'; }
			}
		}, [kyc.status]
	);

	// const kyc = { pending: false }
	// const state: CardState = 'verified';

	const config =
	{
		action_required:
		{
			icon: <ScanFaceIcon color={theme.colors.action.primary} style={styles.splashIcon}/>,
			iconBackgroundColor: theme.colors.action.secondary,
		},
		verifying:
		{
			icon: <ClockIcon color={theme.colors.feedback.color.warning} style={styles.splashIcon}/>,
			iconBackgroundColor: theme.colors.feedback.bg.warning,
		},
		verified:
		{
			icon: <ShieldTickIcon color={theme.colors.feedback.color.success} style={styles.splashIcon}/>,
			iconBackgroundColor: theme.colors.feedback.bg.success,
		},
		error:
		{
			icon: <AlertCircleIcon color={theme.colors.feedback.color.error } style={styles.splashIcon}/>,
			iconBackgroundColor: theme.colors.feedback.bg.error,
		}
	}[state];

	const handlePress = async () =>
	{
        try
		{
            if (onBeforeNavigate && await onBeforeNavigate() === false) { return; }
            switch (state)
			{
				case 'verified': case 'verifying': case 'error': router.push('/kyc/status');
				default: router.push('/kyc/personal-details');
			}
        }
		catch (error)
		{
            showToast
			(
				{
					type: 'error',
					title: translate('auth.errors.generic.description'),
					message: error instanceof Error ? error.message : '',
				}
			);
        }
    };

	return (
		<View>
			<View style={styles.splashView}>
				{
					kyc.pending ?
					<Loader size="small"/>
					:
					(
						<>
							<View style={[styles.splashIconWrapper, { backgroundColor: config.iconBackgroundColor }]}>{config.icon}</View>

							<View style={styles.content}>
								<Text style={styles.title}>{translate(`kyc.components.kyc_status_card.${state}.title`)}</Text>
								<Text style={styles.subtitle}>{translate(`kyc.components.kyc_status_card.${state}.subtitle`)}</Text>
							</View>
						</>
					)
				}
			</View>

			<Button
				title={translate(`kyc.components.kyc_status_card.${state}.button_title`)}

				icon
				iconPosition="right"
				Icon={ScanLineIcon}
				iconStyles={styles.buttonIcon}

				buttonStyle={styles.button}

				disabled={kyc.pending}
				onPress={handlePress}
			/>
		</View>
	);
}



export { KycStatusCard };