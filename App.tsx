import React, { useState } from 'react';
import {
  SafeAreaView,
  StatusBar,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { VerificationScreen } from './src/screens/VerificationScreen';
import { FixturesScreen } from './src/screens/FixturesScreen';
import { SessionsScreen } from './src/screens/SessionsScreen';

type TabKey = 'verify' | 'fixtures' | 'sessions';

export default function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<TabKey>('verify');

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#1a3c5a" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>QA Studio Mobile</Text>
        <Text style={styles.headerSub}>Expo QA Companion · Non-Government Sandbox</Text>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'verify' && styles.tabActive]}
          onPress={() => setActiveTab('verify')}
        >
          <Text style={[styles.tabText, activeTab === 'verify' && styles.tabTextActive]}>
            Verify &amp; Liveness
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'fixtures' && styles.tabActive]}
          onPress={() => setActiveTab('fixtures')}
        >
          <Text style={[styles.tabText, activeTab === 'fixtures' && styles.tabTextActive]}>
            QA Fixtures
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sessions' && styles.tabActive]}
          onPress={() => setActiveTab('sessions')}
        >
          <Text style={[styles.tabText, activeTab === 'sessions' && styles.tabTextActive]}>
            Sessions &amp; API
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {activeTab === 'verify' && <VerificationScreen />}
        {activeTab === 'fixtures' && <FixturesScreen />}
        {activeTab === 'sessions' && <SessionsScreen />}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f3f4f6' },
  header: {
    backgroundColor: '#1a3c5a',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  headerSub: { color: '#cbd5e1', fontSize: 12, marginTop: 2 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: '#fff' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  tabTextActive: { color: '#1a3c5a' },
  body: { flex: 1 },
});
