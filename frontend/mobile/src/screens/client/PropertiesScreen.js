import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { portalApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
  AppHeader,
  Button,
  EmptyState,
  IconButton,
  LoadingScreen,
  money,
  propertyImageSource,
  PropertyCard,
  SegmentedControl,
  TextField
} from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function PropertiesScreen({ refreshKey = 0 }) {
  const { session, apiBaseUrl } = useAuth();
  const [properties, setProperties] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [query, setQuery] = useState('');
  const [operation, setOperation] = useState('all');
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const [propertiesData, favoritesData] = await Promise.all([
        portalApi.properties.list(apiBaseUrl, session.token),
        portalApi.favorites.list(apiBaseUrl, session.token)
      ]);
      setProperties(propertiesData.properties || []);
      setFavoriteIds(new Set((favoritesData.favorites || []).map((item) => Number(item.propertyId))));
    } catch (error) {
      Alert.alert('No se pudieron cargar las propiedades', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiBaseUrl, session.token]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return properties.filter((property) => {
      const matchesOperation = operation === 'all' || property.operationType === operation;
      const searchable = [property.title, property.county, property.city, property.region, property.type?.name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return matchesOperation && (!normalized || searchable.includes(normalized));
    });
  }, [operation, properties, query]);

  const toggleFavorite = async (propertyId) => {
    try {
      if (favoriteIds.has(Number(propertyId))) {
        await portalApi.favorites.remove(apiBaseUrl, session.token, propertyId);
      } else {
        await portalApi.favorites.add(apiBaseUrl, session.token, propertyId);
      }
      await load(false);
    } catch (error) {
      Alert.alert('No se pudo actualizar el favorito', error.message);
    }
  };

  const sendConsultation = async () => {
    if (!message.trim()) {
      Alert.alert('Escribe una consulta', 'El mensaje no puede estar vacio.');
      return;
    }
    try {
      await portalApi.consultations.create(apiBaseUrl, session.token, {
        propertyId: selected.id,
        message: message.trim()
      });
      setMessage('');
      setSelected(null);
      Alert.alert('Consulta enviada', 'El agente podra responderla desde su aplicacion.');
    } catch (error) {
      Alert.alert('No se pudo enviar la consulta', error.message);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <AppHeader eyebrow="Cliente" title="Propiedades" />
      <View style={styles.filters}>
        <TextField
          label="Buscar"
          value={query}
          onChangeText={setQuery}
          placeholder="Comuna, ciudad o tipo"
        />
        <SegmentedControl
          value={operation}
          onChange={setOperation}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'sale', label: 'Venta' },
            { value: 'rental', label: 'Arriendo' }
          ]}
        />
      </View>
      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={visible.length ? styles.list : styles.emptyList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} tintColor={colors.brand} />}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => setSelected(item)}
            rightAction={(
              <IconButton
                label={favoriteIds.has(Number(item.id)) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                icon={favoriteIds.has(Number(item.id)) ? 'heart' : 'heart-outline'}
                active={favoriteIds.has(Number(item.id))}
                onPress={() => toggleFavorite(item.id)}
              />
            )}
          />
        )}
        ListEmptyComponent={<EmptyState icon="search-outline" title="Sin resultados" message="Prueba con otra comuna u operacion." />}
      />

      <Modal visible={Boolean(selected)} animationType="slide" onRequestClose={() => setSelected(null)}>
        {selected ? (
          <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
            <View style={styles.modalBar}>
              <Pressable accessibilityLabel="Volver" onPress={() => setSelected(null)} style={styles.backButton}>
                <Ionicons name="arrow-back" size={23} color={colors.ink} />
              </Pressable>
              <Text numberOfLines={1} style={styles.modalTitle}>Detalle</Text>
              <IconButton
                label="Favorito"
                icon={favoriteIds.has(Number(selected.id)) ? 'heart' : 'heart-outline'}
                active={favoriteIds.has(Number(selected.id))}
                onPress={() => toggleFavorite(selected.id)}
              />
            </View>
            <ScrollView contentContainerStyle={styles.detailContent}>
              <Image source={propertyImageSource(selected.images)} style={styles.detailImage} />
              <Text style={styles.detailTitle}>{selected.title}</Text>
              <Text style={styles.detailPrice}>{money(selected.price_clp)}</Text>
              <Text style={styles.detailLocation}>{selected.address}, {selected.county}, {selected.city}</Text>
              <View style={styles.factRow}>
                <Text style={styles.fact}>{selected.bedrooms || 0} dormitorios</Text>
                <Text style={styles.fact}>{selected.bathrooms || 0} banos</Text>
                <Text style={styles.fact}>{selected.areaM2 || 0} m2</Text>
              </View>
              <Text style={styles.sectionTitle}>Descripcion</Text>
              <Text style={styles.description}>{selected.description}</Text>
              <View style={styles.consultBox}>
                <Text style={styles.sectionTitleInside}>Consultar al agente</Text>
                <TextField label="Mensaje" multiline value={message} onChangeText={setMessage} placeholder="Hola, quisiera conocer mas detalles..." />
                <Button title="Enviar consulta" icon="send-outline" onPress={sendConsultation} />
              </View>
            </ScrollView>
          </SafeAreaView>
        ) : null}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  filters: { gap: 10, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
  list: { paddingTop: spacing.xs, paddingBottom: spacing.lg },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  modalBar: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.surface },
  backButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  modalTitle: { flex: 1, color: colors.ink, fontSize: 18, fontWeight: '800' },
  detailContent: { paddingBottom: spacing.xl },
  detailImage: { width: '100%', aspectRatio: 16 / 10 },
  detailTitle: { color: colors.ink, fontSize: 24, lineHeight: 30, fontWeight: '900', marginHorizontal: spacing.md, marginTop: spacing.lg },
  detailPrice: { color: colors.green, fontSize: 22, fontWeight: '900', marginHorizontal: spacing.md, marginTop: spacing.sm },
  detailLocation: { color: colors.muted, fontSize: 15, lineHeight: 21, marginHorizontal: spacing.md, marginTop: spacing.sm },
  factRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginHorizontal: spacing.md, marginTop: spacing.md },
  fact: { color: colors.ink, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 7, fontSize: 13, fontWeight: '700' },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: '800', marginHorizontal: spacing.md, marginTop: spacing.lg, marginBottom: spacing.sm },
  description: { color: colors.muted, fontSize: 15, lineHeight: 23, marginHorizontal: spacing.md },
  consultBox: { gap: spacing.sm, marginHorizontal: spacing.md, marginTop: spacing.lg },
  sectionTitleInside: { color: colors.ink, fontSize: 18, fontWeight: '800' }
});
