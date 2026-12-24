import { registerRootComponent } from 'expo';
import { useState } from 'react';
import { FlatList, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { Keyglide, KeyglideStill, onKeyboardRest, useKeyboardOpen } from 'keyglide';

const ROWS = Array.from({ length: 60 }, (_, i) => String(i));
const STRIPES = Array.from({ length: 14 }, (_, i) => String(i));
/** Room for the navigation bar, which the keyboard covers but for 10. */
const BAR = 48;

onKeyboardRest((open) => console.log(`at rest, ${open ? 'open' : 'shut'}`));

function App() {
  const open = useKeyboardOpen();
  const [text, setText] = useState('');
  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Keyboard {open ? 'open' : 'shut'}</Text>
      </View>
      <Keyglide spare={BAR - 10}>
        <View style={styles.list}>
          <KeyglideStill>
            {STRIPES.map((s) => <View key={s} style={styles.stripe} />)}
          </KeyglideStill>
          <FlatList inverted data={ROWS} keyExtractor={(r) => r} renderItem={({ item }) => <Text style={styles.row}>Row {item}</Text>} />
        </View>
        <View style={styles.bar}>
          <TextInput value={text} onChangeText={setText} placeholder="Write here" style={styles.input} />
        </View>
      </Keyglide>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  header: { paddingTop: 40, height: 90, paddingHorizontal: 16, backgroundColor: '#c00000' },
  title: { color: '#fff', fontSize: 18 },
  list: { flex: 1 },
  stripe: { height: 40, marginBottom: 40, backgroundColor: '#dfe8ff' },
  row: { margin: 6, padding: 10, alignSelf: 'flex-start', backgroundColor: '#ffe08a' },
  bar: { padding: 10, paddingBottom: BAR + 4 },
  input: { height: 46, paddingHorizontal: 12, backgroundColor: '#00b050' },
});

registerRootComponent(App);
