import type { AppTheme } from '@/features/theme/types';

import { useEffect, useRef, useState } from 'react';
import { useThemedStyles } from '@/features/theme';
import { useTheme } from '@/features/theme';

import { Animated, Text, LayoutAnimation, Platform, UIManager } from 'react-native';



if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) { UIManager.setLayoutAnimationEnabledExperimental(true); }



const createStyles = (theme: AppTheme) =>
(
	{
		base:
		{
			marginTop: -theme.radii.lg, 
			
			paddingTop: theme.radii.lg + theme.spacing.sm, 
			paddingHorizontal: theme.spacing.md,
			paddingBottom: theme.spacing.sm,
			
			borderBottomLeftRadius: theme.radii.lg,
			borderBottomRightRadius: theme.radii.lg,
			
			...theme.typography.bodyText,

			overflow: 'hidden',
			zIndex: theme.zIndex.underbase
		},

		error:
		{
			backgroundColor: theme.colors.feedback.bg.error,
		},
		success:
		{
			backgroundColor: theme.colors.feedback.bg.success,
		},
		
		text:
		{
			color: theme.colors.neutral.primary,
		}
	}
);



interface MessageProps
{
	error?: string;
	text?: string;
}



function Message({ error, text }: MessageProps)
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);
    const { theme } = useTheme();

    const hasContent = !!(error || text);
    const [content, setContent] = useState<{ error?: string; text?: string } | null>(() => error ? { error } : text ? { text } : null);
    const [prevHasContent, setPrevHasContent] = useState(hasContent);

    if (hasContent !== prevHasContent)
    {
        setPrevHasContent(hasContent);
        if (hasContent) { setContent({ error, text }); }
    }

    const [opacity] = useState(() => new Animated.Value(content ? 1 : 0));
    const [translateY] = useState(() => new Animated.Value(content ? 0 : -10));

    useEffect
    (
        () =>
        {
            if (hasContent)
            {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

                Animated.parallel
                (
                    [
                        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
                        Animated.timing(translateY, { toValue: 0, duration: 200, useNativeDriver: true })
                    ]
                ).start();
            }
            else if (content)
            {
                Animated.parallel
                (
                    [
                        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
                        Animated.timing(translateY, { toValue: -10, duration: 200, useNativeDriver: true })
                    ]
                ).start
                (
                    ({ finished }) =>
                    {
                        if (finished)
                        {
                            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                            setContent(null);
                        }
                    }
                );
            }
        },
        [hasContent, content, opacity, translateY]
    );

    if (!content) { return null; }

    return (
        <Animated.View style={[styles.base, content.error ? styles.error : styles.success, { opacity, transform: [{ translateY }] }]}>
            <Text accessibilityRole={content.error ? 'alert' : undefined} style={[styles.text, { color: theme.colors.feedback.color.error }]}>{content.error || content.text}</Text>
        </Animated.View>
    );
}



export type { MessageProps };

export { Message };