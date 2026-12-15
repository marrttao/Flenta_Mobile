import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { AppState, Keyboard, View } from 'react-native';

import { activityTracker } from '../utils/activityTracker';



interface ActivityTrackingViewProps
{
	children: ReactNode;
}



function ActivityTrackingView({ children }: ActivityTrackingViewProps)
{
	useEffect
	(
		() =>
		{
			const appStateSub = AppState.addEventListener
            (
                'change', state =>
                {
                    if (state === 'active') { activityTracker.touch(); }
                }
            );
			const keyboardSub = Keyboard.addListener
            (
                'keyboardDidShow', () =>
                {
                    activityTracker.touch();
                }
            );

			return () => { appStateSub.remove(); keyboardSub.remove(); };
		},
		[]
	);

	return (
		<View style={{ flex: 1 }} onStartShouldSetResponderCapture={() => { activityTracker.touch(); return false; }}>
			{children}
		</View>
	);
}



export type { ActivityTrackingViewProps };

export { ActivityTrackingView };