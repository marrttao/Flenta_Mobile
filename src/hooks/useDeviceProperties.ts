import { useMemo } from 'react';
import { useWindowDimensions, Platform } from 'react-native';



function useDeviceProperties()
{
  const { width, height, scale, fontScale } = useWindowDimensions();

    return useMemo
    (
        () =>
        (
            {
                width,
                height,
                scale,
                fontScale,
                
                isLandscape: width > height,
                isPortrait: height >= width,
                isTablet: Math.min(width, height) >= 600,
                isSmallScreen: width < 375,

                isIOS: Platform.OS === 'ios',
                isAndroid: Platform.OS === 'android',
            }
        ),
        [width, height, scale, fontScale]
    );
};



export { useDeviceProperties };