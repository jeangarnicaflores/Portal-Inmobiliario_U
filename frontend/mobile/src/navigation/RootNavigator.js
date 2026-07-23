import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNavigation, LoadingScreen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import AgentPropertiesScreen from '../screens/agent/AgentPropertiesScreen';
import PropertyFormScreen from '../screens/agent/PropertyFormScreen';
import AuthScreen from '../screens/auth/AuthScreen';
import FavoritesScreen from '../screens/client/FavoritesScreen';
import PropertiesScreen from '../screens/client/PropertiesScreen';
import ConsultationsScreen from '../screens/shared/ConsultationsScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import { colors } from '../theme';

const clientTabs = [
  { key: 'properties', label: 'Propiedades', icon: 'home', iconOutline: 'home-outline' },
  { key: 'favorites', label: 'Favoritos', icon: 'heart', iconOutline: 'heart-outline' },
  { key: 'consultations', label: 'Consultas', icon: 'chatbubbles', iconOutline: 'chatbubbles-outline' },
  { key: 'profile', label: 'Perfil', icon: 'person', iconOutline: 'person-outline' }
];

const agentTabs = [
  { key: 'properties', label: 'Mis props', icon: 'business', iconOutline: 'business-outline' },
  { key: 'create', label: 'Publicar', icon: 'add-circle', iconOutline: 'add-circle-outline' },
  { key: 'consultations', label: 'Consultas', icon: 'chatbubbles', iconOutline: 'chatbubbles-outline' },
  { key: 'profile', label: 'Perfil', icon: 'person', iconOutline: 'person-outline' }
];

export default function RootNavigator() {
  const { session, loading } = useAuth();
  const [active, setActive] = useState('properties');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => { setActive('properties'); }, [session?.user?.id]);

  const tabs = useMemo(() => session?.role === 'Agent' ? agentTabs : clientTabs, [session?.role]);

  if (loading) return <LoadingScreen />;
  if (!session) return <AuthScreen />;

  const renderActive = () => {
    if (active === 'properties') {
      return session.role === 'Agent'
        ? <AgentPropertiesScreen refreshKey={refreshKey} />
        : <PropertiesScreen refreshKey={refreshKey} />;
    }
    if (active === 'favorites') return <FavoritesScreen refreshKey={refreshKey} />;
    if (active === 'consultations') return <ConsultationsScreen refreshKey={refreshKey} />;
    if (active === 'profile') return <ProfileScreen />;
    if (active === 'create') {
      return (
        <PropertyFormScreen
          onSaved={() => {
            setRefreshKey((value) => value + 1);
            setActive('properties');
          }}
        />
      );
    }
    return null;
  };

  return (
    <View style={styles.root}>
      <View style={styles.content}>{renderActive()}</View>
      <SafeAreaView edges={['bottom']} style={styles.navSafe}>
        <BottomNavigation items={tabs} active={active} onChange={setActive} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  content: { flex: 1 },
  navSafe: { backgroundColor: colors.surface }
});
