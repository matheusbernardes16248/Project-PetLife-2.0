import { FormInput } from "@/components/form-input";
import GradientButton from "@/components/gradient-button";
import {
  Colors,
  FontFamily,
  Spacing,
  Typography,
  Radius,
} from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import { profilePathForRole } from "@/lib/userRole";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import { Dispatch, SetStateAction, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AsteriskIcon } from "@/components/icons";
import GoBackButton from "@/components/go-back-button";

const MIN_PASSWORD_LEN = 5;

const ChangePasswordScreen = () => {
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const { user } = useAuth();
  const router = useRouter();

  const navigateUrl = profilePathForRole(user?.role);

  const handleSubmit = async () => {
    setError(null);
    if (!currentPassword) {
      setError("Informe sua senha atual.");
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LEN) {
      setError(
        `A nova senha deve ter pelo menos ${MIN_PASSWORD_LEN} caracteres.`,
      );
      return;
    }
    if (newPassword !== newPasswordConfirmation) {
      setError("A nova senha e a confirmação não coincidem.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("A nova senha não pode ser igual à senha atual.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/users/changepassword", {
        CurrentPassword: currentPassword,
        NewPassword: newPassword,
        ConfirmPassword: newPasswordConfirmation,
      });
      setDone(true);
    } catch (requestError: unknown) {
      console.error("Não foi possível alterar a senha.", requestError);
      setError(
        isAxiosError(requestError) && requestError.response?.status === 401
          ? "Senha atual incorreta."
          : "Não foi possível alterar a senha. Verifique os dados e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Text style={styles.loading}>...</Text>;

  return (
    <View style={styles.changePassword}>
      <GoBackButton style={{ position: "absolute", top: "5%" }} />
      <LinearGradient
        style={styles.gradientIcon}
        colors={[Colors.orangeMedium, Colors.pinkMedium]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1.5, y: 2 }}
        locations={[0.01, 0.5]}
      >
        <AsteriskIcon />
      </LinearGradient>
      <Text style={styles.title}>Redefinição de senha</Text>
      <Text style={done ? styles.subtitleDone : styles.subtitle}>
        {done
          ? "Senha redefinida com sucesso!"
          : "Preencha os campos abaixo com sua nova senha"}
      </Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <ChangePasswordForm
        requireCurrent
        currentPassword={currentPassword}
        newPassword={newPassword}
        newPasswordConfirmation={newPasswordConfirmation}
        setCurrentPassword={setCurrentPassword}
        setNewPassword={setNewPassword}
        setNewPasswordConfirmation={setNewPasswordConfirmation}
        handleSubmit={
          done ? () => router.navigate(navigateUrl) : () => void handleSubmit()
        }
        buttonText={done ? "Retornar para o perfil" : "Redefinir"}
        hideInputs={done}
      />
    </View>
  );
};

export default ChangePasswordScreen;

interface ChangePasswordFormProps {
  requireCurrent: boolean;
  currentPassword?: string;
  newPassword: string;
  buttonText: string;
  newPasswordConfirmation: string;
  setCurrentPassword?: Dispatch<SetStateAction<string>>;
  setNewPassword: Dispatch<SetStateAction<string>>;
  setNewPasswordConfirmation: Dispatch<SetStateAction<string>>;
  handleSubmit: () => void;
  hideInputs?: boolean;
}

const ChangePasswordForm = ({
  requireCurrent,
  currentPassword,
  newPassword,
  newPasswordConfirmation,
  setCurrentPassword,
  setNewPassword,
  setNewPasswordConfirmation,
  handleSubmit,
  buttonText,
  hideInputs = false,
}: ChangePasswordFormProps) => {
  return (
    <View>
      {requireCurrent && !hideInputs && (
        <FormInput
          placeholder="******"
          label="Senha atual"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry={true}
        />
      )}
      {!hideInputs && (
        <>
          <FormInput
            placeholder="******"
            label="Nova senha"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry={true}
          />
          <FormInput
            secureTextEntry={true}
            placeholder="******"
            label="Confirmação"
            value={newPasswordConfirmation}
            onChangeText={setNewPasswordConfirmation}
          />
        </>
      )}
      <View style={styles.submitButtonWrapper}>
        <GradientButton text={buttonText} handlePress={handleSubmit} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  loading: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  changePassword: {
    margin: Spacing.xxl,
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: Typography.xxl,
    fontFamily: FontFamily.primary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing.xxl,
  },
  subtitleDone: {
    textAlign: "center",
    marginBottom: Spacing.xxl,
    color: Colors.success,
  },
  submitButtonWrapper: {
    marginTop: Spacing.xl,
  },
  error: {
    color: Colors.danger,
  },
  gradientIcon: {
    width: 65,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    left: "50%",
    transform: [
      {
        translateX: "-50%",
      },
    ],
  },
});
