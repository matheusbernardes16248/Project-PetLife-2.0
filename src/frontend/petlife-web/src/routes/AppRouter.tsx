import { BrowserRouter, Routes } from "react-router-dom";
// Ao adicionar páginas, importe também `Route`:
//   import { BrowserRouter, Routes, Route } from "react-router-dom";

/**
 * Roteador central da aplicação.
 *
 * Cada integrante adiciona aqui a rota da sua página, importando o componente
 * de `src/pages/`. Exemplo:
 *
 *   import Login from "../pages/Login";
 *   ...
 *   <Route path="/login" element={<Login />} />
 *
 * Mantenha as rotas organizadas por área (auth, tutor, vet, prontuário).
 */
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* As rotas das páginas serão adicionadas aqui pelos integrantes. */}
      </Routes>
    </BrowserRouter>
  );
}
