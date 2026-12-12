import { useState } from 'react';
import { Text } from 'react-native';

import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { PasswordField } from '../components/PasswordField';



function PasswordFieldTest()
{
    const [empty,    setEmpty]    = useState('');
    const [short,    setShort]    = useState('short');
    const [valid,    setValid]    = useState('123456789012');
    const [tooLong,  setTooLong]  = useState('a'.repeat(130));

    return (
        <Page title="PasswordField Test">
            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Empty</Text>
                <PasswordField label="Empty" value={empty} onChangeText={setEmpty}/>
                <Text style={{ marginTop: 8 }}>Len: {empty.length}</Text>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Short (&lt; 12) — inline error + blur toast
                </Text>
                <PasswordField label="Short" value={short} onChangeText={setShort}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Valid (12+) — press eye to toggle visibility
                </Text>
                <PasswordField label="Valid" value={valid} onChangeText={setValid}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Too long (&gt; 128) — blur toast
                </Text>
                <PasswordField label="Too long" value={tooLong} onChangeText={setTooLong}/>
            </Panel>
        </Page>
    );
}

export { PasswordFieldTest };