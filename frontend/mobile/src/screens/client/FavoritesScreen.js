import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { portalApi } from '../../api/client';
import { AppHeader, EmptyState, IconButton, LoadingScreen, PropertyCard } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme';

export default function FavoritesScreen({ refreshKey = 0 }) {
  const { session, apiBaseUrl } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const data = await portalApi.favorites.list(apiBaseUrl, session.token);
      setFavorites(data.favorites || []);
    } catch (error) {
      Alert.alert('No se pudieron cargar los favoritos', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiBaseUrl, session.token]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const remove = async (propertyId) => {
    try {
      await portalApi.favorites.remove(apiBaseUrl, session.token, propertyId);
      await load(false);
    } catch (error) {
      Alert.alert('No se pudo quitar el favorito', error.message);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <AppHeader eyebrow="Cliente" title="Favoritos" />
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={favorites.length ? styles.list : styles.emptyList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} tintColor={colors.brand} />}
        renderItem={({ item }) => (
          <PropertyCard
            property={item.property}
            onPress={() => {}}
            rightAction={<IconButton label="Quitar de favoritos" icon="heart" active onPress={() => remove(item.propertyId)} />}
          />
        )}
        ListEmptyComponent={<EmptyState icon="heart-outline" title="Aun no tienes favoritos" message="Marca propiedades para encontrarlas rapidamente aqui." />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  list: { paddingTop: spacing.sm, paddingBottom: spacing.lg },
  emptyList: { flexGrow: 1, justifyContent: 'center' }
});
