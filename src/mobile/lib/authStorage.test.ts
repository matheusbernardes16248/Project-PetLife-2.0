import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearAuth, getToken, saveToken } from "./authStorage";

describe("authStorage", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("retorna null quando nao ha token salvo", async () => {
    expect(await getToken()).toBeNull();
  });

  it("salva e le o token", async () => {
    await saveToken("abc.123");
    expect(await getToken()).toBe("abc.123");
  });

  it("clearAuth remove o token", async () => {
    await saveToken("abc.123");
    await clearAuth();
    expect(await getToken()).toBeNull();
  });
});
