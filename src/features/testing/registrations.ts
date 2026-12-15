import { registerFeatureTest } from './registry';

import { registerHomeUiTest } from './registry';
import { registerOtherUiTest } from './registry';
import
{
    registerDefaultUiTest,
    registerDefaultHooksUiTest,
    registerDefaultModalsUiTest,
    registerDefaultFieldsUiTest,
    registerDefaultOtherUiTest
} from './registry';
import { registerAnimatedUiTest } from './registry';

import { registerApiTest } from './registry';





import { ExampleFeatureTest } from './test/ExampleFeatureTest';
import { LocalizationTest } from '@/features/localization/test/LocalizationTest'
import { StorageTest } from '@/storage/test/StorageTest';
import { CurrencyTest } from '@/features/currency/test/CurrencyTest';
import { ThemeTest } from '@/features/theme/test/ThemeTest';
import { AuthIdleTest } from '@/features/auth/test/AuthIdleTest';





import DefaultUiTestLandingRoute from '../../app/tests/ui/default-ui';
import AnimatedUiTestLandingRoute from '../../app/tests/ui/animated-ui';
import CommonUiTestLandingRoute from '@/app/tests/ui/other-ui';



// Default
// Default => Hooks
import { UseActionTest } from '@/components/ui/hooks/useAction/test/UseActionTest';

// Default => Modals
import { BasicModalTest } from '@/components/ui/components/Modal/test/BasicModalTest';
import { ConfirmModalTest } from '@/components/ui/components/Modal/test/ConfirmModalTest';
import { DateTimePickerModalTest } from '@/components/ui/components/Modal/test/DateTimePickerModalTest';

// Default => Fields
import { PhoneFieldTest } from '@/components/ui/components/Field/test/PhoneFieldTest';
import { PasswordFieldTest } from '@/components/ui/components/Field/test/PasswordFieldTest';
import { DateFieldTest } from '@/components/ui/components/Field/test/DateFieldTest';
import { EmailFieldTest } from '@/components/ui/components/Field/test/EmailFieldTest';
import { TaxFieldTest } from '@/components/ui/components/Field/test/TaxFieldTest';

// Default => Other
import { PageTest } from '@/components/ui/components/Page/test/PageTest';
import { PanelTest } from '@/components/ui/components/Panel/test/PanelTest';
import { ButtonTest } from '@/components/ui/components/Button/test/ButtonTest';
import { FieldTest } from '@/components/ui/components/Field/test/FieldTest';
import { LoaderTest } from '@/components/ui/components/Loader/test/LoaderTest';
import { ToastTest } from '@/components/ui/components/Toast/test/ToastTest';


// Animated
import { AnimatedIconTest } from '@/components/AnimatedIcon/test/AnimatedIconTest';
import { AnimatedLinkTest } from '@/components/AnimatedLink/test/AnimatedLinkTest';



// Other
import { FlentaLogoTest } from '@/components/FlentaLogo/test/FlentaLogoTest';
import { HeaderWithBackTest } from '@/components/Header/test/HeaderWithBackTest';
import { ProgressBarTest } from '@/components/ProgressBar/test/ProgressBarTest';
import { BadgeMessageTest } from '@/components/BadgeMessage/test/BadgeMessageTest';





import { CurrencyApiTest } from '../currency/test/CurrencyApiTest';





registerFeatureTest('example-test', ExampleFeatureTest);
registerFeatureTest('localization', LocalizationTest)
registerFeatureTest('storage', StorageTest);
registerFeatureTest('currency', CurrencyTest);
registerFeatureTest('theme', ThemeTest);
registerFeatureTest('auth-idle', AuthIdleTest);





registerHomeUiTest('default', DefaultUiTestLandingRoute);
registerHomeUiTest('animated', AnimatedUiTestLandingRoute);
registerHomeUiTest('other', CommonUiTestLandingRoute);

// Default
// Default => Hooks
registerDefaultHooksUiTest('use-action', UseActionTest);

// Default => Modals
registerDefaultModalsUiTest('basic-modal', BasicModalTest);
registerDefaultModalsUiTest('confirm-modal', ConfirmModalTest);
registerDefaultModalsUiTest('date-time-picker-modal', DateTimePickerModalTest);

// Default => Fields
registerDefaultFieldsUiTest('field', FieldTest);
registerDefaultFieldsUiTest('phone field', PhoneFieldTest);
registerDefaultFieldsUiTest('password field', PasswordFieldTest);
registerDefaultFieldsUiTest('date field', DateFieldTest);
registerDefaultFieldsUiTest('email field', EmailFieldTest);
registerDefaultFieldsUiTest('TAX (РНКОПП) field', TaxFieldTest);

// Default => Other
registerDefaultOtherUiTest('page', PageTest);
registerDefaultOtherUiTest('panel', PanelTest);
registerDefaultOtherUiTest('button', ButtonTest);
registerDefaultOtherUiTest('loader', LoaderTest);
registerDefaultOtherUiTest('toast', ToastTest);



// Animated
registerAnimatedUiTest('animated icon', AnimatedIconTest)
registerAnimatedUiTest('animated link', AnimatedLinkTest)



// Other
registerOtherUiTest('flenta logo', FlentaLogoTest)
registerOtherUiTest('header with back', HeaderWithBackTest)
registerOtherUiTest('progress bar', ProgressBarTest)
registerOtherUiTest('message in the badge', BadgeMessageTest)




registerApiTest('currency', CurrencyApiTest)