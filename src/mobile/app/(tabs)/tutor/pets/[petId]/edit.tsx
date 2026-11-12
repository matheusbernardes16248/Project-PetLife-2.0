import { PetFormActions } from '@/components/pet-form/pet-form-actions';
import {
  PetFormFields,
  type PetFormFieldsValues,
} from '@/components/pet-form/pet-form-fields';
import { PetPhotoPicker } from '@/components/pet-form/pet-photo-picker';
import { Colors } from '@/constants/theme';
import { UserContext } from '@/contexts/userContext';
import {
  birthIsoToApproximateIdadeField,
  parseIdadeToDataNascimento,
  parsePesoKg,
} from '@/lib/petFormParse';
import {
  fetchTutorPetRow,
  updateTutorPet,
} from '@/lib/tutorHomeData';
import { uploadImageToCloudinary } from '@/lib/cloudinary';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Bell, ChevronLeft, Heart } from '@/lib/lucide';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { NotificationsContext } from "@/contexts/notificationsContext";
import { HomeHeader } from "@/components/home-header";

export default function EditPetScreen() {
  const router = useRouter();
  const { user } = useContext(UserContext);
  const { setNotifications } = useContext(NotificationsContext);
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [originalDataNascimento, setOriginalDataNascimento] = useState<
    string | null
  >(null);
  const [remoteFotoUrl, setRemoteFotoUrl] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [especie, setEspecie] = useState("");
  const [raca, setRaca] = useState("");
  const [idade, setIdade] = useState("");
  const [peso, setPeso] = useState("");
  const [microchip, setMicrochip] = useState("");
  const [localPhoto, setLocalPhoto] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goBack = () => router.back();

  const load = useCallback(async () => {
    if (!resolvedPetId) {
      setLoadError(true);
      setLoading(false);
      return;
    }
    if (!user?.id) {
      return;
    }
    setLoading(true);
    setLoadError(false);
    try {
      const row = await fetchTutorPetRow(resolvedPetId, String(user.id));
      if (!row) {
        setLoadError(true);
        return;
      }
      setNome(String(row.nome ?? ""));
      setEspecie(String(row.especie ?? ""));
      setRaca(
        row.raca != null && String(row.raca).trim() !== ""
          ? String(row.raca)
          : "",
      );
      setMicrochip(
        row.microchip != null && String(row.microchip).trim() !== ""
          ? String(row.microchip).trim()
          : "",
      );
      const birth =
        row.data_nascimento != null ? String(row.data_nascimento).trim() : null;
      setOriginalDataNascimento(birth && birth.length > 0 ? birth : null);
      const { idadeDisplay } = birthIsoToApproximateIdadeField(birth);
      setIdade(idadeDisplay);
      if (row.peso_kg != null && !Number.isNaN(Number(row.peso_kg))) {
        setPeso(String(row.peso_kg));
      } else {
        setPeso("");
      }
      const url = row.foto_url?.trim();
      setRemoteFotoUrl(url && url.length > 0 ? url : null);
      setLocalPhoto(null);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [resolvedPetId, user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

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
    if (!resolvedPetId) {
      setError("Pet inválido.");
      return;
    }
    if (!nome.trim() || !especie.trim()) {
      setError("Preencha pelo menos o nome e a espécie.");
      return;
    }
    if (!user?.id) {
      setError("Sessão inválida. Entre novamente.");
      return;
    }

    const pesoKg = parsePesoKg(peso);
    const parsedBirth = parseIdadeToDataNascimento(idade);
    let dataNascimento: string | null;
    if (parsedBirth) {
      dataNascimento = parsedBirth;
    } else if (originalDataNascimento?.trim()) {
      dataNascimento = originalDataNascimento.trim();
    } else {
      dataNascimento = null;
    }

    const chip = microchip.trim();
    let fotoUrl: string | null = remoteFotoUrl;

    if (localPhoto) {
      setUploading(true);
      try {
        const { secureUrl } = await uploadImageToCloudinary(localPhoto, {
          folder: "petlife/pets",
        });
        fotoUrl = secureUrl;
      } catch {
        setError(
          "Não foi possível enviar a foto. Verifique as configurações do Cloudinary e tente novamente.",
        );
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    setSaving(true);
    try {
      await updateTutorPet(resolvedPetId, String(user.id), {
        nome: nome.trim(),
        especie: especie.trim(),
        raca: raca.trim() ? raca.trim() : null,
        peso_kg: pesoKg,
        data_nascimento: dataNascimento,
        microchip: chip.length > 0 ? chip : null,
        foto_url: fotoUrl,
      }).then(() => {
        setNotifications((prev) => prev + 1);
      });
      router.back();
    } catch (e) {
      const message =
        e instanceof Error && e.message === "FORBIDDEN"
          ? "Você não tem permissão para editar este pet."
          : "Não foi possível salvar. Verifique se o json-server está rodando.";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const photoUri = localPhoto ?? remoteFotoUrl;

  if (loading) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.safe} edges={["top"]}>
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={Colors.orangeMedium} />
          </View>
        </SafeAreaView>
      </>
    );
  }

  if (loadError || !resolvedPetId) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.safe} edges={["top"]}>
          <View style={styles.loadingWrap}>
            <Text style={styles.errorTitle}>
              Não foi possível carregar o pet
            </Text>
            <Pressable style={styles.retryBtn} onPress={goBack}>
              <Text style={styles.retryBtnText}>Voltar</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.topHeader}>
          <HomeHeader />
        </View>

        <Pressable
          style={styles.navRow}
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <ChevronLeft size={28} color="#111" strokeWidth={2} />
          <Text style={styles.navTitle}>Editar pet</Text>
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
              photoUri={photoUri}
              onPickPhoto={(uri) => {
                setLocalPhoto(uri);
                setError(null);
              }}
              onPermissionError={setError}
              accessibilityLabel="Foto do pet"
            />

            <PetFormFields values={formValues} onChange={handleFieldChange} />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <PetFormActions
              onCancel={goBack}
              onSubmit={submit}
              submitLabel="Salvar"
              busyLabel="Salvando…"
              uploading={uploading}
              busy={isBusy}
              disabled={!canSubmit}
              submitAccessibilityLabel="Salvar alterações do pet"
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
    backgroundColor: "#fff",
  },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
    marginBottom: 16,
    textAlign: "center",
  },
  retryBtn: {
    backgroundColor: Colors.blueMedium,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  retryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  topHeader: {
    paddingHorizontal: 20,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: "#fff",
  },
  navTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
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
    color: "#b91c1c",
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
});
