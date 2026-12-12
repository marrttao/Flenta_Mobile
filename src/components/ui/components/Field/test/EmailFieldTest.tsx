import { useState } from 'react';
import { Text } from 'react-native';

import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { EmailField } from '../components/EmailField';



function EmailFieldTest()
{
    const [empty,   setEmpty]   = useState('');
    const [valid,   setValid]   = useState('user@example.com');
    const [invalid, setInvalid] = useState('not-an-email');
    const [retyped, setRetyped] = useState('');

    return (
        <Page title="EmailField Test">
            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Empty (placeholder)</Text>
                <EmailField label="Empty" value={empty} onChangeText={setEmpty}/>
                <Text style={{ marginTop: 8 }}>Typed: {empty}</Text>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Valid default value</Text>
                <EmailField label="Valid" value={valid} onChangeText={setValid}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Invalid — inline error + blur toast
                </Text>
                <EmailField label="Invalid" value={invalid} onChangeText={setInvalid}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Editable false</Text>
                <EmailField label="Read-only" value="user@example.com" onChangeText={() => {}} editable={false}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Type to test format flexibility</Text>
                <EmailField label="Free input" value={retyped} onChangeText={setRetyped}/>
                <Text style={{ marginTop: 8 }}>Typed: {retyped}</Text>
            </Panel>
        </Page>
    );
}

export { EmailFieldTest };