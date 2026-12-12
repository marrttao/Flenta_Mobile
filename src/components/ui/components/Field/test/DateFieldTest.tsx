import { useState } from 'react';
import { Text } from 'react-native';

import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { DateField } from '../components/DateField';



const MIN_DATE = new Date(1900, 0, 1);

const ADULT_MAX = new Date();
ADULT_MAX.setFullYear(ADULT_MAX.getFullYear() - 18);
ADULT_MAX.setDate(ADULT_MAX.getDate() - 1);



function DateFieldTest()
{
    const [empty,   setEmpty]   = useState<Date | null>(null);
    const [filled,  setFilled]  = useState<Date | null>(new Date(1996, 4, 18));
    const [bounded, setBounded] = useState<Date | null>(new Date(2000, 0, 1));

    return (
        <Page title="DateField Test">
            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Empty (placeholder)</Text>
                <DateField label="Empty" value={empty} onChange={setEmpty}/>
                <Text style={{ marginTop: 8 }}>
                    Picked: {empty ? empty.toISOString().slice(0, 10) : '—'}
                </Text>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Filled</Text>
                <DateField label="Filled" value={filled} onChange={setFilled}/>
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>
                    With min/max (18+ years old)
                </Text>
                <DateField
                    label="Adult only"
                    value={bounded}
                    onChange={setBounded}
                    minimumDate={MIN_DATE}
                    maximumDate={ADULT_MAX}
                />
            </Panel>

            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Custom placeholder</Text>
                <DateField
                    label="Custom placeholder"
                    value={null}
                    onChange={() => {}}
                    placeholder="Select date of birth"
                />
            </Panel>
        </Page>
    );
}

export { DateFieldTest };