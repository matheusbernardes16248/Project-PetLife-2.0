import AsyncStorage from "@react-native-async-storage/async-storage";
import { clearAuth, getToken, getUser, saveToken, saveUser } from "./authStorage";

describe("authStorage", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it("salva e le o token", async () => {
    await saveToken("abc.123");
    expect(await getToken()).toBe("abc.123");
  });

  it("salva e le o usuario", async () => {
    const user = {
      id: "1",
      name: "Teste",
      email: "teste@petlife.com",
      role: "Tutor",
    };
    await saveUser(user);
    expect(await getUser()).toEqual(user);
  });

  it("clearAuth remove token e usuario", async () => {
    await saveToken("abc.123");
    await saveUser({ id: "1", name: "T", email: "t@p.com", role: "Tutor" });

    await clearAuth();

    expect(await getToken()).toBeNull();
    expect(await getUser()).toBeNull();
  });
});
