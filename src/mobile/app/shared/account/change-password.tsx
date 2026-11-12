import { FormInput } from "@/components/form-input";
import GradientButton from "@/components/gradient-button";
import {
  Colors,
  FontFamily,
  Spacing,
  Typography,
  Radius,
} from "@/constants/theme";
import { UserContext } from "@/contexts/userContext";
import { ChangePassword } from "@/lib/changePasswordApi";
import { useRouter } from "expo-router";
import { Dispatch, SetStateAction, useContext, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { AsteriskIcon } from "@/components/icons";
import GoBackButton from "@/components/go-back-button";
import { NotificationsContext } from "@/contexts/notificationsContext";

const MIN_PASSWORD_LEN = 5;

const ChangePasswordScreen = () => {
  const [loading, setLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setnewPassword] = useState("");
  const [newPasswordConfirmation, setnewPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const { user, setUser } = useContext(UserContext);
  const { setNotifications } = useContext(NotificationsContext);
  const router = useRouter();

  const navigateUrl =
    user?.perfil === "tutor" ? "/tutor/profile" : "/vet/profile";

  const updateUserContext = (password: string) => {
    setUser((prevUser) => prevUser && { ...prevUser, password });
    setNotifications((prev) => prev + 1);
    setDone(true);
    setLoading(false);
  };

  const handleSubmit = () => {
    setLoading(true);
    setError(null);
    if (user?.password !== currentPassword) {
      setError("Senha atual incorreta");
      setLoading(false);
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LEN) {
      setError(
        `A nova senha deve ter pelo menos ${MIN_PASSWORD_LEN} caracteres.`,
      );
      setLoading(false);
      return;
    }
    if (newPassword !== newPasswordConfirmation) {
      setError("Nova senha não confirma");
      setLoading(false);
      return;
    }
    if (newPassword === user?.password) {
      setError("A nova senha não pode ser igual a senha antiga");
      setLoading(false);
      return;
    }
    ChangePassword(user?.id, newPassword, updateUserContext);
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
        setnewPassword={setnewPassword}
        setnewPasswordConfirmation={setnewPasswordConfirmation}
        handleSubmit={done ? () => router.navigate(navigateUrl) : handleSubmit}
        buttonText={done ? "Retornar para o perfil" : "Redefinir"}
        hideInputs={done}
      />
    </View>
  );
};

export default ChangePasswordScreen;

interface ChangePasswordForm {
  requireCurrent: boolean;
  currentPassword?: string;
  newPassword: string;
  buttonText: string;
  newPasswordConfirmation: string;
  setCurrentPassword?: Dispatch<SetStateAction<string>>;
  setnewPassword: Dispatch<SetStateAction<string>>;
  setnewPasswordConfirmation: Dispatch<SetStateAction<string>>;
  handleSubmit: () => void;
  hideInputs?: boolean;
}

const ChangePasswordForm = ({
  requireCurrent,
  currentPassword,
  newPassword,
  newPasswordConfirmation,
  setCurrentPassword,
  setnewPassword,
  setnewPasswordConfirmation,
  handleSubmit,
  buttonText,
  hideInputs = false,
}: ChangePasswordForm) => {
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
            onChangeText={setnewPassword}
            secureTextEntry={true}
          />
          <FormInput
            secureTextEntry={true}
            placeholder="******"
            label="Confirmação"
            value={newPasswordConfirmation}
            onChangeText={setnewPasswordConfirmation}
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
