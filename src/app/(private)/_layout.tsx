import { Redirect, Stack } from 'expo-router';
import { Loader, Page } from '../../components/ui';
import { useAuth } from '../../features/auth/providers/AuthProvider';
import { useKyc } from '../../features/kyc/providers/KycProvider';
import { useTheme } from '../../features/theme';



export default function PrivateLayout()
{
	const auth = useAuth();
	const kyc = useKyc();
	const { theme } = useTheme();

	if (auth.isRestoringSession) return <Page title="Flenta"><Loader overlay/></Page>;
	if (!auth.user) return <Redirect href="/auth/log-in" />;
	if (kyc.pending) return <Page title="Перевірка доступу"><Loader overlay/></Page>;
	if (!kyc.status?.canAccess) return <Redirect href="/kyc" />;

	const legacyHeader = { headerShown: true, headerStyle: { backgroundColor: theme.colors.neutral.base }, headerTintColor: theme.colors.neutral.primary };

	return (
		<Stack key={auth.user.id} screenOptions={{ headerShown: false, animation: 'fade' }}>
			<Stack.Screen name="banking" options={{ ...legacyHeader, title: 'Мій банк' }} />
			<Stack.Screen name="finance" options={{ ...legacyHeader, title: 'Фінанси' }} />
			<Stack.Screen name="tests" options={{ ...legacyHeader, title: 'Tests' }} />
		</Stack>
	);
}
