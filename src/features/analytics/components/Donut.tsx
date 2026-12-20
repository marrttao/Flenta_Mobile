import type { ReactNode } from 'react';

import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';



interface DonutSegment
{
	value: number;
	color: string;
}

interface DonutProps
{
	segments: readonly DonutSegment[];
	track: string;

	size?: number;
	thickness?: number;

	children?: ReactNode;
}



function Donut({ segments, track, size = 204, thickness = 22, children }: DonutProps)
{
	const radius = (size - thickness) / 2;
	const circumference = 2 * Math.PI * radius;
	const total = segments.reduce((sum, segment) => sum + Math.max(segment.value, 0), 0);

	let offset = 0;

	return (
		<View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
			<Svg width={size} height={size} style={{ position: 'absolute' }}>
				<Circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={thickness} fill="none"/>

				{
					total > 0 && segments.map
					(
						(segment, index) =>
						{
							const length = (Math.max(segment.value, 0) / total) * circumference;
							const dash = `${length} ${circumference - length}`;
							const current = offset;

							offset += length;

							return length > 0 ? <Circle key={index} cx={size / 2} cy={size / 2} r={radius} stroke={segment.color} strokeWidth={thickness} strokeDasharray={dash} strokeDashoffset={-current} fill="none" transform={`rotate(-90 ${size / 2} ${size / 2})`}/> : null;
						}
					)
				}
			</Svg>

			{children}
		</View>
	);
}



export type { DonutSegment, DonutProps };

export { Donut };
