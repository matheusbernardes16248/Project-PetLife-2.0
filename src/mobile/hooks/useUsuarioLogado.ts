// Quem está logado, para as telas de Agenda e Notificações (arquivo da Lara).
//
// O login pela API guarda o usuário no AuthContext (useAuth). O UserContext antigo
// ainda existe em outras telas, então ele fica como reserva. Assim a Agenda funciona
// com o login novo sem precisar mudar o login nem os contextos de outras pessoas.

import { useContext } from "react";
import { useAuth } from "@/contexts/authContext";
import { UserContext } from "@/contexts/userContext";

export type UsuarioLogado = {
  /** Id do usuário na API (ou null enquanto ninguém entrou). */
  id: string | null;
  /** true quando quem está logado é veterinário. */
  ehVeterinario: boolean;
};

export function useUsuarioLogado(): UsuarioLogado {
  const { user: usuarioDaApi } = useAuth();
  const { user: usuarioAntigo } = useContext(UserContext);

  const id = usuarioDaApi?.id ?? usuarioAntigo?.id ?? null;
  const papel = (usuarioDaApi?.role ?? "").toLowerCase();
  const ehVeterinario = usuarioDaApi
    ? papel.startsWith("vet")
    : usuarioAntigo?.perfil === "veterinario";

  return { id: id ? String(id) : null, ehVeterinario };
}
