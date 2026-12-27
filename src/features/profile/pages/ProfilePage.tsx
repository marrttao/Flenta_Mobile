import { useCallback, useEffect, useState } from 'react';
import { Link } from 'expo-router';
import { Text } from 'react-native';
import { Button, Field, Loader, Message, Page, Panel, styles, useAction } from '../../../components/ui';
import { useAuth } from '../../auth/providers/AuthProvider';
import { profileApi } from '../api/profileApi';
import { useResource } from '../../../hooks/useResource';

export function ProfilePage() {
  const auth = useAuth(); const { request, updateUser } = auth; const action = useAction();
  const [name, setName] = useState<string | null>(null);
  const profile = useResource(useCallback(() => profileApi.get(request), [request]));
  useEffect(() => { if (profile.data) updateUser(profile.data); }, [profile.data, updateUser]);
  const displayName = name ?? auth.user?.displayName ?? '';
  return <Page title="ÐŸÑ€Ð¾Ñ„Ñ–Ð»ÑŒ" headerShown><Panel>{profile.pending && <Loader overlay/>}<Message error={profile.error || action.error} text={action.message} />
    <Text selectable style={styles.text}>{auth.user?.email}</Text><Field label="Ð†Ð¼â€™Ñ" value={displayName} onChangeText={setName} maxLength={100} />
    <Button title="Ð—Ð±ÐµÑ€ÐµÐ³Ñ‚Ð¸" disabled={action.busy || !displayName.trim()} onPress={() => void action.run(async () => { updateUser(await profileApi.update(request, displayName.trim())); setName((current) => current === displayName ? null : current); action.setMessage('ÐŸÑ€Ð¾Ñ„Ñ–Ð»ÑŒ Ð·Ð±ÐµÑ€ÐµÐ¶ÐµÐ½Ð¾.'); })} />
    <Link href="/auth/forgot-password/change-password" style={styles.text}>Ð—Ð¼Ñ–Ð½Ð¸Ñ‚Ð¸ Ð¿Ð°Ñ€Ð¾Ð»ÑŒ</Link><Button title="Ð’Ð¸Ð¹Ñ‚Ð¸" secondary disabled={action.busy} onPress={() => void action.run(auth.logout)} />
  </Panel></Page>;
}
