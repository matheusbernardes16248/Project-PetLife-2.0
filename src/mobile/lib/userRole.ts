import type { AuthUser } from "@/lib/authStorage";

export const ROLE_TUTOR = "Tutor";
export const ROLE_VET = "Veterinário";

export function isVeterinario(role: string | null | undefined): boolean {
  return role === ROLE_VET;
}

export function isTutor(role: string | null | undefined): boolean {
  return role === ROLE_TUTOR;
}

export function homePathForRole(
  role: string | null | undefined,
): "/vet" | "/tutor" | "/login" {
  if (isVeterinario(role)) return "/vet";
  if (isTutor(role)) return "/tutor";
  return "/login";
}

export function profilePathForRole(
  role: string | null | undefined,
): "/vet/profile" | "/profile" | "/login" {
  if (isVeterinario(role)) return "/vet/profile";
  if (isTutor(role)) return "/profile";
  return "/login";
}

export function isTutorAreaPath(pathname: string): boolean {
  return (
    pathname === "/tutor" ||
    pathname.startsWith("/tutor/") ||
    pathname === "/profile" ||
    pathname === "/search" ||
    pathname === "/calendar"
  );
}

export function isVetAreaPath(pathname: string): boolean {
  return pathname === "/vet" || pathname.startsWith("/vet/");
}

export function isPublicAuthPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/recover")
  );
}

export function mergeProfileUser(
  current: AuthUser,
  incoming: Partial<AuthUser>,
): AuthUser {
  const incomingRole = incoming.role?.trim();
  const role =
    incomingRole === ROLE_VET || incomingRole === ROLE_TUTOR
      ? incomingRole
      : current.role;

  const hasSelectedRole =
    incoming.hasSelectedRole === true || current.hasSelectedRole === true
      ? true
      : (incoming.hasSelectedRole ?? current.hasSelectedRole);

  return {
    ...current,
    ...incoming,
    role,
    hasSelectedRole,
  };
}
