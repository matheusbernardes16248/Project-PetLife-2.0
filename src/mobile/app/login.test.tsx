import { render, screen } from "@testing-library/react-native";
import { AuthProvider } from "@/contexts/authContext";
import LoginScreen from "./login";

jest.mock("expo-router", () => ({
  useRouter: () => ({ navigate: jest.fn(), replace: jest.fn() }),
}));

describe("LoginScreen", () => {
  it("renderiza os campos de email e senha e o botao Entrar", () => {
    render(
      <AuthProvider>
        <LoginScreen />
      </AuthProvider>,
    );

    expect(screen.getByPlaceholderText("seu@email")).toBeTruthy();
    expect(screen.getByPlaceholderText("Digite sua senha")).toBeTruthy();
    expect(screen.getByText("Entrar")).toBeTruthy();
  });
});
