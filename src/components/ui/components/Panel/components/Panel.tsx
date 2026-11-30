import type { PropsWithChildren } from 'react';
import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';
import { useTheme } from '@/features/theme/index';

import { renderChildren } from '../../../utils/renderChildren';

import { View } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		card:
		{
			padding: theme.spacing.lg,
			gap: theme.spacing.md,

			backgroundColor: theme.colors.neutral.base,

			borderRadius: theme.radii.xl,
			borderWidth: 1,
			borderColor: theme.colors.neutral.divider,
		},

		text:
		{
			...theme.typography.bodyText,
            
			color: theme.colors.neutral.secondary,
		},
	}
);



interface PanelProps {}



function Panel({ children }: PropsWithChildren<PanelProps>)
{
	const { theme } = useTheme();

	const styles = useThemedStyles(createStyles);

	return <View style={styles.card}>{renderChildren(children, theme)}</View>;
}



export type { PanelProps };

export { Panel };