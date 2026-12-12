import { TestListScreen } from '@/features/testing/components/test-list-screen';



function LandingRoute()
{
	return (
		<TestListScreen
            type="default-ui"
            subcategories=
			{
				[
					{ label: 'hooks', route: '/tests/ui/default-ui/default-hooks-ui' },
					{ label: 'modals', route: '/tests/ui/default-ui/default-modals-ui' },
					{ label: 'fields', route: '/tests/ui/default-ui/default-fields-ui' },
					{ label: 'other', route: '/tests/ui/default-ui/default-other-ui' },
				]
			}
        />
	);
}



export default LandingRoute;