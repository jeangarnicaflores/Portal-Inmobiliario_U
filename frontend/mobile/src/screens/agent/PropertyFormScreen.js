import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { portalApi } from '../../api/client';
import { AppHeader, Button, SegmentedControl, TextField } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing } from '../../theme';

const initialForm = {
  title: '',
  description: '',
  address: '',
  county: '',
  city: '',
  region: '',
  operationType: 'sale',
  typeId: '1',
  price_clp: '',
  areaM2: '',
  bedrooms: '',
  bathrooms: '',
  hasParking: false
};

const toForm = (property) => {
  if (!property) return initialForm;
  return Object.keys(initialForm).reduce((result, key) => ({
    ...result,
    [key]: typeof initialForm[key] === 'boolean'
      ? Boolean(property[key])
      : String(property[key] ?? initialForm[key])
  }), {});
};

export default function PropertyFormScreen({ initialProperty, onSaved, onCancel }) {
  const { session, apiBaseUrl } = useAuth();
  const [form, setForm] = useState(() => toForm(initialProperty));
  const [submitting, setSubmitting] = useState(false);
  const isEditing = Boolean(initialProperty);

  useEffect(() => { setForm(toForm(initialProperty)); }, [initialProperty]);

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const submit = async () => {
    const required = ['title', 'description', 'address', 'county', 'city', 'region'];
    if (required.some((field) => !form[field].trim())) {
      Alert.alert('Faltan datos', 'Completa todos los campos obligatorios.');
      return;
    }

    const payload = {
      ...form,
      typeId: Number(form.typeId),
      price_clp: form.price_clp ? Number(form.price_clp) : null,
      areaM2: form.areaM2 ? Number(form.areaM2) : null,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null
    };

    try {
      setSubmitting(true);
      if (isEditing) {
        await portalApi.properties.update(apiBaseUrl, session.token, initialProperty.id, payload);
      } else {
        await portalApi.properties.create(apiBaseUrl, session.token, payload);
      }
      setForm(initialForm);
      Alert.alert(isEditing ? 'Propiedad actualizada' : 'Propiedad publicada');
      onSaved?.();
    } catch (error) {
      Alert.alert('No se pudo guardar la propiedad', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safe}>
      <AppHeader eyebrow="Agente" title={isEditing ? 'Editar propiedad' : 'Publicar propiedad'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
          <TextField label="Titulo *" value={form.title} onChangeText={(value) => update('title', value)} />
          <TextField label="Descripcion *" multiline value={form.description} onChangeText={(value) => update('description', value)} />
          <TextField label="Direccion *" value={form.address} onChangeText={(value) => update('address', value)} />
          <View style={styles.row}>
            <TextField style={styles.flex} label="Comuna *" value={form.county} onChangeText={(value) => update('county', value)} />
            <TextField style={styles.flex} label="Ciudad *" value={form.city} onChangeText={(value) => update('city', value)} />
          </View>
          <TextField label="Region *" value={form.region} onChangeText={(value) => update('region', value)} />
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Operacion</Text>
            <SegmentedControl
              value={form.operationType}
              onChange={(value) => update('operationType', value)}
              options={[{ value: 'sale', label: 'Venta' }, { value: 'rental', label: 'Arriendo' }]}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Tipo de propiedad</Text>
            <SegmentedControl
              value={form.typeId}
              onChange={(value) => update('typeId', value)}
              options={[
                { value: '1', label: 'Casa' },
                { value: '2', label: 'Depto.' },
                { value: '3', label: 'Oficina' }
              ]}
            />
            <SegmentedControl
              value={form.typeId}
              onChange={(value) => update('typeId', value)}
              options={[
                { value: '4', label: 'Comercial' },
                { value: '5', label: 'Otro' }
              ]}
            />
          </View>
          <TextField label="Precio CLP" value={form.price_clp} onChangeText={(value) => update('price_clp', value)} keyboardType="numeric" />
          <View style={styles.row}>
            <TextField style={styles.flex} label="Superficie m2" value={form.areaM2} onChangeText={(value) => update('areaM2', value)} keyboardType="numeric" />
            <TextField style={styles.flex} label="Dormitorios" value={form.bedrooms} onChangeText={(value) => update('bedrooms', value)} keyboardType="numeric" />
            <TextField style={styles.flex} label="Banos" value={form.bathrooms} onChangeText={(value) => update('bathrooms', value)} keyboardType="numeric" />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Estacionamiento</Text>
            <Switch value={form.hasParking} onValueChange={(value) => update('hasParking', value)} trackColor={{ false: colors.line, true: colors.green }} />
          </View>
          <View style={styles.actions}>
            {isEditing ? <Button title="Cancelar" variant="ghost" onPress={onCancel} /> : null}
            <Button
              title={submitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Publicar'}
              icon="save-outline"
              disabled={submitting}
              onPress={submit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  form: { gap: 14, paddingHorizontal: spacing.md, paddingBottom: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.sm },
  fieldGroup: { gap: 6 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  switchRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: colors.line },
  switchLabel: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm, marginTop: spacing.sm }
});
