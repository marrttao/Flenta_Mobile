import type { AppTheme } from '@/features/theme/types';

import { useThemedStyles } from '@/features/theme';

import { View, Text } from 'react-native';

import CheckIcon from '@/assets/icons/check.svg';
import XIcon from '@/assets/icons/x.svg'; 



const createStyles = (theme: AppTheme) =>
(
    {
        requirementRow:
        {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm,
        },
        icon:
        {
            width: theme.iconSizes.sm,
            height: theme.iconSizes.sm
        },
        requirementText:
        {
            ...theme.typography.bodySmall,
        }
    }
);


interface RequirementRowProps
{
    met: boolean;
    text: string;
    theme: AppTheme;
    styles: any;
}



function RequirementRow({ met, text, theme }: RequirementRowProps)
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const color = met ? theme.colors.feedback.color.success : theme.colors.neutral.secondary;
    const Icon = met ? CheckIcon : XIcon;

    return (
        <View style={styles.requirementRow}>
            <Icon style={styles.icon} color={color} />
            <Text style={[styles.requirementText, { color }]}>{text}</Text>
        </View>
    );
}



export { RequirementRow };