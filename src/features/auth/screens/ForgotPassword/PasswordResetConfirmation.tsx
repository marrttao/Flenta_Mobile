import { router } from 'expo-router';

import type { AppTheme } from "@/features/theme";

import { useCallback } from 'react';
import { useThemedStyles } from "@/features/theme";
import { useTranslation } from "@/features/localization";

import { View, Text } from "react-native";
import { Page, Button } from "@/components/ui";
import { HeaderWithBack } from "@/components/Header";
import { BadgeMessage } from '@/components/BadgeMessage';

import CheckCircleIcon from '@/assets/icons/check-circle.svg';



const createStyles = (theme: AppTheme) =>
(
	{
        innerMain:
		{
			height: "100%",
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
            
            backgroundColor: theme.colors.feedback.bg.success,
            
            borderRadius: theme.radii.xxl
        },
        icon:
        {
            width: theme.iconSizes.xxl,
            height: theme.iconSizes.xxl,

            color: theme.colors.feedback.color.success
        },

        headerView:
        {
            gap: theme.spacing.sm,
            marginBottom: theme.spacing.xxl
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

        footerView:
        {
            marginTop: 'auto',
            gap: theme.spacing.md
        }
    }
);



function PasswordResetConfirmation()
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();


    
    const handleButton = useCallback(() => { router.replace('/auth/log-in'); }, [router]);

    return (
        <Page title={translate('auth.forgot_password.password_reset_confirmation.title')} non_scrollable>
            <View style={styles.innerMain}>
                <HeaderWithBack textForBackButton={translate('auth.log_in.header.title')} onBackPress={handleButton}/>
                    
                <View style={styles.iconView}>
                    <View style={styles.iconWrapper}>
                        <CheckCircleIcon style={styles.icon}/>
                    </View>
                </View>

                <View style={styles.headerView}>
                    <Text style={styles.titleText}>{translate('auth.forgot_password.password_reset_confirmation.title')}</Text>
                    <Text style={styles.descriptionText}>{translate('auth.forgot_password.password_reset_confirmation.header.description')}</Text>
                </View>

                <BadgeMessage translation_root='auth.forgot_password.password_reset_confirmation'/>

                <View style={styles.footerView}>
                    <Button title={translate('common.continue')} onPress={handleButton}/>
                </View>
            </View>
        </Page>
    );
}



export { PasswordResetConfirmation };