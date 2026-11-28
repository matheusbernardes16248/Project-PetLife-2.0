# 📱 Módulo Mobile (Aplicação Móvel)

Aplicativo móvel do PetLife, construído com **React Native + Expo** e rotas via
[Expo Router](https://docs.expo.dev/router/introduction/). As telas foram trazidas
do projeto mobile do eixo 3 e passarão a consumir o backend .NET deste repositório.
A dependência `json-server` (banco fake do eixo 3) foi removida; a camada `lib/`
ainda usa o formato de rotas antigo e será migrada para a API em
[`../backend`](../backend) de forma incremental.

---

## 🧱 Estrutura

- `app/` — telas e rotas (Expo Router). Inclui fluxos de login/registro, onboarding
  (tutor/vet), abas (calendário, notificações, perfil, busca) e áreas de tutor, vet
  e pets compartilhados (histórico clínico, diário, tratamentos, vacinas).
- `components/` — componentes de UI reutilizáveis.
- `contexts/` — contextos React (usuário, notificações).
- `lib/` — clientes de API e utilitários (ex.: `jsonServerBaseUrl.ts`).
- `data/` — dados estáticos de exemplo.
- `hooks/`, `constants/`, `assets/`, `scripts/` — apoio.

## 🛠️ Requisitos

- Node.js (versão compatível com o Expo SDK do `package.json`)
- npm
- Para dispositivo físico: app **Expo Go**, ou um build de desenvolvimento

## 🚀 Como executar

Na pasta deste módulo:

```bash
cd src/mobile
npm install
```

### Variáveis de ambiente

Copie `.env.example` para `.env` e preencha os valores:

```bash
cp .env.example .env
```

Variáveis usadas (todas com prefixo `EXPO_PUBLIC_`):

| Variável | Uso |
|----------|-----|
| `EXPO_PUBLIC_API_URL` | URL base do backend .NET (`PetLife.Api`). **Obrigatória no Expo Go em celular físico** (IP da LAN, não `localhost`) |
| `EXPO_PUBLIC_JSON_SERVER_URL` | URL base da API de desenvolvimento (json-server legado) |

> ⚠️ Variáveis `EXPO_PUBLIC_` são embutidas no bundle e ficam legíveis no pacote do app. Uploads de imagem passam pelo backend.

### Subir o app

```bash
npm run start
```

No terminal do Expo, escolha:

- **a** — emulador Android
- **i** — simulador iOS (macOS)
- **w** — navegador (web)
- ou leia o QR code com o **Expo Go** no celular

Outros scripts (`package.json`):

```bash
npm run android   # build/run nativo Android (requer ambiente configurado)
npm run ios       # build/run nativo iOS (macOS)
npm run web       # Expo na web
npm run lint      # ESLint (Expo)
npm test          # Executa os testes Jest
npm run test:ci   # Executa toda a suíte e gera evidências e cobertura em reports/
```

### Testes mobile e evidências

`npm run test:ci` roda os testes Jest em modo CI, coleta cobertura e gera
`reports/mobile-test-evidence.md` e `reports/jest-results.json`. A pasta `reports/`
também contém a cobertura HTML/LCOV/JSON e é ignorada pelo Git.

Para executar os mesmos testes em container, a partir da raiz do repositório:

```bash
docker compose run --build --rm mobile-tests
```

O relatório continuará disponível localmente em `src/mobile/reports/`. No GitHub,
o workflow de testes mobile anexa os relatórios como artefato à execução do
workflow; baixe `mobile-test-evidence-*` na página da execução.

**Dispositivo físico (celular na mesma rede Wi-Fi):** `localhost` no `.env` aponta
para o próprio celular. Descubra o IPv4 do Mac (`ipconfig getifaddr en0`), suba a
API em `http://0.0.0.0:5210` e no `.env`:

```
EXPO_PUBLIC_API_URL=http://192.168.0.10:5210
EXPO_PUBLIC_JSON_SERVER_URL=http://192.168.0.10:3000
```

Reinicie o Metro depois de alterar o `.env` (`npx expo start -c`). Confirme no Safari
do celular: `http://<IP-do-Mac>:5210/scalar/v1`.

## 📌 Notas de migração (eixo 3 → eixo 4)

- O código foi trazido 1:1 do app Expo original, preservando as telas.
- A dependência `json-server` foi removida do `package.json`. A camada `lib/` ainda
  usa o formato de rotas do servidor antigo; a troca pelo backend .NET (em
  `../backend`) será feita de forma incremental.
- Erros de typecheck herdados do projeto original (pré-existentes, não introduzidos
  na migração): `components/ui/utils.tsx` importa `clsx`/`tailwind-merge` (não listados
  no `package.json` — arquivo utilitário não utilizado) e `HomeHeader` recebe uma prop
  `notificationCount` não declarada. Não afetam a execução; serão tratados na limpeza.

## Prontuário clínico no mobile

- Consultas, vacinas e documentos estão disponíveis no perfil do pet para tutor e veterinário.
- As telas usam a API .NET (`/api/consultas`, `/api/vaccines` e `/api/documents`), que persiste os registros no MongoDB.
- O atalho antigo de histórico clínico foi substituído por Consultas; os dados do prontuário continuam vinculados ao pet.
- O envio de documentos usa `/api/documents/upload` e requer a configuração de upload do backend.

## 🔗 Referências

- [Documentação Expo](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
- Fluxos e wireframes: [`docs/frontend-mobile.md`](../../docs/frontend-mobile.md)
