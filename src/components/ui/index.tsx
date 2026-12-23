// import { useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
// import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';

// export const styles = StyleSheet.create({
//   safe: { flex: 1, backgroundColor: '#f4f7fc' }, page: { padding: 20, gap: 16, paddingBottom: 48, width: '100%', maxWidth: 700, alignSelf: 'center' },
//   title: { fontSize: 28, fontWeight: '700', color: '#132744' }, heading: { fontSize: 20, fontWeight: '600', color: '#132744' },
//   text: { fontSize: 16, color: '#263a53', lineHeight: 24 }, muted: { color: '#5b6b80', fontSize: 14, lineHeight: 21 },
//   card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, gap: 12, borderWidth: 1, borderColor: '#dde5f0' },
//   row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
//   button: { backgroundColor: '#2363d8', paddingHorizontal: 18, paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
//   secondary: { backgroundColor: '#e4ecfa' }, buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' }, secondaryText: { color: '#183963' },
//   input: { backgroundColor: '#fff', borderColor: '#b7c7dc', borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16, color: '#132744' },
//   error: { color: '#a42535', fontSize: 15, lineHeight: 22 }, success: { color: '#1d6748', fontSize: 15, lineHeight: 22 },
// });

// function renderChildren(children: ReactNode): ReactNode {
//   return typeof children === 'string' || typeof children === 'number'
//     ? <Text style={styles.text}>{children}</Text>
//     : children;
// }

// export function Page({ title, children, headerShown = false }: PropsWithChildren<{ title: string; headerShown?: boolean }>) {
//   return <SafeAreaView style={styles.safe} edges={headerShown ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}><KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//     <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled"><Text accessibilityRole="header" style={styles.title}>{title}</Text>{renderChildren(children)}</ScrollView>
//   </KeyboardAvoidingView></SafeAreaView>;
// }
// export function Panel({ children }: PropsWithChildren) { return <View style={styles.card}>{renderChildren(children)}</View>; }
// export function Button({ title, onPress, disabled, secondary = false }: { title: string; onPress: () => void; disabled?: boolean; secondary?: boolean }) {
//   return <Pressable accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled) }} disabled={disabled} onPress={onPress}
//     style={({ pressed }) => [styles.button, secondary && styles.secondary, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}>
//     <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text></Pressable>;
// }
// export function Field({ label, ...props }: TextInputProps & { label: string }) {
//   return <View style={{ gap: 6 }}><Text style={styles.muted}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor="#78899e" style={styles.input} {...props} /></View>;
// }
// export function Message({ error, text }: { error?: string; text?: string }) {
//   return <>{error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}{text ? <Text style={styles.success}>{text}</Text> : null}</>;
// }
// export function Loading() { return <ActivityIndicator accessibilityLabel="Завантаження" size="large" color="#2363d8" />; }
// export function useAction() {
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState('');
//   const [message, setMessage] = useState('');
//   const locked = useRef(false);
//   const run = async (action: () => Promise<void>) => {
//     if (locked.current) return;
//     locked.current = true; setBusy(true); setError(''); setMessage('');
//     try { await action(); } catch (failure) { setError(failure instanceof Error ? failure.message : 'Не вдалося виконати дію.'); }
//     finally { locked.current = false; setBusy(false); }
//   };
//   return { busy, error, message, setMessage, run };
// }

import { Text } from 'react-native';
export function Message({ error, text }: { error?: string; text?: string }) { return <Text>{error}</Text>; }


export type { PageProps } from './components/Page';
export type { PanelProps } from './components/Panel';
export type { ButtonProps } from './components/Button';
export type { UseActionResult } from './hooks/useAction';

export { Page } from './components/Page';
export { Panel } from './components/Panel';
export { Button } from './components/Button';
export { useAction } from './hooks/useAction';

// Field
export type { FieldProps, FieldBlurToast } from './components/Field';
export type { PhoneFieldProps } from './components/Field';
export type { PasswordFieldProps } from './components/Field';
export type { DateFieldProps } from './components/Field';
export type { EmailFieldProps } from './components/Field';
export type { TaxFieldProps } from './components/Field';

export { MIN_PASSWORD_LENGTH } from './components/Field';

export { normalizePhone, isValidPhone } from './components/Field';
export { normalizeEmail, isValidEmail } from './components/Field';
export { normalizeTax, isValidTax } from './components/Field';

export { Field } from './components/Field';
export { PhoneField } from './components/Field';
export { PasswordField } from './components/Field';
export { DateField } from './components/Field';
export { EmailField } from './components/Field';
export { TaxField } from './components/Field';

// Loader
export type { LoaderProps } from './components/Loader';
export { Loader } from './components/Loader';

// Modal
export type { BasicModalProps } from './components/Modal';
export type { ConfirmModalProps } from './components/Modal';
export type { DateTimePickerModalProps } from './components/Modal';

export { BasicModal } from './components/Modal';
export { ConfirmModal } from './components/Modal';
export { DateTimePickerModal } from './components/Modal';

// Toast
export type { ToastType, ToastOptions, ToastItemData, ToastContextValue } from './components/Toast';
export { useToast } from './components/Toast';
export { ToastProvider } from './components/Toast';

export { Screen } from './components/Screen/components/Screen';
export type { ScreenProps } from './components/Screen/components/Screen';

export { SettingRow } from './components/SettingRow/components/SettingRow';
export type { SettingRowProps } from './components/SettingRow/components/SettingRow';

export { Segmented } from './components/Segmented/components/Segmented';
export type { SegmentedProps, SegmentedOption } from './components/Segmented/components/Segmented';

export { Icon } from './components/Icon/components/Icon';
export type { IconName, IconProps } from './components/Icon/components/Icon';

export { SectionHeader } from './components/SectionHeader/components/SectionHeader';
export type { SectionHeaderProps } from './components/SectionHeader/components/SectionHeader';

export { BottomNav } from './components/BottomNav/components/BottomNav';
 
// @deprecated - legacy hardcoded StyleSheet, kept for backward compatibility only.
export { styles } from './components/legacy/styles';