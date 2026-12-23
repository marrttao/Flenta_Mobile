import { useState } from 'react';
import { Text } from 'react-native';

import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { TaxField } from '../components/TaxField';



function TaxFieldTest()
{
    const [empty,          setEmpty]          = useState('');
    const [valid,          setValid]          = useState('3012345670');  // checksum OK
    const [badChecksum,    setBadChecksum]    = useState('1234567890');  // wrong checksum
    const [badFormat,      setBadFormat]      = useState('12345');       // not 10 digits
    const [retyped,        setRetyped]        = useState('');

    return (
        <Page title="TaxField Test">
            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Empty (placeholder)</Text>
                <TaxField label="Empty" value={empty} onChangeText={setEmpty}/>
                <Text style={{ marginTop: 8 }}>Typed: {empty}</Text>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Valid default value</Text>
                <TaxField label="Valid" value={valid} onChangeText={setValid}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Invalid checksum — inline error + blur toast
                </Text>
                <TaxField label="Bad checksum" value={badChecksum} onChangeText={setBadChecksum}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    Invalid format — not 10 digits
                </Text>
                <TaxField label="Bad format" value={badFormat} onChangeText={setBadFormat}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Editable false</Text>
                <TaxField label="Read-only" value="3012345670" onChangeText={() => {}} editable={false}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Type to test format flexibility</Text>
                <TaxField label="Free input" value={retyped} onChangeText={setRetyped}/>
                <Text style={{ marginTop: 8 }}>Typed: {retyped}</Text>
            </Panel>
        </Page>
    );
}

export { TaxFieldTest };