import type { TelegramStatus } from '../api/telegramApi';

import { telegramApi } from '../api/telegramApi';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/features/auth/providers/AuthProvider';
import { useTranslation } from '@/features/localization';

import { Linking } from 'react-native';



type TelegramLinkPhase = 'idle' | 'opening' | 'waiting' | 'linked' | 'error';



const POLL_INTERVAL_MS = 2_000;
const POLL_TIMEOUT_MS = 120_000;



interface UseTelegramLinkResult
{
    status: TelegramStatus | null;
    isLinked: boolean;
    phase: TelegramLinkPhase;
    error: string;

    refresh: () => Promise<TelegramStatus | null>;
    startLink: () => Promise<void>;
    cancel: () => void;
}



function useTelegramLink(): UseTelegramLinkResult
{
    const { translate } = useTranslation();
    const auth = useAuth();

    const [status, setStatus] = useState<TelegramStatus | null>(null);
    const [phase, setPhase] = useState<TelegramLinkPhase>('idle');
    const [error, setError] = useState('');

    const pollingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const canceledRef = useRef(false);

    const refresh = useCallback
    (
        async (): Promise<TelegramStatus | null> =>
        {
            if (!auth.user) { return null; }
            try
            {
                const next = await telegramApi.status(auth.request);
                setStatus(next);
                return next;
            }
            catch (error)
            {
                setError(error instanceof Error ? error.message : translate('telegram.errors.status_failed'));
                return null;
            }
        },
        [auth.user, auth.request, translate]
    );

    const isSignedIn = !!auth.user;
    const [prevSignedIn, setPrevSignedIn] = useState(isSignedIn);

    if (isSignedIn !== prevSignedIn)
    {
        setPrevSignedIn(isSignedIn);
        if (!isSignedIn) { setStatus(null); }
    }

    useEffect
    (
        () =>
        {
            canceledRef.current = false;
            if (!auth.user) { return; }
            // eslint-disable-next-line react-hooks/set-state-in-effect
            void refresh();
        },
        [auth.user, refresh]
    );

    useEffect
    (
        () =>
        {
            return () =>
            {
                canceledRef.current = true;
                if (pollingRef.current) { clearTimeout(pollingRef.current); pollingRef.current = null; }
            };
        },
        []
    );

    const startLink = useCallback
    (
        async () =>
        {
            canceledRef.current = false;

            if (pollingRef.current)
            {
                clearTimeout(pollingRef.current);
                pollingRef.current = null;
            }

            setError('');
            setPhase('opening');

            try
            {
                const { url } = await telegramApi.link(auth.request);

                const parsed = new URL(url);
                if (parsed.protocol !== 'https:' || parsed.hostname !== 't.me') { throw new Error(translate('telegram.errors.status_failed')); }

                const botUsername = parsed.pathname.replace(/^\//, '');
                const startToken = parsed.searchParams.get('start');

                if (!botUsername || !startToken)
                {
                    throw new Error(translate('telegram.errors.linking_failed'));
                }

                const deepLink = `tg://resolve?domain=${encodeURIComponent(botUsername)}&start=${encodeURIComponent(startToken)}`;
                try { await Linking.openURL(deepLink); }
                catch { await Linking.openURL(url); }

                setPhase('waiting');

                const startedAt = Date.now();
                const poll = async () =>
                {
                    if (canceledRef.current) { return; }

                    const current = await refresh();
                    if (current?.isLinked)
                    {
                        setPhase('linked');
                        return;
                    }

                    if (Date.now() - startedAt > POLL_TIMEOUT_MS)
                    {
                        setError(translate('telegram.errors.timed_out'));
                        setPhase('error');
                        return;
                    }

                    pollingRef.current = setTimeout(poll, POLL_INTERVAL_MS);
                };

                pollingRef.current = setTimeout(poll, POLL_INTERVAL_MS);
            }
            catch (error)
            {
                setError(error instanceof Error ? error.message : translate('telegram.errors.linking_failed'));
                setPhase('error');
            }
        },
        [auth.request, refresh, translate]
    );

    const cancel = useCallback
    (
        () =>
        {
            canceledRef.current = true;
            if (pollingRef.current) { clearTimeout(pollingRef.current); pollingRef.current = null; }
            setPhase('idle');
        },
        []
    );

    return {
        status,
        isLinked: status?.isLinked === true,
        phase,
        error,

        refresh,
        startLink,
        cancel,
    };
}



export type { TelegramLinkPhase };
export type { UseTelegramLinkResult };

export { useTelegramLink };