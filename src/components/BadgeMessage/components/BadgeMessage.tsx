import { ComponentType } from "react";
import { SvgProps } from "react-native-svg";
import type { AppTheme } from "@/features/theme";

import { useThemedStyles } from "@/features/theme";
import { useTranslation } from "@/features/localization";

import { View, Text } from "react-native";

import ShieldTickIcon from '@/assets/icons/shield-tick.svg';



const createStyles = (theme: AppTheme) =>
(
	{
        badgeView:
        {
            paddingVertical: theme.spacing.lg,
            paddingHorizontal: theme.spacing.lg,

            flexDirection: 'row',
            gap: theme.spacing.md,

            backgroundColor: theme.colors.action.secondary,

            borderRadius: theme.radii.lg
        },
        badge:
        {
            width: theme.iconSizes.md,
            height: theme.iconSizes.md,

            alignSelf: 'center',

            color: theme.colors.action.primary
        },
        badgeTitle:
        {
            color: theme.colors.neutral.primary,

            ...theme.typography.inputLabel
        },
        badgeDescription:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.secondaryLabel
        },
    }
);



interface BadgeTextProps
{
    translation_root: string;
    
    Icon?: ComponentType<SvgProps>
}



function BadgeMessage({ translation_root, Icon=ShieldTickIcon }: BadgeTextProps)
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();

    return (
        <View style={styles.badgeView}>
            <Icon style={styles.badge}/>

            <View>
                <Text style={styles.badgeTitle}>{translate(`${translation_root}.badge.title`)}</Text>
                <Text style={styles.badgeDescription}>{translate(`${translation_root}.badge.description`)}</Text>
            </View>
        </View>
    );
}



export { BadgeMessage };