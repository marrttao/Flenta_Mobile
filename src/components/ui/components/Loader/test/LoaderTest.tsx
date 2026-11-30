import { useState } from 'react';

import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Text, View } from 'react-native';
import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { Button } from '../../Button/components/Button';
import { Loader } from '../components/Loader';



const createStyles = (theme: AppTheme) =>
(
	{
		heading:
		{
			...theme.typography.h6,
			color: theme.colors.neutral.primary,
		},

		row:
		{
			flexDirection: 'row' as const,
			flexWrap: 'wrap' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.lg,
		},
	}
);



function LoaderTest()
{
	const styles = useThemedStyles(createStyles);
	const [overlayVisible, setOverlayVisible] = useState(false);

	const showOverlay = () =>
	{
		setOverlayVisible(true);
		setTimeout(() => setOverlayVisible(false), 3000);
	};

	return (
		<Page title="Loader Test">
			<Panel>
				<Text style={styles.heading}>Without labels</Text>
				<View style={styles.row}>
					<Loader size="small"/>
					<Loader size="medium"/>
					<Loader size="large"/>
				</View>
			</Panel>

			<Panel>
				<Text style={styles.heading}>With labels</Text>
				<View style={styles.row}>
					<Loader size="small" label="Loading small..."/>
					<Loader size="medium" label="Loading medium..."/>
					<Loader size="large" label="Loading large..."/>
				</View>
			</Panel>

			<Panel>
				<Text style={styles.heading}>Overlay</Text>
				<Button title="Show overlay (3s)" onPress={showOverlay}/>
			</Panel>

			<Loader overlay={overlayVisible} label="Loading overlay..."/>
		</Page>
	);
}



export { LoaderTest };