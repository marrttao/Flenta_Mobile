import type { AppTheme } from '@/features/theme/types';

import { useTheme, useThemedStyles } from '@/features/theme';

import { View, StyleProp, ViewStyle } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
        container:
        {
            flexDirection: 'row',
            gap: theme.spacing.xs
        },
        step:
        {
            height: theme.iconSizes.sm / 4,

            flex: 1,
            
            borderRadius: theme.radii.sm / 2
        }
    }
);



interface ProgressBarProps
{
    countOfSteps: number;
    currentStep: number;

    activeColor?: string;
    
    style?: StyleProp<ViewStyle>;
}



function ProgressBar({ countOfSteps, currentStep, activeColor, style }: ProgressBarProps)
{
    const { theme } = useTheme();
    
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const barColor = activeColor || theme.colors.action.primary;

    return (
        <View style={[styles.container, style]}>
        {
            (
                Array.from({ length: countOfSteps }, (_, index) => index + 1)).map
                (
                    (step) =>
                    (
                        <View 
                            key={step} 
                            style=
                            {
                                [
                                    styles.step, 
                                    { backgroundColor: step <= currentStep ? barColor : theme.colors.neutral.divider }
                                ]
                            }
                        />
                    )
                )
            }
        </View>
    );
}



export type { ProgressBarProps };

export { ProgressBar };