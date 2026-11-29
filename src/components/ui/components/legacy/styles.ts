import { StyleSheet } from 'react-native';



const styles = StyleSheet.create
(
    {
        safe: { flex: 1, backgroundColor: '#f4f7fc' }, page: { padding: 20, gap: 16, paddingBottom: 48, width: '100%', maxWidth: 700, alignSelf: 'center' },
        title: { fontSize: 28, fontWeight: '700', color: '#132744' }, heading: { fontSize: 20, fontWeight: '600', color: '#132744' },
        text: { fontSize: 16, color: '#263a53', lineHeight: 24 }, muted: { color: '#5b6b80', fontSize: 14, lineHeight: 21 },
        card: { backgroundColor: '#fff', borderRadius: 16, padding: 18, gap: 12, borderWidth: 1, borderColor: '#dde5f0' },
        row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
        button: { backgroundColor: '#2363d8', paddingHorizontal: 18, paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
        secondary: { backgroundColor: '#e4ecfa' }, buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' }, secondaryText: { color: '#183963' },
        input: { backgroundColor: '#fff', borderColor: '#b7c7dc', borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 16, color: '#132744' },
        error: { color: '#a42535', fontSize: 15, lineHeight: 22 }, success: { color: '#1d6748', fontSize: 15, lineHeight: 22 },
    }
);



export { styles };