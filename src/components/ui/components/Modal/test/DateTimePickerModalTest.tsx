import { useState } from 'react';
import { useFormatters } from '@/features/localization';

import { Text } from 'react-native';
import { Button, Page, Panel, Field, DateTimePickerModal, styles } from '@/components/ui';

import CalendarIcon from '@/assets/icons/calendar-days.svg';



const MIN_DATE = new Date(1900, 0, 1);

const createMaxDate = (yearsBack: number) =>
{
	const date = new Date();
	date.setFullYear(date.getFullYear() - yearsBack);
	date.setDate(date.getDate() - 1);
	return date;
};



const RANGE_PRESETS =
[
    { label: 'No limits',      min: undefined as Date | undefined, max: undefined as Date | undefined },
	{ label: '18+ only',       min: MIN_DATE,                       max: createMaxDate(18) },
	{ label: 'Last 30 years',  min: createMaxDate(30),              max: new Date() },
];



function DateTimePickerModalTest()
{
	const { formatDate } = useFormatters();

	const [isOpen, setIsOpen] = useState(false);
	const [date, setDate] = useState<Date>(new Date(1996, 4, 18));
	const [changesCount, setChangesCount] = useState(0);
	const [rangeIndex, setRangeIndex] = useState(1);

	const range = RANGE_PRESETS[rangeIndex];

	const formattedDate = formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' });

	const handleChange = (next: Date) =>
	{
		setDate(next);
		setChangesCount((value) => value + 1);
	};

	return (
		<Page title="DateTime Picker Modal Test">
			<Panel>
				<Text style={styles.heading}>Selected</Text>

				<Field
					label="Date"
					value={formattedDate}
					placeholder="Tap to pick a date"

					Icon={CalendarIcon}
					iconPosition="right"

					onPress={() => setIsOpen(true)}
				/>

				<Text style={{ marginTop: 8 }}>Raw: {date.toISOString()}</Text>
				<Text>Changes: {changesCount}</Text>
			</Panel>

			<Panel>
				<Text style={styles.heading}>Range</Text>

				{
					RANGE_PRESETS.map
					(
						(preset, index) => (<Button key={preset.label} title={preset.label} secondary={rangeIndex !== index} onPress={() => setRangeIndex(index)}/>)
					)
				}
			</Panel>

			<Panel>
				<Text style={styles.heading}>Actions</Text>

				<Button title="Open picker" onPress={() => setIsOpen(true)}/>
				<Button title="Reset value" secondary onPress={() => setDate(new Date(1996, 4, 18))}/>
				<Button title="Reset counter" secondary onPress={() => setChangesCount(0)}/>
			</Panel>

			<DateTimePickerModal
				isOpen={isOpen}

				value={date}
				minimumDate={range.min}
				maximumDate={range.max}

				title={`Pick a date (${range.label.toLowerCase()})`}

				onChange={handleChange}
				onClose={() => setIsOpen(false)}
			/>
		</Page>
	);
}



export { DateTimePickerModalTest };