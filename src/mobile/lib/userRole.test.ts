import type { AuthUser } from "./authStorage";
import {
  homePathForRole,
  isTutor,
  isTutorAreaPath,
  isVeterinario,
  mergeProfileUser,
  profilePathForRole,
} from "./userRole";

const vetUser: AuthUser = {
  id: "1",
  name: "Ana",
  email: "ana@petlife.com",
  role: "Veterinário",
  hasSelectedRole: true,
};

describe("userRole", () => {
  it("reconhece apenas o papel Veterinário como vet", () => {
    expect(isVeterinario("Veterinário")).toBe(true);
    expect(isVeterinario("Tutor")).toBe(false);
    expect(isVeterinario(undefined)).toBe(false);
    expect(isVeterinario(null)).toBe(false);
  });

  it("nao trata ausencia de user como tutor nas rotas de destino", () => {
    expect(homePathForRole(undefined)).toBe("/login");
    expect(homePathForRole(null)).toBe("/login");
    expect(profilePathForRole(undefined)).toBe("/login");
    expect(isTutor(undefined)).toBe(false);
  });

  it("identifica area de tutor sem incluir rotas de vet", () => {
    expect(isTutorAreaPath("/profile")).toBe(true);
    expect(isTutorAreaPath("/tutor")).toBe(true);
    expect(isTutorAreaPath("/vet/profile")).toBe(false);
  });

  it("preserva role e hasSelectedRole quando o changeprofile omite ou zera", () => {
    const merged = mergeProfileUser(vetUser, {
      name: "Ana Costa",
      role: "",
      hasSelectedRole: false,
    });
    expect(merged.name).toBe("Ana Costa");
    expect(merged.role).toBe("Veterinário");
    expect(merged.hasSelectedRole).toBe(true);
  });

  it("aceita troca de papel quando a API devolve um role conhecido", () => {
    const merged = mergeProfileUser(vetUser, {
      role: "Tutor",
      hasSelectedRole: true,
    });
    expect(merged.role).toBe("Tutor");
  });
});
