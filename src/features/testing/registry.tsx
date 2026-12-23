import type { ComponentType } from 'react';



type TypeOfTest =
	'features'
	
	| 'home-ui'
	| 'default-ui' | 'default-hooks-ui' | 'default-modals-ui' | 'default-fields-ui' | 'default-other-ui'
	| 'other-ui'
	| 'animated-ui'
	
	| 'api';



const FEATURES_TESTS: Record<string, ComponentType> = {};


const HOME_UI_TESTS: Record<string, ComponentType> = {};
const OTHER_UI_TESTS: Record<string, ComponentType> = {};
const DEFAULT_UI_TESTS: Record<string, ComponentType> = {};
	const DEFAULT_HOOKS_UI_TESTS: Record<string, ComponentType> = {};
	const DEFAULT_MODALS_UI_TESTS: Record<string, ComponentType> = {};
	const DEFAULT_FIELDS_UI_TESTS: Record<string, ComponentType> = {};
	const DEFAULT_OTHER_UI_TESTS: Record<string, ComponentType> = {};
const ANIMATED_UI_TESTS: Record<string, ComponentType> = {};

const API_TESTS: Record<string, ComponentType> = {};



function registerFeatureTest(name: string, component: ComponentType) { FEATURES_TESTS[name] = component; }

function registerHomeUiTest(name: string, component: ComponentType) { HOME_UI_TESTS[name] = component; }
function registerOtherUiTest(name: string, component: ComponentType) { OTHER_UI_TESTS[name] = component; }
function registerDefaultUiTest(name: string, component: ComponentType) { DEFAULT_UI_TESTS[name] = component; }
	function registerDefaultHooksUiTest(name: string, component: ComponentType) { DEFAULT_HOOKS_UI_TESTS[name] = component; }
	function registerDefaultModalsUiTest(name: string, component: ComponentType) { DEFAULT_MODALS_UI_TESTS[name] = component; }
	function registerDefaultFieldsUiTest(name: string, component: ComponentType) { DEFAULT_FIELDS_UI_TESTS[name] = component; }
	function registerDefaultOtherUiTest(name: string, component: ComponentType) { DEFAULT_OTHER_UI_TESTS[name] = component; }
function registerAnimatedUiTest(name: string, component: ComponentType) { ANIMATED_UI_TESTS[name] = component; }

function registerApiTest(name: string, component: ComponentType) { API_TESTS[name] = component; }



function getRegistry(type: TypeOfTest): Record<string, ComponentType>
{
	switch (type)
	{
		case 'features': return FEATURES_TESTS;

		case 'home-ui': return HOME_UI_TESTS;
		case 'other-ui': return OTHER_UI_TESTS;
		case 'default-ui': return DEFAULT_UI_TESTS;
			case 'default-hooks-ui': return DEFAULT_HOOKS_UI_TESTS;
			case 'default-modals-ui': return DEFAULT_MODALS_UI_TESTS;
			case 'default-fields-ui': return DEFAULT_FIELDS_UI_TESTS;
			case 'default-other-ui': return DEFAULT_OTHER_UI_TESTS;
		case 'animated-ui': return ANIMATED_UI_TESTS;
		
		case 'api': return API_TESTS;
		
		default: throw new Error(`Unknown test type: ${type}`);
	}
}



export type { TypeOfTest };

export {
	registerFeatureTest,
	
	registerHomeUiTest,
	registerOtherUiTest,
	registerDefaultUiTest, registerDefaultHooksUiTest, registerDefaultModalsUiTest, registerDefaultOtherUiTest, registerDefaultFieldsUiTest,
	registerAnimatedUiTest,
	
	registerApiTest
};
export { getRegistry };