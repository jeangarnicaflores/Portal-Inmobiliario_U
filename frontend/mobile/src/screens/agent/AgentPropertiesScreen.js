import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { portalApi } from '../../api/client';
import { AppHeader, Button, EmptyState, LoadingScreen, PropertyCard } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme';
import PropertyFormScreen from './PropertyFormScreen';

export default function AgentPropertiesScreen({ refreshKey = 0 }) {
  const { session, apiBaseUrl } = useAuth();
  const [properties, setProperties] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const data = await portalApi.properties.list(apiBaseUrl, session.token);
      setProperties(data.properties || []);
    } catch (error) {
      Alert.alert('No se pudieron cargar tus propiedades', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiBaseUrl, session.token]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const ownProperties = useMemo(
    () => properties.filter((property) => Number(property.agentId) === Number(session.user.id)),
    [properties, session.user.id]
  );

  const deactivate = (property) => {
    Alert.alert(
      'Desactivar propiedad',
      `La publicacion "${property.title}" dejara de ser visible.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desactivar',
          style: 'destructive',
          onPress: async () => {
            try {
              await portalApi.properties.remove(apiBaseUrl, session.token, property.id);
              await load(false);
            } catch (error) {
              Alert.alert('No se pudo desactivar', error.message);
            }
          }
        }
      ]
    );
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <AppHeader eyebrow="Agente" title="Mis propiedades" />
      <FlatList
        data={ownProperties}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={ownProperties.length ? styles.list : styles.emptyList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} tintColor={colors.brand} />}
        renderItem={({ item }) => (
          <View>
            <PropertyCard property={item} onPress={() => setEditing(item)} />
            <View style={styles.actions}>
              <Button title="Editar" icon="create-outline" variant="ghost" compact onPress={() => setEditing(item)} />
              <Button title="Desactivar" icon="archive-outline" variant="danger" compact onPress={() => deactivate(item)} />
            </View>
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="business-outline" title="No tienes propiedades activas" message="Publica una propiedad desde la barra inferior." />}
      />

      <Modal visible={Boolean(editing)} animationType="slide" onRequestClose={() => setEditing(null)}>
        {editing ? (
          <PropertyFormScreen
            initialProperty={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); load(false); }}
          />
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  list: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, paddingHorizontal: spacing.md, marginTop: -4, marginBottom: spacing.md }
});
