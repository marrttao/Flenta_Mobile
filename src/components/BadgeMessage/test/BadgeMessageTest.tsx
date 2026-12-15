import { Text } from 'react-native';
import { Page, Panel } from '@/components/ui';
import { BadgeMessage } from '../components/BadgeMessage';

import LockIcon from '@/assets/icons/lock.svg'


function BadgeMessageTest()
{
	return (
		<Page title="BadgeMessage Test">
			<Panel>
				<BadgeMessage translation_root="auth.forgot_password.password_reset_confirmation"/>
				<BadgeMessage translation_root="auth.forgot_password.apply_otp"/>
				<BadgeMessage translation_root="kyc.personal_details" Icon={LockIcon}/>
			</Panel>
		</Page>
	);
}



export { BadgeMessageTest };