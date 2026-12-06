import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { resolveErrorMessage } from '@/api/errors';
import { useTranslation } from '@/features/localization';

export function useResource<T>(loader: () => Promise<T>) {
  const { translate } = useTranslation();
  const translateRef = useRef(translate);
  useEffect(() => { translateRef.current = translate; }, [translate]);

  const generation = useRef(0);
  const [data, setData] = useState<T | null>(null);
  const [pending, setPending] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    const current = ++generation.current;
    setPending(true);
    setError('');
    try {
      const result = await loader();
      if (current === generation.current) setData(result);
    } catch (failure) {
      if (current === generation.current) {
        setError(resolveErrorMessage(failure, translateRef.current));
      }
    } finally {
      if (current === generation.current) setPending(false);
    }
  }, [loader]);

  useFocusEffect(useCallback(() => {
    void reload();
    return () => { generation.current += 1; };
  }, [reload]));

  return { data, pending, error, reload };
}