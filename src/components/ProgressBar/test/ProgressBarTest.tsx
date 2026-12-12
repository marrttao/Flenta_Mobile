import { useState } from 'react';

import { Text, View } from 'react-native';
import { Page, Panel, Button } from '@/components/ui/index';
import { ProgressBar } from '../components/ProgressBar';



function ProgressBarTest()
{
	const [currentStep, setCurrentStep] = useState(0);
	const maxSteps = 4;

	const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, maxSteps));
	const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

	return (
		<Page title="ProgressBar Test">
			<Panel>
				<Text>Current Step: {currentStep} / {maxSteps}</Text>

				<View style={{ gap: 20, marginTop: 20 }}>
					
					<View>
						<Text>Default (Primary Color)</Text>
						<ProgressBar countOfSteps={maxSteps} currentStep={currentStep} />
					</View>

					<View>
						<Text>Custom Color (Green)</Text>
						<ProgressBar 
							countOfSteps={maxSteps} 
							currentStep={currentStep} 
							activeColor="#4CAF50" 
						/>
					</View>

					<View>
						<Text>Custom Style (Red, thicker)</Text>
						<ProgressBar 
							countOfSteps={maxSteps} 
							currentStep={currentStep} 
							activeColor="#F44336"
							style={{ height: 12, marginVertical: 10 }}
						/>
					</View>

				</View>

				<View style={{ flexDirection: 'row', gap: 10, marginTop: 20 }}>
					<Button title="Previous" secondary onPress={prevStep} />
					<Button title="Next" onPress={nextStep} />
				</View>
			</Panel>
		</Page>
	);
}



export { ProgressBarTest };