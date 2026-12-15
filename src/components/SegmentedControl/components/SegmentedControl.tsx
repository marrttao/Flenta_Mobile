import type { AppTheme } from '@/features/theme';

import { View, Text, Pressable } from 'react-native';
import { useThemedStyles } from '@/features/theme';



const createStyles = (theme: AppTheme) =>
(
    {
        container:
        {
            flexDirection: 'row',
            gap: theme.spacing.sm
        },

        item:
        {
            padding: theme.spacing.md,

            alignItems: 'center',
            flex: 1,

            backgroundColor: theme.colors.neutral.base,

            borderRadius: theme.radii.lg
        },
        activeItem:
        {
            backgroundColor: theme.colors.action.secondary
        },

        text:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.smallButtonText
        },
        activeText:
        {
            color: theme.colors.action.primary,
        },
    }
);



interface SegmentedControlProps
{
    options: string[];
    value: string;
    
    onChange: (value: string) => void
}



function SegmentedControl({ options, value, onChange }: SegmentedControlProps)
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);
    
    return (
        <View style={styles.container}>
            {
                options.map
                (
                    (option) =>
                    (
                        <Pressable key={option} style={[styles.item, value === option && styles.activeItem]} onPress={() => onChange(option)}>
                            <Text style={[styles.text, value === option && styles.activeText]}>{option}</Text>
                        </Pressable>
                    )
                )
            }
        </View>
    );
}


export type { SegmentedControlProps };

export { SegmentedControl };