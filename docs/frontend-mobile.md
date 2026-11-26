# 📱 Etapa 4: Interface Móvel Integrada (Front-end Móvel)

Este documento serve como diretriz mestre de interface e repositório de evidências para a **Etapa 4: Desenvolvimento do Front-end Móvel**. Ele foi estruturado para orientar o desenvolvimento prático do aplicativo móvel híbrido ou nativo e permitir o acompanhamento e a auto-gestão das atividades pelos alunos.

---

## 🎯 Rubricas de Avaliação desta Etapa

Ao final desta Etapa, cada aluno será avaliado individualmente nestas 6 competências (incluindo oportunidades de desenvolvimento e reavaliação):

1. **H21c-ADS-CST - Aplicar corretamente os padrões de codificação para o desenvolvimento da aplicação móbile.**: Gerenciar e documentar serviços de TI, de forma clara e objetiva (Reavaliação teórica e prática a partir do gerenciamento de serviços no frontend móvel em [src/mobile/](src/mobile/)).
2. **H23e-ADS-CST - Implementar o projeto de interface e o fluxo de telas do sistema de uma aplicação móbile.**: Desenvolver uma arquitetura de aplicação distribuída (Integração dinâmica do aplicativo móvel com as APIs do backend distribuído desenvolvidas na Etapa 2, medido no código em [src/mobile/](src/mobile/) e na seção [Conectividade e Integração de Dados Móveis](#3-conectividade-e-integracao-de-dados-moveis)).
3. **H24d-ADS-CST - Elaborar e documentar o projeto de interface e o fluxo de telas do sistema de uma aplicação móbile.**: Gerenciar uma arquitetura de aplicação distribuída, testando, implantando e avaliando a solução (Processo de modelagem de empacotamento, automação teórica de builds nativos e emulação local, medido na seção [Instruções de Implantação e DevOps Móvel](#5-instrucoes-de-implantacao-e-devops-movel)).
4. **H27c-ADS-CST - Desenvolver testes de sistema.**: Gerenciar uma aplicação móvel, testando, implantando e avaliando a solução (Escrita de suítes de testes unitários móveis, testes de interface móvel ou evidências instrumentadas de emulação bem-sucedida, medido na seção [Estratégia e Relatório de Testes Móveis](#4-estrategia-e-relatorio-de-testes-moveis)).

---

## 📅 QUADRO DE CONTRIBUIÇÃO REAL (ETAPA 4)

**Atenção alunos:** Preencham esta tabela para atualizar o andamento das tarefas e quem foi o responsável técnico pela construção do Front-end Móvel. Os nomes, usuários e links de evidências devem corresponder aos entregáveis em [src/mobile/](src/mobile/).

- **Status admitidos**: `⌛ Não Iniciado` | `📝 Em Progresso` | `✔️ Entregue`
- **Autoria Git**: Indica se há commits desse estudante nos arquivos da tarefa.

**Atividades Semanais desta Etapa** (ver [Cronograma do Semestre](contexto.md#-cronograma-do-semestre-semana--periodo)):

- `ATV4.1` — Desenvolvimento de Funcionalidades - Mobile (Semanas 14 a 16)
- `ATV4.2` — Testes - Front-End Mobile (Semana 17)

| Rubrica Curricular | ID Tarefa | Atividade Semanal | Descrição Detalhada da Tarefa                                        | Estudante Responsável | GitHub Username | Status de Entrega | Evidência/Seção Temática                                                | Autoria Git |
| :----------------: | :-------: | :---------------: | :------------------------------------------------------------------- | :-------------------- | :-------------: | :---------------: | :---------------------------------------------------------------------- | :---------: |
|      **H38b**      |  `T4.1`   |     `ATV4.1`      | Configuração Inicial e Estrutura do App (Expo, Flutter CLI, etc.)    | [Nome do Aluno 1]     |   `username1`   | `⌛ Não Iniciado` | [Instalação/README](src/mobile/README.md)                               |     [ ]     |
|      **H38b**      |  `T4.2`   |     `ATV4.1`      | Desenvolvimento da Navegação Nativa (Tabs, Drawer, Stack)            | [Nome do Aluno 2]     |   `username2`   | `⌛ Não Iniciado` | [Seção 2.1](#21-telas-desenvolvidas-e-fluxos-de-gestos)                 |     [ ]     |
|      **H38b**      |  `T4.3`   |     `ATV4.1`      | Implementação das Interfaces de Usuário Principais do App            | [Nome do Aluno 3]     |   `username3`   | `⌛ Não Iniciado` | [Seção 2.1](#21-telas-desenvolvidas-e-fluxos-de-gestos)                 |     [ ]     |
|      **H38b**      |  `T4.4`   |     `ATV4.1`      | Integração com Recursos Físicos (GPS, Câmera, Local Storage)         | [Nome do Aluno 4]     |   `username4`   | `⌛ Não Iniciado` | [Seção 2.2](#22-integracao-de-hardware-e-recursos-nativos)              |     [ ]     |
|      **H35b**      |  `T4.5`   |     `ATV4.1`      | Sincronismo Remoto das Rota de APIs no Mobile (Axios, Offline-First) | [Nome do Aluno 5]     |   `username5`   | `⌛ Não Iniciado` | [Seção 3.2](#32-servico-de-integracao-de-rede)                          |     [ ]     |
|      **H38c**      |  `T4.6`   |     `ATV4.2`      | Desenvolvimento de Testes Móveis de Componentes ou Usabilidade       | [Nome do Aluno 6]     |   `username6`   | `⌛ Não Iniciado` | [Seção 4.1](#41-suite-de-testes-mobile)                                 |     [ ]     |
|      **H35c**      |  `T4.7`   |     `ATV4.1`      | Proposta de Pipeline de Build Móvel e Provisionamento                | [Nome do Aluno 1]     |   `username1`   | `⌛ Não Iniciado` | [Seção 5.1](#51-proposta-de-pipeline-de-build-e-empacotamento-nativo)   |     [ ]     |
|      **H38c**      |  `T4.8`   |     `ATV4.2`      | Roteiro de Emulação e Instruções de Execução Local do App            | [Nome do Aluno 5]     |   `username5`   | `⌛ Não Iniciado` | [Seção 5.2](#52-disponibilizacao-de-ambiente-de-teste-e-emulacao-local) |     [ ]     |

---

# 1. Escopo e Diretrizes da Interface Móvel

[Insira aqui uma breve descrição do escopo técnico do produto móvel que foi entregue. Qual tecnologia de desenvolvimento híbrido ou nativo foi adotada (ex: React Native com Expo, Flutter), como o aplicativo móvel interage com o ecossistema distribuído de APIs e quais foram os pilares de usabilidade focados no contexto touch (gestos, acessibilidade, facilidade de uso com uma mão).]

---

# 2. Desenvolvimento de Telas e Sensores Móveis

_(Esta seção atende diretamente à rubrica **H38b**)_

Abaixo detalhe como as interfaces visuais e os comportamentos nativos físicos foram implementados nos diretórios de código em [src/mobile/](src/mobile/).

## 2.1. Telas Desenvolvidas e Fluxos de Gestos

Descreva as telas desenvolvidas e como o encadeamento de fluxo de gestos foi construído na prática.

- **Página 1: Login / Autenticação Móvel**: [Explique o funcionamento da tela, indicando os campos de controle e o que ocorre quando há a submissão de dados.]
- **Página 2: Visualizador Operacional com Mapa / GPS**: ...

_Insira ou anexe Screenshots funcionais do aplicativo rodando em um emulador ou aparelho real:_

```
[Insira aqui fotos/capturas do app móvel para evidência física de telas e transições]
```

## 2.2. Integração de Hardware e Recursos Nativos

O aplicativo PetLife integra recursos nativos e componentes de hardware do smartphone para enriquecer a experiência do usuário e fornecer respostas sensoriais e operacionais instantâneas:

### 1. Atuador de Vibração e Feedback Háptico (Vibration / Haptic Engine)

- **Objetivo e Comportamento**: Ao receber uma nova notificação (seja gerada por ações na aplicação como compartilhamentos, lembretes de vacinas ou detectada via sincronização periódica de segundo plano), o aplicativo aciona fisicamente o motor de vibração do smartphone para alertar o usuário.
- **Componentes e Módulos Nativos**:
  - `react-native.Vibration`: Aciona a API nativa do sistema operacional (`android.os.Vibrator` no Android). No Android, é emitido um padrão de vibração em duplo pulso (`[0, 350, 150, 350]` ms), padrão reconhecido para notificações móveis.
  - `expo-haptics`: No iOS, complementa o acionamento do _Taptic Engine_ por meio de `Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)`.
  - Módulo centralizado em [`src/mobile/lib/vibration.ts`](../src/mobile/lib/vibration.ts) com mecanismo de _debounce_ para evitar pulsos duplicados em rajadas de notificações.
- **Detecção e Ciclo de Vida**:
  - [`src/mobile/contexts/notificationsContext.tsx`](../src/mobile/contexts/notificationsContext.tsx): Monitora o volume de notificações não lidas e executa polling periódico (a cada 10s) e revalidação ao retornar para o primeiro plano (`AppState.addEventListener('change')`). Ao detectar acréscimo de notificações não lidas, a vibração física é disparada.
  - [`src/mobile/lib/createNotificationApi.ts`](../src/mobile/lib/createNotificationApi.ts): Ao persistir notificações diretamente direcionadas ao usuário logado, aciona a vibração imediata.
- **Permissões Nativas**:
  - Declarado explicitamente em [`src/mobile/app.json`](../src/mobile/app.json) sob `"android.permissions"` com `android.permission.VIBRATE`.

### 2. Câmera e Leitor de QR Code

- **Objetivo e Comportamento**: Permite a leitura ótica de códigos QR gerados para compartilhamento de prontuários entre tutores e médicos veterinários.
- **Módulo Nativo**: `expo-camera` configurado com permissão de uso de câmera e leitor de código de barras (`barcodeScannerEnabled: true`).

### 3. Armazenamento Local Seguro (AsyncStorage)

- **Objetivo e Comportamento**: Armazenamento leve em memória não volátil no dispositivo para manter persistência de sessão e tokens de acesso (`petlife_token` e `petlife_user`).
- **Módulo Nativo**: `@react-native-async-storage/async-storage` integrado via [`src/mobile/lib/authStorage.ts`](../src/mobile/lib/authStorage.ts).

---

# 3. Conectividade e Integração de Dados Móveis

_(Esta seção atende diretamente à rubrica **H35b**)_

## 3.1. Arquitetura de Comunicação Síncrona / Assíncrona

```mermaid
sequenceDiagram
    participant Mobile as App Mobile (Celular)
    participant localDB as SQLite / AsyncStorage
    participant Backend as API Gateway (Backend)

    Mobile->>localDB: Consulta dados salvos offline
    Mobile->>Backend: Envia requisição com dados locais (POST /api/v1/sync)
    alt Sem Conexão de Rede
        Backend--xMobile: Falha de Rede (Timeout)
        Mobile->>localDB: Armazena requisição na fila offline
    else Conexão Ativa
        Backend-->>Mobile: Retorna Sucesso (201 Sincronizado)
        Mobile->>localDB: Limpa fila local de sincronismo
    end
```

## 3.2. Serviço de Integração de Rede

[Descreva como o serviço de chamada à API web trata as oscilações de conectividade de rede características dos dispositivos celulares (re-tentativas automáticas, timeout, ou interceptador de requisições de JWT).]

---

# 4. Estratégia e Relatório de Testes Móveis

_(Esta seção atende diretamente à rubrica **H38c**)_

A suíte automatizada usa Jest com `jest-expo` e React Native Testing Library (RNTL) para validar renderização, ações e regras de negócio das telas clínicas. As APIs, o seletor de arquivos e a navegação são simulados para tornar os casos determinísticos e independentes de backend.

Os testes automatizados não substituem a avaliação manual de usabilidade em aparelho/emulador. Registre separadamente nessa etapa eventuais evidências de execução física e observações táteis.

## 4.1. Suíte de Testes Mobile

- **Ferramentas**: Jest, `jest-expo` e React Native Testing Library (RNTL).
- **Execução local com relatório e cobertura**: na pasta `src/mobile/`, execute `npm ci` e `npm run test:ci`.
- **Docker Compose**: na raiz do repositório, execute `docker compose run --build --rm mobile-tests`.
- **Pipeline**: [GitHub Actions](../.github/workflows/mobile-tests.yml) executa somente a suíte do projeto mobile em push e pull request que alterem `src/mobile/`. O artefato `mobile-test-evidence-*` contém o relatório, JSON do Jest e arquivos de cobertura; fica disponível na execução por 30 dias.
- **Evidências locais**: os arquivos são gerados em `src/mobile/reports/`, incluindo `mobile-test-evidence.md`, `jest-results.json` e `coverage/`.
- **Rastreabilidade por funcionalidade**: os testes de interface estão separados em `src/mobile/__tests__/consultas.test.tsx`, `documentos.test.tsx`, `vacinas.test.tsx` e `pets.test.tsx`; os mocks comuns ficam em `src/mobile/test-utils/clinicalTestSetup.ts` e `src/mobile/test-utils/petTestSetup.ts`.

### Tabela de Cobertura de Testes Mobile:

| Tela / Módulo Móvel | Tipo de Teste (Unitário/Instrumentado) | Comportamento Validado | Status da Suíte |
| :--- | :--- | :--- | :---: |
| **Consultas clínicas** | Componente (RNTL) | Exibição por perfil, aceite pelo veterinário, criação e validação de campos obrigatórios | ✔️ 4 casos |
| **Documentos clínicos** | Componente (RNTL) | Abertura de arquivo, permissão de exclusão, upload e salvamento por URL vinculado à consulta | ✔️ 3 casos |
| **Vacinas** | Componente (RNTL) | Confirmação pelo veterinário, registro histórico pelo tutor e validação de datas | ✔️ 4 casos |
| **Pet API** | Unitário | CRUD HTTP (`list/get/create/update/delete/upload`), encoding do id, falhas de rede e tradução de erros | ✔️ `lib/petApi.test.ts` |
| **Listagem de pets** | Unitário | Mapeamento de `PetDto` para a lista do tutor, campos opcionais, ordenação e lista vazia | ✔️ `lib/tutorHomeData.pets.test.ts` |
| **Formulário de pet** | Unitário | Parse de peso/data, campos do formulário e ações (cancelar, enviar, desabilitado, busy/upload) | ✔️ `petFormParse`, `pet-form-fields`, `pet-form-actions` |
| **CRUD tutor (pets)** | Componente (RNTL) | Listar, criar, editar, ler perfil e excluir com confirmação | ✔️ `__tests__/pets.test.tsx` |

O comando `npm run test:ci` produz o relatório Markdown com o resultado real de cada caso, metadados de execução e cobertura. Em CI, o mesmo conteúdo é anexado à execução como artefato para download. O relatório deve ser guardado junto à entrega da etapa quando for necessário preservar evidências além do prazo de retenção do GitHub Actions.

## 4.2. Roteiro de validação manual de usabilidade

Os testes RNTL exercitam as telas com mocks; não comprovam interação tátil nem execução em dispositivo. Execute o roteiro em aparelho ou emulador e preencha os resultados antes de entregar a etapa.

| Cenário | Passos | Resultado esperado | Registro da execução |
| :--- | :--- | :--- | :--- |
| Consultas | Abrir um pet, entrar em Consultas e verificar a tela com perfil tutor e veterinário; como veterinário, aceitar uma solicitação. | A lista carrega e as ações disponíveis correspondem ao perfil; o status é atualizado após aceitar. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Documentos | Abrir Documentos, enviar um PDF/imagem, vinculá-lo a uma consulta e abrir o arquivo salvo. | Upload e vínculo aparecem corretamente; o arquivo abre e as opções respeitam a autoria. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Vacinas | Abrir Vacinas; como tutor, registrar vacina aplicada anteriormente; como veterinário, confirmar uma vacina agendada. | O registro histórico é salvo; a confirmação atualiza o status e as ações disponíveis. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |

Para cada execução, registre também versão/commit do app e descreva qualquer falha observada. Não inclua dados pessoais nas capturas.

### Referências da implementação

- [Jest CLI: opções `--json`, `--outputFile` e cobertura](https://jestjs.io/docs/cli)
- [Jest: relatórios de cobertura](https://jestjs.io/docs/configuration#coveragereporters-arraystring)
- [GitHub Actions: upload-artifact](https://github.com/actions/upload-artifact)
- [Docker Compose: perfis para serviços opcionais](https://docs.docker.com/compose/how-tos/profiles/)

---

# 5. Instruções de Implantação e DevOps Móvel

_(Esta seção atende diretamente à rubrica **H35c**)_

Abaixo detalhe conceitualmente como o aplicativo móvel é empacotado e disponibilizado para testes locais. **Nota:** Não há cobrança de envio do aplicativo móvel para lojas reais (App Store / Google Play); a avaliação baseia-se na proposta teórica de automação de builds e nas instruções de execução local/emulação.

## 5.1. Proposta de Pipeline de Build e Empacotamento Nativo

[Instruções teóricas de como configurar o empacotamento automatizado do app. Explique como seria planejado o pipeline de automação para gerar artefatos de teste (.apk, .ipa) ou usar canais modernos de nuvem para compilação.]

- **Modelo de Pipeline de Build Móvel**: (Ex: Configuração de build utilizando `Expo Application Services (EAS Build)`, `Fastlane` ou workflows do `GitHub Actions` compilando com Gradle locais/nuvem).

---

## 5.2. Disponibilização de Ambiente de Teste e Emulação Local

- **Canal de Execução de Teste**: (Ex: Como rodar localmente com `Expo Go QR Code` ou gerando builds de desenvolvimento locais).
- **Instruções de Emulação**: Descreva o passo a passo necessário para que um desenvolvedor consiga clonar o projeto a partir de `[src/mobile/](src/mobile/)`, configurar as variáveis de backend no emulador local e testar o app em dispositivos ou emuladores locais (Android Studio / iOS Simulator).

---

# 6. Referências Acadêmicas e de Engenharia

[Registre os livros, manuais ou diretrizes de design móvel utilizados (ex: Material Design da Google ou Human Interface Guidelines da Apple).]

1. **GOOGLE**. _Material Design Guidelines_. Disponível em: <https://m3.material.io/>.
2. **APPLE**. _Human Interface Guidelines_. Disponível em: <https://developer.apple.com/design/human-interface-guidelines/>.
3. [Adicione referências de manuais e documentações oficiais das tecnologias híbridas ou nativas aplicadas].
