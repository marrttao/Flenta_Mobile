import type { DateTimePickerEvent } from '@react-native-community/datetimepicker';

import { useTheme } from '@/features/theme';
import { useTranslation } from '@/features/localization';
import { useDeviceProperties } from '@/hooks/useDeviceProperties';


import DateTimePicker from '@react-native-community/datetimepicker';
import { Button } from '../../Button';
import { BasicModal } from './BasicModal';



interface DateTimePickerModalProps
{
	isOpen: boolean;

	value: Date;
	minimumDate?: Date;
	maximumDate?: Date;

	title?: string;
	confirmText?: string;

	onChange: (date: Date) => void;
	onClose: () => void;
}



function DateTimePickerModal({ isOpen, value, minimumDate, maximumDate, title, confirmText, onChange, onClose }: DateTimePickerModalProps)
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
    
	const { isAndroid } = useDeviceProperties();

	const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) =>
	{
		if (isAndroid)
		{
			onClose();
			if (event.type === 'dismissed') { return; }
		}

		if (selectedDate) { onChange(selectedDate); }
	};

	if (isAndroid)
	{
		if (!isOpen) { return null; }

		return (
			<DateTimePicker
				value={value}
				mode="date"
				display="default"

				minimumDate={minimumDate}
				maximumDate={maximumDate}

				onChange={handleChange}
			/>
		);
	}

	return (
		<BasicModal
			isOpen={isOpen}
			onClose={onClose}

			title={title}

			footer=
			{
				<Button title={confirmText ?? translate('common.confirm')} onPress={onClose}/>
			}
		>
			<DateTimePicker
				value={value}
				mode="date"
				display="spinner"

				minimumDate={minimumDate}
				maximumDate={maximumDate}

				onChange={handleChange}
				textColor={theme.colors.neutral.primary}
			/>
		</BasicModal>
	);
}



export type { DateTimePickerModalProps };

export { DateTimePickerModal };