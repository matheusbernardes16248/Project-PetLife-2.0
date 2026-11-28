import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import type { ReactNode } from "react";
import { Pressable, Text } from "react-native";
import { AuthProvider, useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import { clearAuth, getToken } from "@/lib/authStorage";
import LoginScreen from "@/app/login";
import RegisterScreen from "@/app/register";

const mockRouter = {
  navigate: jest.fn(),
  replace: jest.fn(),
};

jest.mock("expo-router", () => ({
  useRouter: () => mockRouter,
}));

jest.mock("@/lib/api", () => ({
  api: { post: jest.fn() },
  setUnauthorizedHandler: jest.fn(),
}));

jest.mock("@/components/go-back-button", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("@/components/gradient-banner", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("@/components/gradient-button", () => {
  const ReactModule = jest.requireActual("react");
  const { Pressable: MockPressable, Text: MockText } =
    jest.requireActual("react-native");

  return {
    __esModule: true,
    default: ({
      disabled,
      text,
      handlePress,
    }: {
      disabled?: boolean;
      text: string;
      handlePress: () => void;
    }) =>
      ReactModule.createElement(
        MockPressable,
        { disabled, onPress: handlePress },
        ReactModule.createElement(MockText, null, text),
      ),
  };
});

function AuthStateProbe() {
  const { user, signOut } = useAuth();

  return (
    <>
      <Text testID="auth-state">
        {user ? `${user.name}:${user.role}` : "signed-out"}
      </Text>
      <Pressable onPress={() => void signOut()}>
        <Text>Encerrar sessão</Text>
      </Pressable>
    </>
  );
}

async function renderWithAuth(screenContent: ReactNode) {
  await render(
    <AuthProvider>
      {screenContent}
      <AuthStateProbe />
    </AuthProvider>,
  );
}

describe("autenticação mobile", () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    jest.mocked(api.post).mockReset();
    await clearAuth();
  });

  afterEach(() => {
    cleanup();
  });

  it("valida a senha no login antes de chamar a API", async () => {
    await renderWithAuth(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText("seu@email"),
      "ana@example.com",
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("Digite sua senha"),
      "1234",
    );
    await fireEvent.press(screen.getByText("Entrar"));

    expect(
      await screen.findByText("A senha deve ter pelo menos 5 caracteres."),
    ).toBeTruthy();
    expect(api.post).not.toHaveBeenCalled();
    expect(screen.getByTestId("auth-state").props.children).toBe("signed-out");
  });

  it("mapeia credenciais inválidas sem iniciar uma sessão", async () => {
    jest.mocked(api.post).mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 401 },
    });
    await renderWithAuth(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText("seu@email"),
      "ana@example.com",
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("Digite sua senha"),
      "senha-valida",
    );
    await fireEvent.press(screen.getByText("Entrar"));

    expect(
      await screen.findByText(
        "As informações de login que você inseriu estão incorretas.",
      ),
    ).toBeTruthy();
    expect(screen.getByTestId("auth-state").props.children).toBe("signed-out");
    expect(await getToken()).toBeNull();
  });

  it("inicia sessão após login, direciona pelo perfil e encerra limpando o token", async () => {
    jest.mocked(api.post).mockResolvedValueOnce({
      data: {
        token: "jwt-vet",
        user: {
          id: "vet-1",
          name: "Ana",
          email: "ana@example.com",
          role: "Veterinário",
        },
      },
    });
    await renderWithAuth(<LoginScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText("seu@email"),
      "ana@example.com",
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("Digite sua senha"),
      "senha-valida",
    );
    await fireEvent.press(screen.getByText("Entrar"));

    await waitFor(() => {
      expect(mockRouter.replace).toHaveBeenCalledWith("/vet");
      expect(screen.getByTestId("auth-state").props.children).toBe(
        "Ana:Veterinário",
      );
    });
    expect(await getToken()).toBe("jwt-vet");

    await fireEvent.press(screen.getByText("Encerrar sessão"));
    await waitFor(() =>
      expect(screen.getByTestId("auth-state").props.children).toBe("signed-out"),
    );
    expect(await getToken()).toBeNull();
  });

  it("cria conta, inicia sessão como tutor e encaminha para a seleção de perfil", async () => {
    jest.mocked(api.post).mockResolvedValueOnce({
      data: {
        token: "jwt-new-user",
        user: {
          id: "user-1",
          name: "Joana",
          email: "joana@example.com",
        },
      },
    });
    await renderWithAuth(<RegisterScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText("Digite seu nome"),
      "Joana",
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("seu@email"),
      "joana@example.com",
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("Mínimo 5 caracteres"),
      "senha-valida",
    );
    await fireEvent.press(screen.getByText("Criar conta"));

    await waitFor(() => {
      expect(mockRouter.replace).toHaveBeenCalledWith("/choose-profile");
      expect(screen.getByTestId("auth-state").props.children).toBe(
        "Joana:Tutor",
      );
    });
    expect(await getToken()).toBe("jwt-new-user");
  });
});
