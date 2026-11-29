import { registerFeatureTest } from './registry';
import { registerUiTest } from './registry';
import { registerDefaultUiTest } from './registry';
import { registerApiTest } from './registry';



import { ExampleFeatureTest } from './test/ExampleFeatureTest';
import { LocalizationTest } from '../localization/test/LocalizationTest'
import { StorageTest } from '../../storage/test/StorageTest';
import { CurrencyTest } from '../currency/test/CurrencyTest';
import { ThemeTest } from '../theme/test/ThemeTest';
import { AuthIdleTest } from '../auth/test/AuthIdleTest';



import UiTestLandingRoute from '../../app/tests/default-ui';

// Primitives
import { PageTest } from '../../components/ui/components/Page/test/PageTest';
import { PanelTest } from '../../components/ui/components/Panel/test/PanelTest';
import { ButtonTest } from '../../components/ui/components/Button/test/ButtonTest';
import { FieldTest } from '../../components/ui/components/Field/test/FieldTest';
import { MessageTest } from '../../components/ui/components/Message/test/MessageTest';
import { UseActionTest } from '../../components/ui/hooks/useAction/test/UseActionTest';

// Modules
import { LoaderTest } from '../../components/ui/components/Loader/test/LoaderTest';
import { BasicModalTest } from '../../components/ui/components/Modal/test/BasicModalTest';
import { ConfirmModalTest } from '../../components/ui/components/Modal/test/ConfirmModalTest';
import { ToastTest } from '../../components/ui/components/Toast/test/ToastTest';



import { CurrencyApiTest } from '../currency/test/CurrencyApiTest';



registerFeatureTest('example-test', ExampleFeatureTest);
registerFeatureTest('localization', LocalizationTest)
registerFeatureTest('storage', StorageTest);
registerFeatureTest('currency', CurrencyTest);
registerFeatureTest('theme', ThemeTest);
registerFeatureTest('auth-idle', AuthIdleTest);



// Primitives
registerDefaultUiTest('page', PageTest);
registerDefaultUiTest('panel', PanelTest);
registerDefaultUiTest('button', ButtonTest);
registerDefaultUiTest('field', FieldTest);
registerDefaultUiTest('message', MessageTest);
registerDefaultUiTest('use-action', UseActionTest);

// Existing UI modules
registerDefaultUiTest('loader', LoaderTest);
registerDefaultUiTest('basic-modal', BasicModalTest);
registerDefaultUiTest('confirm-modal', ConfirmModalTest);
registerDefaultUiTest('toast', ToastTest);


registerUiTest('default', UiTestLandingRoute);



registerApiTest('currency', CurrencyApiTest)