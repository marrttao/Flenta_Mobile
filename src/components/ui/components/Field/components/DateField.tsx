import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

import { useCallback, useState } from 'react';
import { useFormatters } from '@/features/localization';

import { DateTimePickerModal } from '@/components/ui/components/Modal/';
import { Field } from './Field';

import CalendarIcon from '@/assets/icons/calendar-days.svg';



const DEFAULT_MIN_DATE = new Date(1900, 0, 1);
const PLACEHOLDER_DATE = new Date(1996, 4, 18);

const DATE_FORMAT = { day: 'numeric', month: 'short', year: 'numeric' } as const;



type DateFieldProps =
{
    label: string;
    value: Date | null;
 
    onChange: (date: Date) => void;

    minimumDate?: Date;
    maximumDate?: Date;

    placeholder?: string;
    Icon?: ComponentType<SvgProps>;
};



function DateField({ label, value, onChange, minimumDate, maximumDate, placeholder, Icon }: DateFieldProps)
{
    const { formatDate } = useFormatters();
    const [isOpen, setIsOpen] = useState(false);

    const open  = useCallback(() => setIsOpen(true), []);
    const close = useCallback(() => setIsOpen(false), []);

    const formatted = value ? formatDate(value, DATE_FORMAT) : '';
    const placeholderText = placeholder ?? formatDate(PLACEHOLDER_DATE, DATE_FORMAT);

    return (
        <>
            <Field
                label={label}
                value={formatted}
                placeholder={placeholderText}

                Icon={Icon ?? CalendarIcon}
                
                onPress={open}
            />

            <DateTimePickerModal
                isOpen={isOpen}
                
                value={value ?? new Date()}
                
                minimumDate={minimumDate ?? DEFAULT_MIN_DATE}
                maximumDate={maximumDate ?? new Date()}
                
                title={label}
                
                onChange={onChange}
                onClose={close}
            />
        </>
    );
}



export type { DateFieldProps };

export { DateField };