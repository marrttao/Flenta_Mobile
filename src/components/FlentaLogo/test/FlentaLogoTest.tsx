import { Text } from 'react-native';
import { Page, Panel } from '@/components/ui';
import { FlentaLogo } from '../components/FlentaLogo';



function FlentaLogoTest()
{
	return (
		<Page title="FlentaLogo Test">
			<Panel>
				<FlentaLogo/>
				<FlentaLogo size="small"/>

				<Text>Rendered normal and small variants. Switch the app theme to see the dark/light logo swap.</Text>
			</Panel>
		</Page>
	);
}



export { FlentaLogoTest };