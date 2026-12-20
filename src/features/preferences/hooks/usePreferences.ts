import { useContext } from 'react';

import { PreferencesContext, type PreferencesContextValue } from '../providers/PreferencesProvider';



function usePreferences(): PreferencesContextValue
{
	const context = useContext(PreferencesContext);

	if (!context) { throw new Error('usePreferences must be used within a PreferencesProvider'); }

	return context;
}



export { usePreferences };
