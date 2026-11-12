import { HomeHeader } from '@/components/home-header';
import { PetFormActions } from '@/components/pet-form/pet-form-actions';
import {
  PetFormFields,
  type PetFormFieldsValues,
} from '@/components/pet-form/pet-form-fields';
import { PetPhotoPicker } from '@/components/pet-form/pet-photo-picker';
import { UserContext } from '@/contexts/userContext';
import { getJsonServerBaseUrl } from '@/lib/jsonServerBaseUrl';
import { parseIdadeToDataNascimento, parsePesoKg } from '@/lib/petFormParse';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, Stack } from 'expo-router';
import { ChevronLeft } from '@/lib/lucide';
import { useCallback, useContext, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AddPetScreen() {
  const router = useRouter();
  const { user } = useContext(UserContext);
  const [nome, setNome] = useState('');
  const [especie, setEspecie] = useState('');
  const [raca, setRaca] = useState('');
  const [idade, setIdade] = useState('');
  const [peso, setPeso] = useState('');
  const [microchip, setMicrochip] = useState('');
  const [localPhoto, setLocalPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goBack = () => router.back();

  const isBusy = saving || uploading;
  const canSubmit =
    nome.trim().length > 0 && especie.trim().length > 0 && !isBusy;

  const formValues: PetFormFieldsValues = {
    nome,
    especie,
    raca,
    idade,
    peso,
    microchip,
  };

  const handleFieldChange = useCallback(
    (field: keyof PetFormFieldsValues, value: string) => {
      switch (field) {
        case 'nome':
          setNome(value);
          break;
        case 'especie':
          setEspecie(value);
          break;
        case 'raca':
          setRaca(value);
          break;
        case 'idade':
          setIdade(value);
          break;
        case 'peso':
          setPeso(value);
          break;
        case 'microchip':
          setMicrochip(value);
          break;
      }
    },
    [],
  );

  const submit = async () => {
    setError(null);
    if (!nome.trim() || !especie.trim()) {
      setError('Preencha pelo menos o nome e a espécie.');
      return;
    }
    if (!user?.id) {
      setError('Sessão inválida. Entre novamente.');
      return;
    }

    const pesoKg = parsePesoKg(peso);
    const dataNascimento = parseIdadeToDataNascimento(idade);
    const chip = microchip.trim();

    const body: Record<string, unknown> = {
      nome: nome.trim(),
      tutor_id: user?.id,
      especie: especie.trim(),
      raca: raca.trim() || null,
      foto_url: null,
      criado_at: new Date().toISOString(),
    };
    if (pesoKg != null) body.peso_kg = pesoKg;
    if (dataNascimento) body.data_nascimento = dataNascimento;
    if (chip.length > 0) body.microchip = chip;

    if (localPhoto) {
      setUploading(true);
      try {
        const { secureUrl } = await uploadImageToCloudinary(localPhoto, {
          folder: 'petlife/pets',
        });
        body.foto_url = secureUrl;
      } catch {
        setError(
          'Não foi possível enviar a foto. Verifique as configurações do Cloudinary e tente novamente.',
        );
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    setSaving(true);
    try {
      const base = getJsonServerBaseUrl();
      const res = await fetch(`${base}/pets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const msg = await res.text().catch(() => '');
        throw new Error(msg || `HTTP ${res.status}`);
      }
      router.back();
    } catch {
      setError(
        'Não foi possível salvar. Verifique se o json-server está rodando.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader notificationCount={4} />
        </View>

        <Pressable
          style={styles.navRow}
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <ChevronLeft size={28} color="#111" strokeWidth={2} />
          <Text style={styles.navTitle}>Adicionar Pet</Text>
        </Pressable>

        <LinearGradient
          colors={['#f0f4f8', '#e8eef5', '#f5f0f8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientFill}
        >
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <PetPhotoPicker
              photoUri={localPhoto}
              onPickPhoto={(uri) => {
                setLocalPhoto(uri);
                setError(null);
              }}
              onPermissionError={setError}
            />

            <PetFormFields values={formValues} onChange={handleFieldChange} />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PetFormActions
              onCancel={goBack}
              onSubmit={submit}
              submitLabel="Adicionar"
              busyLabel="Salvando…"
              uploading={uploading}
              busy={isBusy}
              disabled={!canSubmit}
              submitAccessibilityLabel="Adicionar pet"
            />
          </ScrollView>
        </LinearGradient>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  homeHeaderWrapper: {
    paddingHorizontal: 20,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
  },
  navTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
  },
  gradientFill: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
});
