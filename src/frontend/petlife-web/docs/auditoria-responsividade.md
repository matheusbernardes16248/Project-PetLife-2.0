# Auditoria de responsividade — PetLife Web

Branch: `feat/web-responsividade`
Escopo: `src/frontend/petlife-web` (React + Vite, CSS Modules)
Breakpoints adotados no projeto: **900px** (tablet) e **640px** (telefone); os layouts usam **768px** para alternar a navegação.

## Como testar manualmente

1. `npm run dev` dentro de `src/frontend/petlife-web`.
2. Abrir o DevTools do navegador (F12) → modo dispositivo (Ctrl/Cmd+Shift+M).
3. Testar nos presets: iPhone SE (375px), iPhone 12 (390px), iPad (768px/820px) e desktop (≥1280px).

## Estado por página

| Página / Layout | Antes | Depois |
|---|---|---|
| Landing (`HomePage`) | Sem media queries: grids de 3–4 colunas fixas, nav horizontal, título 52px, hero com texto sobreposto à imagem | Grids colapsam para 2/1 colunas, nav âncora recolhida, hero empilha o texto abaixo da imagem no telefone |
| Sidebar do tutor (`Sidebar`) | Fixa em 250px, `100vh`, sem menu mobile — inutilizável no celular | Vira drawer deslizante com topbar + botão de menu e overlay abaixo de 768px |
| Sidebar do vet (`VetSidebar`) | Mesmo problema da sidebar do tutor | Mesmo tratamento de drawer mobile |
| `TutorLayout` / `VetLayout` | `display:flex` travava a sidebar ao lado do conteúdo | Empilha em coluna no mobile; libera a altura travada em `100vh` |
| Login / Cadastro (`AuthPages`) | OK — já esconde o painel de marca em ≤860px | Mantido |
| `RegisterRole`, `Notifications`, páginas de `tutor/`, `vet/` e `prontuario/` | Já tinham media queries (640/900/1024px) | Mantidas; revalidadas pelos testes |

## Alterações aplicadas

### Sidebars (tutor e vet)
- `Sidebar.tsx` / `VetSidebar.tsx`: estado `isOpen`, topbar mobile com logo e botão de menu (hambúrguer), overlay clicável e botão de fechar. O menu fecha sozinho ao trocar de rota.
- `Sidebar.module.css` / `VetSidebar.module.css`: elementos mobile ficam `display:none` no desktop; abaixo de 768px a sidebar vira um drawer fixo que desliza (`translateX`).
- `TutorLayout.module.css`: no mobile o layout passa a empilhar em coluna e o conteúdo rola normalmente.

### Landing page
- `HomePage.module.css`: media queries em 900px e 640px para os grids de funcionalidades/depoimentos, seções do veterinário e CTA, cabeçalho e hero.

## Validação

- `npm run build` (inclui `tsc -b`): **OK**.
- Testes unitários (`vitest run`): **280/280** ao reexecutar. Observação: uma primeira execução acusou timeouts de `waitFor` em algumas páginas (ex.: `ConsultasPage`) por lentidão do ambiente, não por regressão — a reexecução passou 100%.

## Pendências sugeridas (fora do escopo desta branch)

- Rever o `padding` lateral de 48px em `ProntuarioLayout` para telas muito estreitas.
- Avaliar um menu de navegação âncora para a landing no mobile (hoje os links do topo ficam recolhidos).
- Testes visuais/responsivos automatizados (ex.: Playwright com viewports mobile).
