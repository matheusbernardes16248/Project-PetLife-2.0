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

No projeto de interface do aplicativo, a prioridade foi a velocidade, a facilidade de acesso e a facilidade de uso com uma mão. Todas as telas seguem a mesma identidade visual: cabeçalho com o logo do Pet Life e o sininho de notificações, cartões com cantos arredondados, degradê laranja e rosa no perfil do tutor e degradê verde e azul no perfil do veterinário, e uma barra de abas fixa na parte inferior da tela.

### Diagrama de Fluxo

O diagrama apresenta o fluxo de interação do usuário com o aplicativo: a entrada pelo login ou cadastro e, depois, os caminhos de cada perfil (tutor e veterinário).

![Diagrama de fluxo do aplicativo](img/mobile/00-diagrama-de-fluxo.png)

Figura 01 - Diagrama de fluxo

### Wireframes

Conforme o diagrama de fluxo apresentado no item anterior, as telas do aplicativo são apresentadas em detalhes nos itens a seguir.

#### Fluxo de Entrada

Fluxo que o usuário percorre ao abrir o aplicativo: da tela inicial, toca em "Começar Agora", informa e-mail e senha na tela de login e, ao tocar em "Entrar", é levado à tela inicial do seu perfil.

![Fluxo de entrada no aplicativo](img/mobile/04-fluxo-entrada.jpg)

Figura 02 - Fluxo de entrada

#### Tela Inicial

Tela de boas-vindas do aplicativo. Apresenta os principais recursos do Pet Life (vacinas e medicamentos, histórico clínico e lembretes) e o botão "Começar Agora", que leva à tela de login.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

![Tela inicial](img/mobile/01-tela-inicial.png)

Figura 03 - Tela inicial

#### Tela de Login

Tela em que o usuário já cadastrado informa e-mail e senha para entrar no aplicativo. Ao tocar em "Entrar", o aplicativo identifica se o usuário é tutor ou veterinário e abre a tela inicial correspondente. Quem ainda não tem conta toca em "Não tem conta? Criar agora".

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

![Tela de login](img/mobile/02-login.png)

Figura 04 - Tela de login

#### Tela de Cadastro

Tela em que o usuário cria sua conta. O fluxo completo tem três etapas: o preenchimento dos dados básicos (nome, e-mail e senha), a escolha do perfil ("Sou Tutor" ou "Sou Veterinário") e o complemento do perfil com os dados obrigatórios de acordo com o perfil escolhido.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

![Telas de cadastro](img/mobile/03-cadastro.jpg)

Figura 05 - Telas de cadastro

#### Tela Inicial do Tutor

Tela principal do tutor depois do login. Mostra o "Pet do Dia" com o resumo do pet (próxima vacina e medicamento em andamento), os "Alertas e Lembretes" (doses, reforços de vacina e agendamentos), as "Atualizações do Veterinário" e a lista "Meus Pets", com o botão "Novo" para cadastrar um pet. A barra inferior dá acesso às abas Início, Buscar, Calendário e Perfil.

Requisitos associados: RF-02, RF-04, RF-07 e RF-10.

![Tela inicial do tutor](img/mobile/05-inicio-tutor.png)

Figura 06 - Tela inicial do tutor

#### Tela Inicial do Veterinário

Tela principal do veterinário depois do login. Mostra o total de pacientes sob seus cuidados, os alertas e lembretes, a busca de pacientes e a lista "Meus Pacientes", com espécie, raça, idade, peso e o nome do tutor de cada pet. A barra inferior dá acesso às abas Início, Adicionar e Perfil.

Requisitos associados: RF-02 e RF-09.

![Tela inicial do veterinário](img/mobile/06-inicio-vet.png)

Figura 07 - Tela inicial do veterinário

#### Tela de Cadastro de Pets

Tela em que o tutor cadastra os seus pets. O fluxo começa na tela inicial do tutor, onde ele toca em "Novo" para adicionar um pet e informa foto, nome, espécie, raça, idade, peso e, opcionalmente, o número do microchip. Ao salvar, o tutor é levado ao perfil do pet, onde pode editar ou excluir os dados.

Requisitos associados: RF-02: O sistema deve permitir o gerenciamento completo do cadastro de animais, armazenando informações fixas e variáveis.

![Tela de cadastro de pets](img/mobile/07-cadastro-de-pets.jpg)

Figura 08 - Tela de cadastro de pets

#### Tela de Perfil do Pet

Tela com as informações do pet. Pelo cabeçalho, o tutor edita ou exclui o pet. Os atalhos dão acesso a Vacinas, Remédios, Histórico e Diário, e as abas "Visão Geral", "Saúde" e "Rotina" organizam as informações gerais, os dados de saúde e a rotina do pet. A tela mostra também o veterinário responsável.

Requisitos associados: RF-02: O sistema deve permitir o gerenciamento completo do cadastro de animais, armazenando informações fixas e variáveis.

![Tela de perfil do pet](img/mobile/08-perfil-do-pet.png)

Figura 09 - Tela de perfil do pet

#### Tela de Cadastro de Vacinas

Tela em que o veterinário registra as vacinas do paciente. O fluxo começa na tela inicial do veterinário, onde ele seleciona o paciente. No perfil do paciente, acessa a tela de nova vacina e informa o nome da vacina, a data de aplicação, a próxima dose (opcional) e observações.

Requisitos associados: RF-03: O sistema deve permitir o gerenciamento completo do histórico de vacinação, incluindo registro de doses e upload de comprovantes digitais.

![Tela de cadastro de vacinas](img/mobile/09-cadastro-de-vacinas.jpg)

Figura 10 - Tela de cadastro de vacinas

#### Tela de Cadastro de Medicamentos

Tela em que o veterinário prescreve medicamentos para o paciente. O fluxo começa na tela inicial do veterinário, onde ele seleciona o paciente. No perfil do paciente, acessa a tela de novo medicamento e informa nome, dosagem, frequência, duração, datas de início e de término e se o medicamento é recorrente (por exemplo, vermífugo e antipulgas).

Requisitos associados: RF-04: O sistema deve permitir o gerenciamento completo de tratamentos temporários, crônicos e recorrentes, incluindo a atualização do status de administração.

![Tela de cadastro de medicamentos](img/mobile/10-cadastro-de-medicamentos-vet.jpg)

Figura 11 - Tela de cadastro de medicamentos

#### Tela de Acompanhamento de Posologia

Tela em que o tutor acompanha os medicamentos prescritos pelo veterinário. O fluxo começa na tela inicial do tutor, pelos "Alertas e Lembretes" ou pelo perfil do pet, na opção "Remédios". A tela mostra frequência, duração e período do tratamento e o "Registro de Administração", em que o tutor marca cada dose como administrada.

Requisitos associados: RF-04: O sistema deve permitir o gerenciamento completo de tratamentos temporários, crônicos e recorrentes, incluindo a atualização do status de administração.

![Tela de acompanhamento de posologia](img/mobile/11-acompanhamento-posologia.jpg)

Figura 12 - Tela de acompanhamento de posologia

#### Tela de Histórico Clínico do Tutor

Tela em que o tutor registra e consulta o histórico clínico do pet. O fluxo começa na tela inicial do tutor, onde ele seleciona o pet. No perfil do pet, acessa a opção "Histórico", com as abas "Exames" e "Eventos", e pode adicionar exames com data e resultado.

Requisitos associados: RF-05: O sistema deve permitir o gerenciamento completo de um repositório digital para armazenamento de exames, cirurgias, diagnósticos e documentos médicos.

![Tela de histórico clínico do tutor](img/mobile/12-historico-clinico-tutor.jpg)

Figura 13 - Tela de histórico clínico do tutor

#### Tela de Histórico Clínico do Veterinário

Tela em que o veterinário consulta e registra o histórico clínico do paciente. O fluxo começa na tela inicial do veterinário, onde ele seleciona o paciente. No perfil do paciente, acessa a aba "Histórico", com exames e consultas registrados, e pelo botão "Adicionar" registra um novo exame com tipo, data e observações.

Requisitos associados: RF-05 e RF-06.

![Tela de histórico clínico do veterinário](img/mobile/13-historico-clinico-vet.jpg)

Figura 14 - Tela de histórico clínico do veterinário

#### Tela do Diário do Pet

Tela em que o tutor registra o dia a dia do pet, como alimentação, comportamento e ocorrências que considera importantes. O fluxo começa na tela inicial do tutor, onde ele seleciona o pet. No perfil do pet, acessa a opção "Diário" e, em "Novo Registro", informa a data, as tags, a descrição e, se quiser, uma suspeita ou observação. O veterinário apenas visualiza os registros feitos pelo tutor, no modo somente leitura.

Requisitos associados: RF-08: O sistema deve permitir o gerenciamento completo de um diário para o registro de ocorrências e observações rotineiras do animal.

Visualização do tutor:

![Tela do diário do pet na visão do tutor](img/mobile/16-diario-do-pet-tutor.jpg)

Figura 15 - Tela do diário do pet na visão do tutor

Visualização do veterinário:

![Tela do diário do pet na visão do veterinário](img/mobile/17-diario-do-pet-vet.jpg)

Figura 16 - Tela do diário do pet na visão do veterinário

#### Tela de Perfil do Usuário

Tela com os dados pessoais do usuário logado. O tutor vê suas informações pessoais e o veterinário vê suas informações profissionais (como CRMV e endereço de trabalho). Pelos botões, o usuário edita o perfil, altera a senha ou sai da conta.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

Visualização do tutor:

![Tela de perfil do tutor](img/mobile/14-perfil-tutor.png)

Figura 17 - Tela de perfil do tutor

Visualização do veterinário:

![Tela de perfil do veterinário](img/mobile/15-perfil-vet.png)

Figura 18 - Tela de perfil do veterinário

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

[Explique a abordagem de testes focados na usabilidade móvel. Se houveram testes automatizados de componentes ou testes dinâmicos de renderização física, detalhe localmente.]

## 4.1. Suíte de Testes Mobile

- **Ferramenta de Teste Utilizada**: (Ex: `Jest`, `React Native Testing Library`, `Maestro`, `Appium`).
- **Comando de Execução**: `npm run test` ou correspondente.

### Tabela de Cobertura de Testes Mobile:

| Tela / Módulo Móvel       | Tipo de Teste (Unitário/Instumentado) | Comportamento Validado                             | Status da Suíte |
| :------------------------ | :------------------------------------ | :------------------------------------------------- | :-------------: |
| **Sincronizador Offline** | Unitário                              | Gravação em cache local e leitura com dados mocado |    ✔️ Passou    |
| **Tela de Login**         | Automatizado de Componente            | Renderização de inputs na tela e clique do botão   |    ✔️ Passou    |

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
