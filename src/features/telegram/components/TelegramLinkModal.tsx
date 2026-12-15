import { useEffect, useRef } from 'react';
import { useTranslation } from '@/features/localization';
import { useTelegramLink } from '../hooks/useTelegramLink';

import { ConfirmModal } from '@/components/ui';



interface TelegramLinkModalProps
{
    isOpen: boolean;
    onClose: () => void;
    onLinked: () => void;
}



export function TelegramLinkModal({ isOpen, onClose, onLinked }: TelegramLinkModalProps)
{
    const { translate } = useTranslation();

    const telegram = useTelegramLink();

    const linkedNotifiedRef = useRef(false);

    useEffect
    (
        () =>
        {
            if (!isOpen)
            {
                linkedNotifiedRef.current = false;
                telegram.cancel();
                return;
            }

            void telegram.refresh();
        },
        [isOpen, telegram.cancel, telegram.refresh]
    );

    useEffect
    (
        () =>
        {
            if (!isOpen) { return; }
            if (linkedNotifiedRef.current) { return; }

            if (telegram.phase === 'linked')
            {
                linkedNotifiedRef.current = true;
                onLinked();
            }
        },
        [isOpen, telegram.phase, onLinked]
    );

    const isBusy = telegram.phase === 'opening' || telegram.phase === 'waiting';
    const isError = telegram.phase === 'error';

    let message = translate('telegram.link_modal.description');
    if (telegram.phase === 'waiting') { message = translate('telegram.link_modal.waiting'); }
    else if (isError) { message = telegram.error || translate('telegram.link_modal.error'); }

    return (
        <ConfirmModal
            isOpen={isOpen}

            type={isError ? 'error' : 'warning'}

            title={translate('telegram.link_modal.title')}
            message={message}

            confirmText={translate('telegram.link_modal.confirm')}
            cancelText={translate('common.cancel')}

            loading={isBusy}

            onConfirm={() => void telegram.startLink()}
            onClose={onClose}
        />
    );
}