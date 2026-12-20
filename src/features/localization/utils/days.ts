interface DayGroup<Item>
{
	key: string;
	title: string;
	items: Item[];
}

interface DayLabels
{
	today: string;
	yesterday: string;

	format: (date: string) => string;
}



/** Groups items that arrive newest-first by calendar day, naming today and yesterday. */
function groupByDay<Item>(items: readonly Item[], getDate: (item: Item) => string, labels: DayLabels): DayGroup<Item>[]
{
	const now = new Date();
	const yesterday = new Date(now);
	yesterday.setDate(now.getDate() - 1);

	const groups: DayGroup<Item>[] = [];

	for (const item of items)
	{
		const iso = getDate(item);
		const day = new Date(iso).toDateString();

		const title = day === now.toDateString() ? labels.today : day === yesterday.toDateString() ? labels.yesterday : labels.format(iso);

		const last = groups[groups.length - 1];

		if (last && last.key === day) { last.items.push(item); }
		else { groups.push({ key: day, title, items: [item] }); }
	}

	return groups;
}



export type { DayGroup, DayLabels };

export { groupByDay };
