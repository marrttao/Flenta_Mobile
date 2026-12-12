import { useState } from 'react';
import { Text } from 'react-native';

import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { PhoneField } from '../components/PhoneField';



function PhoneFieldTest()
{
    const [empty,   setEmpty]   = useState('');
    const [valid,   setValid]   = useState('+380671234567');
    const [invalid, setInvalid] = useState('abc');
    const [retyped, setRetyped] = useState('');

    return (
        <Page title="PhoneField Test">
            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Empty (placeholder)</Text>
                <PhoneField label="Empty" value={empty} onChangeText={setEmpty}/>
                <Text style={{ marginTop: 8 }}>Typed: {empty}</Text>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Valid default value</Text>
                <PhoneField label="Valid" value={valid} onChangeText={setValid}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Invalid — inline error + blur toast
                </Text>
                <PhoneField label="Invalid" value={invalid} onChangeText={setInvalid}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Editable false</Text>
                <PhoneField label="Read-only" value="+380671234567" onChangeText={() => {}} editable={false}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Type to test format flexibility</Text>
                <PhoneField label="Free input" value={retyped} onChangeText={setRetyped}/>
                <Text style={{ marginTop: 8 }}>Typed: {retyped}</Text>
            </Panel>
        </Page>
    );
}

export { PhoneFieldTest };