import { useCallback, useEffect, useState } from 'react';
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
import { AppHeader, Button, EmptyState, LoadingScreen, TextField } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme';

const statusLabel = {
  open: 'Abierta',
  answered: 'Respondida',
  closed: 'Cerrada'
};

export default function ConsultationsScreen({ refreshKey = 0 }) {
  const { session, apiBaseUrl } = useAuth();
  const isAgent = session.role === 'Agent';
  const [consultations, setConsultations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const data = await portalApi.consultations.list(apiBaseUrl, session.token);
      setConsultations(data.consultations || []);
    } catch (error) {
      Alert.alert('No se pudieron cargar las consultas', error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [apiBaseUrl, session.token]);

  useEffect(() => { load(); }, [load, refreshKey]);

  const submitResponse = async () => {
    if (!response.trim()) {
      Alert.alert('Escribe una respuesta');
      return;
    }
    try {
      await portalApi.consultations.respond(apiBaseUrl, session.token, selected.id, response.trim());
      setResponse('');
      setSelected(null);
      await load(false);
      Alert.alert('Respuesta enviada');
    } catch (error) {
      Alert.alert('No se pudo responder', error.message);
    }
  };

  const closeConsultation = async (consultation) => {
    try {
      await portalApi.consultations.updateStatus(apiBaseUrl, session.token, consultation.id, 'closed');
      await load(false);
    } catch (error) {
      Alert.alert('No se pudo cerrar la consulta', error.message);
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <AppHeader eyebrow={isAgent ? 'Agente' : 'Cliente'} title={isAgent ? 'Consultas recibidas' : 'Mis consultas'} />
      <FlatList
        data={consultations}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={consultations.length ? styles.list : styles.emptyList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(false); }} tintColor={colors.brand} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.status}>{statusLabel[item.status] || item.status}</Text>
              <Text style={styles.property} numberOfLines={1}>{item.property?.title || 'Propiedad'}</Text>
            </View>
            {isAgent && item.client ? <Text style={styles.client}>{item.client.name} {item.client.lastName}</Text> : null}
            <Text style={styles.message}>{item.message}</Text>
            {item.response ? (
              <View style={styles.responseBox}>
                <Text style={styles.responseLabel}>Respuesta</Text>
                <Text style={styles.responseText}>{item.response}</Text>
              </View>
            ) : null}
            <View style={styles.actions}>
              {isAgent && item.status !== 'closed' ? (
                <Button title={item.response ? 'Actualizar respuesta' : 'Responder'} icon="chatbubble-outline" compact onPress={() => { setSelected(item); setResponse(item.response || ''); }} />
              ) : null}
              {!isAgent && item.status !== 'closed' ? (
                <Button title="Cerrar" icon="checkmark-outline" variant="ghost" compact onPress={() => closeConsultation(item)} />
              ) : null}
            </View>
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No hay consultas" message={isAgent ? 'Las consultas sobre tus propiedades apareceran aqui.' : 'Tus preguntas y respuestas apareceran aqui.'} />}
      />

      <Modal visible={Boolean(selected)} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Responder consulta</Text>
            <Text style={styles.dialogQuestion}>{selected?.message}</Text>
            <TextField label="Respuesta" multiline value={response} onChangeText={setResponse} />
            <View style={styles.dialogActions}>
              <Button title="Cancelar" variant="ghost" onPress={() => setSelected(null)} />
              <Button title="Enviar" icon="send-outline" onPress={submitResponse} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  list: { paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.lg, gap: 10 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 6, padding: spacing.md },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  status: { color: colors.blue, backgroundColor: colors.softBlue, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4, fontSize: 12, fontWeight: '800' },
  property: { flex: 1, color: colors.ink, fontSize: 15, fontWeight: '800' },
  client: { color: colors.brand, fontSize: 13, fontWeight: '700', marginTop: spacing.sm },
  message: { color: colors.ink, fontSize: 15, lineHeight: 22, marginTop: spacing.md },
  responseBox: { backgroundColor: colors.softGreen, borderLeftWidth: 3, borderLeftColor: colors.green, padding: 12, marginTop: spacing.md },
  responseLabel: { color: colors.green, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  responseText: { color: colors.ink, fontSize: 14, lineHeight: 20, marginTop: spacing.xs },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: spacing.md },
  overlay: { flex: 1, justifyContent: 'center', padding: spacing.lg, backgroundColor: 'rgba(17,20,18,0.52)' },
  dialog: { borderRadius: 6, backgroundColor: colors.canvas, padding: spacing.lg, gap: spacing.md },
  dialogTitle: { color: colors.ink, fontSize: 20, fontWeight: '900' },
  dialogQuestion: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm }
});
