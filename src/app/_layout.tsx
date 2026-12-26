import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    useFonts,
} from '@expo-google-fonts/manrope';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ActivityTrackingView } from '@/components/ActivityTracking';
import { ToastProvider } from '../components/ui/index';
import { AuthProvider } from '../features/auth/providers/AuthProvider';
import { IdleTimeoutHost } from '../features/auth/components/IdleTimeoutHost';
import { OperationConfirmationHost } from '../features/auth/components/OperationConfirmationHost';
import { KycProvider } from '../features/kyc/providers/KycProvider';
import { LocalizationProvider } from '../features/localization/index';
import { PreferencesProvider } from '../features/preferences/index';
import { SplashOverlay } from '../features/splash';
import { ThemeProvider, useTheme } from '../features/theme/index';

if (__DEV__) {
    void import('../features/testing/registrations');
}

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            staleTime: 60_000,
        },
    },
});

function RootLayout() {
    const [loaded, error] = useFonts({
        'Manrope-Regular': Manrope_400Regular,
        'Manrope-Medium': Manrope_500Medium,
        'Manrope-SemiBold': Manrope_600SemiBold,
        'Manrope-Bold': Manrope_700Bold,
        'Manrope-ExtraBold': Manrope_800ExtraBold,
    });

    const [splashDone, setSplashDone] = useState(false);

    useEffect(() => {
        if (loaded || error) {
            void SplashScreen.hideAsync();
        }
    }, [loaded, error]);

    if (!loaded && !error) {
        return null;
    }

    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <LocalizationProvider>
                    <ThemedApp />

                    {!splashDone && (
                        <SplashOverlay onFinish={() => setSplashDone(true)} />
                    )}
                </LocalizationProvider>
            </ThemeProvider>
        </SafeAreaProvider>
    );
}

function ThemedApp() {
    const { scheme } = useTheme();

    return (
        <>
            <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />

            <ActivityTrackingView>
                <ToastProvider>
                    <PreferencesProvider>
                        <QueryClientProvider client={queryClient}>
                            <AuthProvider>
                                <KycProvider>
                                    <Stack screenOptions={{ headerShown: false }} />
                                    <IdleTimeoutHost />
                                    <OperationConfirmationHost />
                                </KycProvider>
                            </AuthProvider>
                        </QueryClientProvider>
                    </PreferencesProvider>
                </ToastProvider>
            </ActivityTrackingView>
        </>
    );
}
export default RootLayout;