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

O produto móvel entregue pelo PetLife é uma aplicação híbrida construída com **React Native 0.88**, **Expo SDK 58** e **Expo Router**. A interface é executada em Android, iOS e navegador web a partir do mesmo código-fonte em [`src/mobile/`](../src/mobile/), com navegação baseada em rotas por arquivo, abas, stacks e rotas compartilhadas. A aplicação corresponde à camada de apresentação distribuída do projeto e se integra à API central do backend por meio de clientes HTTP Axios, autenticação com JWT armazenada localmente e persistência de dados no banco MongoDB pela API.

O escopo funcional cobre login e cadastro, seleção de perfil tutor/veterinário, home por perfil, busca e compartilhamento de veterinários, gestão de pets, prontuário clínico, consultas, vacinas, documentos, medicamentos, diário do pet, agenda e notificações. O app foi projetado para manter a navegação coerente com o perfil autenticado: o tutor gerencia seus pets e registros, enquanto o veterinário consulta prontuários compartilhados e executa ações clínicas permitidas pelo backend.

- **Arquitetura de integração**: as telas consumem serviços em [`src/mobile/lib/`](../src/mobile/lib/) e contextos em [`src/mobile/contexts/`](../src/mobile/contexts/). As chamadas usam `EXPO_PUBLIC_API_URL`; em ambiente local, o endereço padrão considera Android Emulator (`10.0.2.2`), iOS/web (`localhost`) ou o IP da rede para aparelho físico.
- **Usabilidade touch**: a navegação privilegia grandes áreas de toque, cards acionáveis, pull-to-refresh, feedback visual de carregamento e confirmação em ações destrutivas. Controles usam `Pressable`, estados vazios orientam o próximo passo e os formulários exibem validações próximas aos campos.
- **Acessibilidade**: elementos acionáveis usam `accessibilityRole="button"` e `accessibilityLabel` descritivos, mantendo os principais fluxos compreensíveis por tecnologias assistivas.
- **Uso com uma mão**: ações frequentes ficam visíveis em barras inferiores ou em cabeçalhos e cards próximos à área de interação, com hierarquia visual clara para títulos, estados e ações secundárias.
- **Estado e segurança**: o AsyncStorage guarda a sessão; o interceptor Axios inclui o JWT nas requências autorizadas e remove a sessão em respostas não autorizadas aplicáveis. Permissões sensíveis são solicitadas somente no uso dos recursos de câmera, fotos, vibração e notificações.

Além da interface responsiva para celulares, o projeto oferece suporte à execução no Expo Go, emuladores Android/iOS e builds de desenvolvimento nativos. A estratégia atual diferencia validação automatizada, emulação local e empacotamento para distribuir a aplicação em ambientes de teste.

---

# 2. Desenvolvimento de Telas e Sensores Móveis

_(Esta seção atende diretamente à rubrica **H38b**)_

Abaixo detalhe como as interfaces visuais e os comportamentos nativos físicos foram implementados nos diretórios de código em [src/mobile/](src/mobile/).

## 2.1. Telas Desenvolvidas e Fluxos de Gestos

As telas desta seção cobrem autenticação, busca e compartilhamento de veterinários, home do tutor, home do veterinário, gestão de pets e diário. A navegação usa **Expo Router** (rotas por arquivo): abas em [`src/mobile/app/(tabs)/_layout.tsx`](../src/mobile/app/(tabs)/_layout.tsx) (Início, Buscar, Agenda e Perfil para o tutor; Início, Adicionar, Agenda e Perfil para o veterinário, conforme o papel em `user.role`), stacks em [`src/mobile/app/(tabs)/tutor/_layout.tsx`](../src/mobile/app/(tabs)/tutor/_layout.tsx) e [`src/mobile/app/(tabs)/vet/patients/[petId]/_layout.tsx`](../src/mobile/app/(tabs)/vet/patients/[petId]/_layout.tsx), e rotas compartilhadas em [`src/mobile/app/shared/pets/[petId]/`](../src/mobile/app/shared/pets/[petId]/). Sem sessão, o layout das abas redireciona para `/`.

Os alvos de toque usam `Pressable` com `accessibilityRole="button"` e `accessibilityLabel` (ex.: "Abrir paciente Luna", "Editar registro", "Excluir pet"). As homes recarregam ao ganhar foco (`useFocusedReload`) e aceitam pull-to-refresh. Telas de lista e perfil ficam dentro de `SafeAreaView`.

- **Tela 1: Home do Tutor (`TutorHomeScreen` — `/tutor`)**:
  - **Arquivo**: [`src/mobile/app/(tabs)/tutor/index.tsx`](../src/mobile/app/(tabs)/tutor/index.tsx). Dados em [`src/mobile/lib/tutorHomeData.ts`](../src/mobile/lib/tutorHomeData.ts) (`fetchTutorHomeData`).
  - **Objetivo**: Centralizar, no primeiro toque após o login, o resumo de saúde dos pets do tutor autenticado.
  - **Controles e Recursos**:
    - Cabeçalho (`HomeHeader`) com identidade do usuário logado.
    - Card **Pet do Dia**: foto, nome, raça/idade, peso, próxima vacina e medicamento em andamento. O toque abre `/tutor/pets/{id}`.
    - Estado vazio: card **Adicionar primeiro pet**, que abre `/tutor/pets/add-pet`.
    - **Alertas e Lembretes**: reforço de vacina na semana corrente, tratamento ativo e evento de rotina da semana (até 12 itens).
    - **Atualizações do Veterinário**: vacinas aplicadas, documentos e consultas com veterinário nos últimos 3 meses (até 8 itens).
    - Seção **Meus Pets** (`MyPetsSection`): cards horizontais e atalho para cadastrar um novo pet.
    - Pull-to-refresh, spinner de carga, `ErrorRetry` com "Tentar novamente" e recarga ao voltar para a aba.
    <img src="./img/home-page-mobile.png" alt="Home do tutor" width="300"><br>Figura 01 - Home do tutor

- **Tela 2: Home do Veterinário (`VetHomeScreen` — `/vet`)**:
  - **Arquivo**: [`src/mobile/app/(tabs)/vet/index.tsx`](../src/mobile/app/(tabs)/vet/index.tsx). Dados em [`src/mobile/lib/vetHomeData.ts`](../src/mobile/lib/vetHomeData.ts) (`fetchVetHomeData` → `GET /api/pets/shared`).
  - **Objetivo**: Mostrar o panorama operacional dos pacientes com prontuário compartilhado com o veterinário.
  - **Controles e Recursos**:
    - Card métrico com o total de pacientes sob cuidado.
    - Campo **Buscar pacientes...** filtrando localmente por nome, espécie, raça ou tutor.
    - Lista **Meus Pacientes** em `PatientCard` (foto, espécie, raça, idade, peso e tutor). O toque abre `/vet/patients/{id}`.
    - Estado vazio ("Nenhum prontuário compartilhado"), busca sem resultado, tela cheia de erro com retry, pull-to-refresh e recarga ao focar.

    <img src="./img/telas-mobile/vet-home-page.png" alt="Home do veterinário" width="300"><br>Figura 02 - Home do Veterinário

- **Tela 3: Gestão de Pets do Tutor (lista, cadastro, edição e perfil)**:
  - **Arquivos**: [`tutor-pets.tsx`](../src/mobile/app/(tabs)/tutor/tutor-pets.tsx), [`add-pet.tsx`](../src/mobile/app/(tabs)/tutor/pets/add-pet.tsx), [`edit.tsx`](../src/mobile/app/(tabs)/tutor/pets/[petId]/edit.tsx), [`index.tsx`](../src/mobile/app/(tabs)/tutor/pets/[petId]/index.tsx). Formulário em [`src/mobile/components/pet-form/`](../src/mobile/components/pet-form/). Cliente HTTP em [`src/mobile/lib/petApi.ts`](../src/mobile/lib/petApi.ts).
  - **Objetivo**: Permitir ao tutor cadastrar, consultar, editar e excluir os próprios pets, e abrir o prontuário a partir do perfil.
  - **Controles e Recursos**:
    - Lista **Meus Pets** (`GET /api/pets`): cards com foto, espécie, raça, idade e peso; botão **Novo**; estado vazio com **Adicionar Pet**; erro com retry.
    - Cadastro e edição: nome e espécie obrigatórios; raça, data de nascimento (seletor nativo ou `yyyy-mm-dd` na web), peso (parse com vírgula e sufixo `kg`) e microchip opcionais. Foto via `PetPhotoPicker` (`expo-image-picker`, galeria, recorte 1:1). Após `POST /api/pets`, a foto vai em `POST /api/pets/{id}/photo`. Se o upload falhar, o pet permanece cadastrado e o tutor é avisado.
    - Perfil do tutor: herói com foto e ações **Editar** e **Excluir** (alerta de confirmação; 404 vira "Pet não encontrado"; 403 vira mensagem de permissão). Atalhos (`PetProfileQuickActions`, variante `tutor`): Vacinas, Consultas, Documentos, Remédios e Diário. Abas **Visão Geral** (dados + **Compartilhar Perfil**), **Saúde** e **Rotina**.
    - Perfil do veterinário ([`index.tsx` do paciente](../src/mobile/app/(tabs)/vet/patients/[petId]/index.tsx)): leitura via `GET /api/pets/{id}` (backend exige compartilhamento), atalhos na variante `vet` (diário em `/vet/patients/{id}/diary/patient-diary`) e abas **Visão Geral** / **Histórico**.

    <img src="./img/perfil-pet.png" alt="Perfil do pet" width="300"><br>Figura 03 - Perfil do pet

    <img src="./img/edit-pet.png" alt="Edição de pet" width="300"><br>Figura 04 - Edição de pet

    <img src="./img/add-pet.png" alt="Cadastro de pet" width="300"><br>Figura 05 - Cadastro de pet

- **Tela 4: Diário do Pet (tutor e veterinário)**:
  - **Arquivos**: [`pet-diary.tsx`](../src/mobile/app/shared/pets/[petId]/pet-diary/pet-diary.tsx) e [`add-diary.tsx`](../src/mobile/app/shared/pets/[petId]/pet-diary/add-diary.tsx) (tutor); [`patient-diary.tsx`](../src/mobile/app/(tabs)/vet/patients/[petId]/diary/patient-diary.tsx) (veterinário, somente leitura). Cliente HTTP em [`src/mobile/lib/petDiaryApi.ts`](../src/mobile/lib/petDiaryApi.ts).
  - **Objetivo**: Registrar o cotidiano do pet (tutor) e permitir que o veterinário consulte os mesmos registros sem alterá-los.
  - **Controles e Recursos**:
    - Lista ordenada por data decrescente (`GET /api/pet-diary?pet_id=`), com tags, descrição, suspeita/observação e selo de autor (Tutor / Veterinário).
    - Tutor: botão **Adicionar**; **Ver detalhes** (modal); **Editar** e **Excluir** só em registros cujo `perfil_autor` não é `veterinario`. A exclusão pede confirmação (`DELETE /api/pet-diary/{id}`).
    - Formulário de novo/editar: data (máscara `DD/MM/AAAA` e `DateTimePicker` nativo), tags obrigatórias, descrição obrigatória e suspeita opcional. O payload de `POST`/`PUT /api/pet-diary` envia `pet_id`, `data_registro`, `tags`, `Registro` e `suspeita`; `usuario_id` e `perfil_autor` ficam a cargo do backend.
    - Veterinário: mesma lista, sem **Adicionar**, **Editar** ou **Excluir**; o modal de detalhes permanece disponível.
    - Estados vazio ("Nenhum registro no diário ainda.") e alerta quando a API falha ao carregar, salvar ou excluir.

    <img src="./img/diario-pet-mobile.png" alt="Diário do pet" width="300"><br>Figura 06 - Diário do pet

- **Tela 5: Autenticação (login, cadastro e seleção de perfil)**:
  - **Arquivos**: [`login.tsx`](../src/mobile/app/login.tsx), [`register.tsx`](../src/mobile/app/register.tsx), [`forgot-password.tsx`](../src/mobile/app/forgot-password.tsx), [`choose-profile.tsx`](../src/mobile/app/choose-profile.tsx) e [`authContext.tsx`](../src/mobile/contexts/authContext.tsx).
  - **Objetivo**: Autenticar usuários e direcioná-los às áreas e fluxos correspondentes ao perfil.
  - **Controles e Recursos**:
    - Login valida e-mail e tamanho mínimo da senha, chama `POST /api/users/login`, persiste o token pelo `AuthProvider` e encaminha tutores para `/tutor` e veterinários para `/vet`.
    - Cadastro valida nome, e-mail e senha, chama `POST /api/users/register`, inicia uma sessão como tutor e segue para `/choose-profile`.
    - Erros de credenciais, validação e conexão são exibidos na tela; a rota de recuperação permite solicitar redefinição de senha.
    - `AuthProvider` centraliza usuário e sessão: `signIn` salva o token, `updateUser` atualiza o perfil e `signOut` limpa a sessão. O interceptor de API trata respostas não autorizadas.

- **Tela 6: Busca de Veterinários (`/search`)**:
  - **Arquivo**: [`search.tsx`](../src/mobile/app/(tabs)/search.tsx). Cartões em [`VetCard.tsx`](../src/mobile/components/cards/VetCard.tsx).
  - **Objetivo**: Permitir ao tutor encontrar veterinários e iniciar ou gerenciar o compartilhamento dos pets.
  - **Controles e Recursos**:
    - Busca por nome, CRMV ou endereço, com atraso curto para evitar requisições a cada tecla (`GET /api/users/vets?search=`).
    - Tocar na identificação do veterinário abre um cartão de detalhes com CRMV, e-mail e telefone; o botão de comprovante CRMV aparece somente quando há documento cadastrado.
    - **Gerenciar pets** abre a seleção de pets do tutor, indicando os compartilhamentos existentes e permitindo compartilhar ou revogar o acesso.
    - Estados de carregamento, lista vazia e erro de conexão.

- **Tela 7: Compartilhamento de Perfil do Pet (`/tutor/pets/[petId]/share-profile`)**:
  - **Arquivo**: [`share-profile.tsx`](../src/mobile/app/(tabs)/tutor/pets/[petId]/share-profile.tsx). Cartões em [`VetCard.tsx`](../src/mobile/components/cards/VetCard.tsx) e código de compartilhamento em [`ShareCard.tsx`](../src/mobile/components/cards/ShareCard.tsx).
  - **Objetivo**: Compartilhar o perfil de um pet específico com veterinários recomendados e controlar os acessos concedidos.
  - **Controles e Recursos**:
    - Lista veterinários com foto, clínica/CRMV e estado do acesso. Tocar no cartão abre detalhes com status, contatos e comprovante CRMV quando disponível.
    - A ação **Compartilhar** concede acesso ao veterinário; **Revogar acesso** remove um compartilhamento existente. O estado é atualizado e a tela confirma o resultado.
    - O card de código permite gerar um código para o veterinário acessar o perfil do pet.

- **Tela 8: Medicamentos e Tratamentos do Pet (`/shared/pets/[petId]/treatments/treatments`)**:
  
   <img width="300" height="800" alt="WhatsApp Image 2026-11-28 at 18 29 41" src="https://github.com/user-attachments/assets/23414efd-cd92-4bc2-b027-45c42c0e3704" /> 
   <img width="300" height="800" alt="WhatsApp Image 2026-11-28 at 18 29 41 (1)" src="https://github.com/user-attachments/assets/fae285a7-c9a0-4ee8-97c3-82cf09091c78" />


  - **Arquivo**: [`treatments.tsx`](../src/mobile/app/shared/pets/[petId]/treatments/treatments.tsx). Formulário de cadastro e edição em [`add-treatment.tsx`](../src/mobile/app/shared/pets/[petId]/treatments/add-treatment.tsx) e cabeçalho dinâmico em [`pet-health-screen-header.tsx`](../src/mobile/components/pet-health-screen-header.tsx).
  - **Objetivo**: Gerenciar os medicamentos e tratamentos prescritos para um animal de estimação específico, permitindo o acompanhamento de doses, ciclos e histórico tanto por tutores quanto por veterinários.
  - **Controles e Recursos**:
    - Cabeçalho dinâmico que adapta a identidade visual conforme o perfil autenticado (**Tutor** ou **Veterinário**) e exibe o botão **+ Adicionar** para cadastrar novos medicamentos.
    - Listagem de cartões de medicamentos com nome, dosagem, frequência em horas, período (**Uso Contínuo** ou data de início/término), status (**A iniciar**, **Em andamento** ou **Encerrado**) e selo indicando o prescritor (**Tutor** ou **Veterinário**), gerando cartões individuais para cada ciclo em tratamentos recorrentes.
    - Modal interativo de acompanhamento de doses ao tocar no cartão, permitindo definir o horário da primeira dose (com cálculo automático das doses seguintes e opção de adiantar tratamentos futuros) e marcar ou desmarcar doses administradas com persistência na API.
    - Ações de **Editar** e **Excluir** restritas ao perfil que registrou o medicamento, garantindo que tutores e veterinários gerenciem apenas seus próprios registros.
    - Formulário de cadastro e edição (**Novo Medicamento** / **Editar Medicamento**) com seletores de unidade e período, alternância entre uso contínuo, duração fixa e repetição por ciclos, cálculo automático da data de término, validação de datas e seletor de calendário adaptado para Android e iOS.

- **Tela 9: Agenda do Tutor e do Veterinário (`/calendar` e `/vet/agenda`)**:
  - **Arquivos**: [`calendar.tsx`](../src/mobile/app/(tabs)/calendar.tsx) (lista do tutor), [`monthly-calendar.tsx`](../src/mobile/app/(tabs)/monthly-calendar.tsx) (visão do mês), [`add-evento.tsx`](../src/mobile/app/(tabs)/add-evento.tsx) (novo e editar agendamento) e [`vet/agenda.tsx`](../src/mobile/app/(tabs)/vet/agenda.tsx) (agenda do veterinário). Componentes em [`AgendaTopo.tsx`](../src/mobile/components/AgendaTopo.tsx), [`GradeDoMes.tsx`](../src/mobile/components/GradeDoMes.tsx), [`CalendarioCard.tsx`](../src/mobile/components/CalendarioCard.tsx) e [`SeletorDataHora.tsx`](../src/mobile/components/SeletorDataHora.tsx). Clientes HTTP em [`agendaApi.ts`](../src/mobile/lib/agendaApi.ts), [`agendaSaudeApi.ts`](../src/mobile/lib/agendaSaudeApi.ts) e [`agendaVetApi.ts`](../src/mobile/lib/agendaVetApi.ts).
  - **Objetivo**: Reunir em um só lugar os compromissos dos pets (rotina, consultas e vacinas), com as mesmas regras da agenda da web, e permitir que o veterinário responda aos pedidos dos tutores.
  - **Controles e Recursos**:
    - Tutor, visão **Lista**: próximos agendamentos de hoje em diante, juntando a rotina (`/api/EventosRotina`), as consultas (`/api/consultas`) e as vacinas (`/api/vaccines`) dos pets. Cada card mostra tipo, pet, data, hora e selo de situação (Agendado, Solicitada, Confirmada…), com **Editar** e **Excluir** (este último só no que o tutor pode apagar e com confirmação).
    - Tutor, visão **Mês**: calendário com pontos coloridos por tipo de compromisso, legenda, botão **Hoje** e lista do dia escolhido.
    - **Novo agendamento**: pet, tipo (Vacina, Vermífugo, Antipulgas, Consulta ou Tosa), data, hora e recorrência (diária, semanal, quinzenal ou mensal). Consulta com veterinário do PetLife fica **Solicitada** até ele confirmar; vacina só pode ser agendada a partir de amanhã. Datas passadas são recusadas com mensagem.
    - Veterinário: consultas e vacinas dos pacientes compartilhados (`GET /api/pets/shared`) nas visões Lista e Mês, com cores por situação e aviso de quantos pedidos aguardam resposta. Ao tocar no pedido, **Confirmar** (`PUT /api/consultas/{id}`) ou **Recusar** (com confirmação; a consulta fica cancelada e o tutor é avisado). Vacina agendada é confirmada em `POST /api/vaccines/{id}/confirmar`.
    - O interruptor **Mostrar rotina dos pacientes** exibe a rotina cadastrada pelos tutores, só para leitura. **Novo agendamento** do veterinário cria consulta ou vacina já confirmada.
    - Data e hora pelo seletor nativo do celular: no Android abre a janela do sistema; no iPhone abre uma janela por baixo com **Cancelar** e **Pronto**.
    - Pull-to-refresh, recarga ao voltar para a aba, carregamento e mensagens de erro e de lista vazia ("Nenhum agendamento de hoje em diante.").
    <img src="./img/telas-mobile/12-agenda-tutor.jpg" alt="Agenda do tutor (lista e mês) e novo agendamento"><br>Figura 06 - Agenda do tutor (lista e mês) e novo agendamento<br><br>
    <img src="./img/telas-mobile/13-agenda-vet.jpg" alt="Agenda do veterinário (lista e mês) e novo agendamento"><br>Figura 07 - Agenda do veterinário (lista e mês) e novo agendamento

- **Tela 10: Notificações (`/notifications`)**:
  - **Arquivos**: [`notifications.tsx`](../src/mobile/app/(tabs)/notifications.tsx), [`notification-item.tsx`](../src/mobile/components/notification-item.tsx) e [`PreferenciasNotificacao.tsx`](../src/mobile/components/PreferenciasNotificacao.tsx). Cliente HTTP em [`notificacoesApi.ts`](../src/mobile/lib/notificacoesApi.ts); contagem do sininho em [`notificationsContext.tsx`](../src/mobile/contexts/notificationsContext.tsx); abertura da tela certa em [`useAbrirNotificacao.ts`](../src/mobile/hooks/useAbrirNotificacao.ts).
  - **Objetivo**: Mostrar ao tutor e ao veterinário os avisos gerados pelo sistema (lembretes de rotina e de consulta, hora do remédio, novos agendamentos, pedidos aguardando resposta) e levar direto à tela relacionada.
  - **Controles e Recursos**:
    - Aberta pelo sininho do cabeçalho, que mostra o número de avisos não lidos.
    - Lista do mais recente para o mais antigo (`GET /api/Notificacoes`), sem repetir a cópia enviada por e-mail. Filtros **Todas** e **Não lidas (n)** e o botão **Marcar todas como lidas**.
    - Tocar em um aviso marca como lido (`PATCH /api/Notificacoes/{id}/lida`) e abre a tela relacionada (por exemplo, a consulta na agenda). Segurar o aviso apaga com confirmação (`DELETE /api/Notificacoes/{id}`).
    - **Preferências** (`GET`/`PUT /api/Notificacoes/config`): ligar ou desligar os avisos no app (com vibração do celular) e a cópia por e-mail. Avisos de remédio vão só para o celular.
    - Pull-to-refresh, estado vazio e tela de erro com **Tentar novamente**.
    <img src="./img/telas-mobile/14-notificacoes.jpg" alt="Notificações e preferências (tutor e veterinário)"><br>Figura 08 - Notificações e preferências (tutor e veterinário)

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

  ## 2.3. BPMN
  
  <img width="2146" height="964" alt="bpmn" src="https://github.com/user-attachments/assets/d1a9a323-75cc-4ffe-a40a-04cf349b8ef0" />


### 2. Câmera e Galeria (Fotos de Perfil e do Pet)

- **Objetivo e Comportamento**: Permite ao usuário tirar uma foto com a câmera ou escolher uma imagem da galeria para definir a foto de perfil (tutor e veterinário), a foto do pet e a foto inicial no cadastro de perfil. A permissão é solicitada antes de cada uso.
- **Módulo Nativo**: `expo-image-picker`, com as permissões `cameraPermission` e `photosPermission` configuradas em [`src/mobile/app.json`](../src/mobile/app.json). O componente [`PetPhotoPicker`](../src/mobile/components/pet-form/pet-photo-picker.tsx) aplica recorte 1:1 e é usado no cadastro e na edição de pets.

---

# 3. Conectividade e Integração de Dados Móveis

_(Esta seção atende diretamente à rubrica **H35b**)_

## 3.1. Arquitetura de Comunicação Síncrona / Assíncrona

```mermaid
sequenceDiagram
    participant Mobile as Aplicativo Mobile
    participant Storage as AsyncStorage
    participant API as PetLife API
    participant Auth as AuthContext

    Mobile->>Storage: Lê JWT salvo
    Mobile->>API: Envia requisição Axios com JWT se disponível
    alt Resposta da API recebida
        alt Resposta HTTP 2xx
            API-->>Mobile: Retorna dados
            Mobile->>Mobile: Atualiza a tela
        else Resposta HTTP 401
            API-->>Mobile: Acesso não autorizado
            Mobile->>Storage: Remove o token
            Mobile->>Auth: Limpa o usuário em memória
        end
    else Falha de rede ou timeout
        Mobile->>Mobile: Rejeita a requisição e exibe erro
    end
```

## 3.2. Serviço de Integração de Rede

O cliente HTTP principal é a instância Axios centralizada em [`src/mobile/lib/api.ts`](../src/mobile/lib/api.ts). As telas e serviços recebem respostas ou erros dessa instância; cada tela apresenta a mensagem e a ação de recuperação apropriadas.

- **Endereço da API**: prioriza `EXPO_PUBLIC_API_URL`. Sem essa variável, tenta descobrir o IP do host pelo Expo Go; no emulador Android usa `http://10.0.2.2:5210` e, nos demais ambientes locais, `http://localhost:5210`.
- **Timeout e formato**: o timeout padrão é de 15 segundos e o cabeçalho padrão é `application/json`. Uploads maiores, como [`uploadPetPhoto`](../src/mobile/lib/petApi.ts) e [`enviarArquivoDocumento`](../src/mobile/lib/prontuarioApi.ts), substituem o timeout por 30 segundos e continuam usando a instância compartilhada.
- **Autenticação**: o interceptor de requisição lê o JWT do [`AsyncStorage`](../src/mobile/lib/authStorage.ts) e, se existir, inclui `Authorization: Bearer <token>`. Sem token, a requisição segue sem esse cabeçalho para permitir operações públicas, como login e cadastro.
- **Sessão expirada**: para respostas HTTP 401, o interceptor limpa o token e notifica o [`AuthProvider`](../src/mobile/contexts/authContext.tsx), que remove o usuário da memória. A exceção é a resposta específica de senha atual incorreta em `POST /api/users/changepassword`, que não encerra a sessão. Na inicialização, [`AuthHandler`](../src/mobile/components/auth-handler.tsx) valida o token salvo com `GET /api/users/me` e direciona o usuário conforme o perfil.
- **Oscilações de rede**: o cliente não implementa repetição automática nem fila offline. Timeout e falhas de conexão rejeitam a chamada e são tratados pelas telas; quando disponível, o usuário pode acionar novamente a operação. O diagrama da seção 3.1 representa esse comportamento implementado, não uma sincronização offline.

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
- **Evidências locais**: os arquivos são gerados em [`src/mobile/reports/`](../src/mobile/reports/), incluindo o [relatório Markdown dos testes](../src/mobile/reports/mobile-test-evidence.md), o [resultado completo do Jest em JSON](../src/mobile/reports/jest-results.json) e a [cobertura HTML](../src/mobile/reports/coverage/index.html).
- **Rastreabilidade por funcionalidade**: os testes de interface estão separados em `src/mobile/__tests__/consultas.test.tsx`, `documentos.test.tsx`, `vacinas.test.tsx`, `pets.test.tsx`, `auth-flows.test.tsx`, `vet-search-sharing.test.tsx`, `agenda.test.tsx` e `notificacoes.test.tsx`; autenticação e regras de perfil também são cobertas por `src/mobile/lib/authStorage.test.ts` e `userRole.test.ts`. Os mocks comuns ficam em `src/mobile/test-utils/clinicalTestSetup.ts`, `petTestSetup.ts`, `agendaTestSetup.ts` e `notificacoesTestSetup.ts`.

### Tabela de Cobertura de Testes Mobile:

| Tela / Módulo Móvel | Tipo de Teste (Unitário/Instrumentado) | Comportamento Validado | Status da Suíte |
| :--- | :--- | :--- | :---: |
| **Consultas clínicas** | Componente (RNTL) | Exibição por perfil, aceite pelo veterinário, criação e validação de campos obrigatórios | ✔️ 4 casos |
| **Documentos clínicos** | Componente (RNTL) | Abertura de arquivo, permissão de exclusão, upload e salvamento por URL vinculado à consulta | ✔️ 3 casos |
| **Vacinas** | Componente (RNTL) | Confirmação pelo veterinário, registro histórico pelo tutor e validação de datas | ✔️ 4 casos |
| **Pet API** | Unitário | CRUD HTTP (`list/get/create/update/delete/upload`), encoding do id, falhas de rede e tradução de erros | ✔️ 14 casos (`lib/petApi.test.ts`) |
| **Listagem de pets** | Unitário | Mapeamento de `PetDto` para a lista do tutor, campos opcionais, ordenação e lista vazia | ✔️ 4 casos (`lib/tutorHomeData.pets.test.ts`) |
| **Formulário de pet** | Unitário | Parse de peso/data, campos do formulário e ações (cancelar, enviar, desabilitado, busy/upload) | ✔️ 18 casos (`petFormParse`, `pet-form-fields`, `pet-form-actions`) |
| **CRUD tutor (pets)** | Componente (RNTL) | Listar, criar, editar, ler perfil e excluir com confirmação | ✔️ 10 casos (`__tests__/pets.test.tsx`) |
| **Home do tutor** | Componente (RNTL) | Pet do dia, alerta e atualização do veterinário; abertura do perfil; estado vazio; erro com retry | ✔️ 4 casos (`__tests__/tutor-home.test.tsx`) |
| **Home do veterinário** | Componente (RNTL) | Lista de pacientes compartilhados, navegação ao prontuário, estado vazio, busca sem resultado e erro com retry | ✔️ 4 casos (`__tests__/vet-home.test.tsx`) |
| **Diário do pet** | Componente (RNTL) | Lista e detalhes; editar/excluir só no registro do tutor; vazio e falha de carga; exclusão com confirmação; formulário (tag obrigatória, create/update); veterinário somente leitura | ✔️ 14 casos (`__tests__/diario.test.tsx`) |
| **Pet Diary API** | Unitário | CRUD HTTP (`list/get/create/update/delete`), encoding do id, falha de rede e tradução de erros | ✔️ 11 casos (`lib/petDiaryApi.test.ts`) |
| **Autenticação mobile** | Componente (RNTL) e unitário | Validação do login, tratamento de credenciais inválidas, login/cadastro com sessão e redirecionamento, logout e limpeza do token, armazenamento do token e regras de perfil | ✔️ 12 casos (`__tests__/auth-flows.test.tsx`, `lib/authStorage.test.ts`, `lib/userRole.test.ts`) |
| **Busca e compartilhamento de veterinários** | Componente (RNTL) | Busca por veterinário, abertura de detalhes e comprovante CRMV, compartilhamento de pet pela busca e pela tela de compartilhamento, revogação de acesso | ✔️ 3 casos (`__tests__/vet-search-sharing.test.tsx`) |
| **Agenda do tutor** | Unitário | Nomes e gravação dos tipos de evento, datas e horas no fuso de Brasília, chamadas da API (buscar, criar e apagar eventos), regras de consulta (Solicitada, cancelamento, quem pode apagar) e repetição de rotinas | ✔️ 21 casos (`lib/agendaApi.test.ts`, `lib/agendaSaudeApi.test.ts`, `lib/agendaEventos.test.ts`) |
| **Agenda do veterinário** | Unitário | Quem pode responder o pedido do tutor, aceitar e recusar pedidos, consulta e vacina marcadas pelo vet, rotina do tutor só para leitura e contagem de pedidos pendentes | ✔️ 9 casos (`lib/agendaVetApi.test.ts`) |
| **Notificações** | Unitário | Esconde a cópia do e-mail, ordem da mais recente, contagem do sininho, vibração só para aviso novo, marcar todas como lidas e tela aberta ao tocar em cada tipo de aviso (tutor e veterinário) | ✔️ 9 casos (`lib/notificacoesApi.test.ts`) |
| **Medicamentos (listagem e doses)** | Componente (RNTL) | Lista vazia, exibição de uso contínuo, múltiplos ciclos, abertura do modal de doses, navegação para cadastro e tratamento de erro da API | ✔️ 7 casos (`__tests__/treatments.test.tsx`) |
| **Cadastro e edição de medicamentos** | Componente (RNTL) | Validação de campos obrigatórios, bloqueio de data no passado, envio de perfil Tutor/Veterinário, cálculo automático de data de término e modo de edição | ✔️ 6 casos (`__tests__/add-treatment.test.tsx`) |
| **Tela da agenda (tutor e veterinário)** | Componente (RNTL) | Tutor: lista dos próximos agendamentos, item passado escondido, abrir item, visão do mês, novo agendamento e pedido de login. Veterinário: lista com aviso de pedido pendente, confirmar pedido e recusar com confirmação | ✔️ 7 casos (`__tests__/agenda.test.tsx`) |
| **Tela de notificações** | Componente (RNTL) | Filtro de não lidas, tocar abre a tela certa e marca como lida, marcar todas como lidas, abrir preferências e erro com "Tentar novamente" | ✔️ 5 casos (`__tests__/notificacoes.test.tsx`) |

O comando `npm run test:ci` produz o relatório Markdown com o resultado real de cada caso, metadados de execução e cobertura. Em CI, o mesmo conteúdo é anexado à execução como artefato para download. O relatório deve ser guardado junto à entrega da etapa quando for necessário preservar evidências além do prazo de retenção do GitHub Actions.

## 4.2. Roteiro de validação manual de usabilidade

Os testes RNTL exercitam as telas com mocks; não comprovam interação tátil nem execução em dispositivo. Execute o roteiro em aparelho ou emulador e preencha os resultados antes de entregar a etapa.

| Cenário | Passos | Resultado esperado | Registro da execução |
| :--- | :--- | :--- | :--- |
| Autenticação — login | Entrar com uma conta de teste de tutor e depois com uma de veterinário; repetir com senha incorreta e com senha abaixo do mínimo. | Login correto abre a área correspondente ao perfil; credenciais inválidas exibem mensagem sem iniciar sessão; senha curta é validada antes da chamada à API. | 28/11/2026 — Expo Go — Sucesso — commit `79a5e8f8dc4d928b65a7d9106969b1211ce6ff92`. |
| Autenticação — cadastro e logout | Criar uma conta de teste com dados válidos; verificar a etapa de seleção de perfil; encerrar a sessão e tentar voltar à área autenticada. | Cadastro inicia sessão e abre a seleção de perfil; logout limpa a sessão e impede o acesso às áreas protegidas. | 28/11/2026 — Expo Go — Sucesso — commit `79a5e8f8dc4d928b65a7d9106969b1211ce6ff92`. |
| Busca e compartilhamento de veterinários | Como tutor, buscar um veterinário por nome ou CRMV, abrir os detalhes, verificar foto e comprovante quando disponível; compartilhar um pet pela busca; abrir a tela de compartilhamento do pet e compartilhar ou revogar o acesso de um veterinário. | Resultados correspondem à busca; detalhes exibem o veterinário selecionado; o comprovante só aparece quando cadastrado; compartilhar e revogar atualizam o estado e exibem confirmação. | 28/11/2026 — Expo Go — Sucesso — commit `79a5e8f8dc4d928b65a7d9106969b1211ce6ff92`. |
| Consultas | Abrir um pet, entrar em Consultas e verificar a tela com perfil tutor e veterinário; como veterinário, aceitar uma solicitação. | A lista carrega e as ações disponíveis correspondem ao perfil; o status é atualizado após aceitar. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Documentos | Abrir Documentos, enviar um PDF/imagem, vinculá-lo a uma consulta e abrir o arquivo salvo. | Upload e vínculo aparecem corretamente; o arquivo abre e as opções respeitam a autoria. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Vacinas | Abrir Vacinas; como tutor, registrar vacina aplicada anteriormente; como veterinário, confirmar uma vacina agendada. | O registro histórico é salvo; a confirmação atualiza o status e as ações disponíveis. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Home tutor / vet | Entrar como tutor e conferir Pet do Dia, alertas e atualizações; puxar para atualizar. Entrar como veterinário, conferir o total de pacientes, buscar por um nome inexistente e abrir um card. | Tutor: card em destaque e listas batem com a API; vazio convida a cadastrar o primeiro pet. Vet: busca filtra a lista; o toque no card abre o prontuário. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Gestão de pet | Como tutor, cadastrar um pet (nome + espécie, foto opcional), voltar à lista, abrir o perfil, editar e excluir com confirmação (e cancelar uma vez). | O pet aparece na lista e no perfil; a edição persiste; cancelar a exclusão mantém o cadastro; confirmar remove e volta. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Diário | Como tutor, abrir o diário, criar registro com tag e descrição, editar, abrir detalhes e excluir. Como veterinário, abrir o diário do paciente. | Tutor cria/edita/exclui só os próprios registros. Veterinário vê a lista e os detalhes, sem Adicionar/Editar/Excluir. | Pendente: informar data, dispositivo/emulador, perfil, resultado e caminho da captura. |
| Medicamentos — listagem e permissões por perfil | Acessar a tela de Medicamentos de um pet logado como tutor e depois como veterinário; verificar o cabeçalho, a lista vazia, os selos de prescritor e os botões de editar/excluir em registros de ambos os perfis. | Cabeçalho exibe degradê laranja/rosa/azul para tutor e verde-água/azul para veterinário; lista vazia exibe mensagem adequada; ações de editar e excluir aparecem apenas nos registros criados pelo próprio perfil autenticado. | 28/11/2026 — Expo Go (iOS) — Sucesso — commit `bd31a7a30413976cdf9733e86c7295c2f107e7ca`. |
| Medicamentos — acompanhamento de doses e exclusão | Tocar em um cartão de medicamento para abrir o modal de doses; definir o horário da primeira dose, marcar/desmarcar doses seguintes, testar o alerta de adiantar tratamento futuro e excluir um registro com confirmação. | Primeira dose calcula automaticamente os horários seguintes pela frequência; alterações persistem ao reabrir a tela; exclusão remove o item da lista e da API apenas após confirmação. | 28/11/2026 — Expo Go (iOS) — Sucesso — commit `bd31a7a30413976cdf9733e86c7295c2f107e7ca`. |
| Medicamentos — cadastro, recorrência e calendário (iOS) | Abrir **+ Adicionar**, testar envio com campos vazios e data no passado; preencher uso contínuo e depois modo não contínuo com duração fixa e recorrência por ciclos; abrir o seletor de calendário no iOS com o teclado ativo e confirmar uma data. | Validações bloqueiam campos obrigatórios vazios e datas anteriores a hoje; data de término é calculada automaticamente; teclado fecha ao abrir o modal do calendário no iOS e a data selecionada preenche o campo em `DD/MM/AAAA`. | 28/11/2026 — Expo Go (iOS) — Sucesso — commit `bd31a7a30413976cdf9733e86c7295c2f107e7ca`. |
| Agenda do tutor | Como tutor, abrir a aba Agenda, alternar Lista e Mês, tocar em **Hoje**; criar um agendamento de rotina com recorrência e uma consulta com veterinário do PetLife; editar e excluir a rotina (cancelar uma vez); tentar salvar com data passada. No iPhone, escolher a data e a hora pelo seletor e tocar em **Pronto**. | Os itens aparecem na lista e no mês com a cor do tipo; a consulta fica **Solicitada**; a edição persiste; cancelar mantém o item e confirmar remove; data passada exibe mensagem. No iPhone, o seletor abre e fecha sem erro. | 29/11/2026 — Celular Android (Expo Go) — Tutor — Sucesso (seletor do iPhone não testado) — commit `01851c0`. |
| Agenda do veterinário | Como veterinário, abrir a aba Agenda, conferir o aviso de pedidos pendentes, abrir um pedido e **Confirmar**; abrir outro e **Recusar**; ligar **Mostrar rotina dos pacientes**; criar consulta e vacina em **Novo agendamento**. | Confirmar muda o status para Confirmada e o tutor recebe aviso; recusar pede confirmação e cancela; a rotina aparece só para leitura; os novos agendamentos já nascem confirmados. | 29/11/2026 — Celular Android (Expo Go) — Veterinário — Sucesso — commit `01851c0`. |
| Notificações | Gerar um aviso (por exemplo, confirmar uma consulta como veterinário) e entrar como tutor: conferir o número no sininho e a vibração; abrir Notificações, filtrar **Não lidas**, tocar no aviso, **Marcar todas como lidas**, segurar um aviso para apagar; em **Preferências**, desligar e religar o e-mail. | O sininho mostra a contagem e o celular vibra no aviso novo; tocar abre a tela relacionada e marca como lido; apagar pede confirmação; as preferências ficam salvas ao reabrir. | 29/11/2026 — Celular Android (Expo Go) — Tutor e Veterinário — Sucesso — commit `01851c0`. |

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

O projeto já automatiza validações do código mobile no GitHub Actions, mas ainda não configura um empacotamento nativo completo. Essa separação evita confundir um teste aprovado com um aplicativo publicado:

- **Validação contínua implementada**: o workflow [`.github/workflows/mobile-ci.yml`](../.github/workflows/mobile-ci.yml) executa, em Ubuntu com Node.js 20, `npm ci`, `npm run lint` e `npm test -- --ci` para push/pull request que alterem `src/mobile/`. O lint está configurado com `continue-on-error: true`, ou seja, atualmente ele gera informação, mas não bloqueia a pipeline.
- **Testes com evidência implementados**: o workflow [`.github/workflows/mobile-tests.yml`](../.github/workflows/mobile-tests.yml) usa `npm ci` e `npm run test:ci`, gera os relatórios em `src/mobile/reports/` e publica `mobile-test-evidence-*` como artefato por 30 dias. A Dockerfile em [`src/mobile/Dockerfile`](../src/mobile/Dockerfile) permite reproduzir essa suíte em Node 20/Alpine.
- **Build nativo proposto**: recomenda-se acrescentar `eas.json` e usar **Expo Application Services (EAS Build)** ou um runner macOS/Linux com Expo prebuild/Gradle. O objetivo é produzir `.apk` de preview para Android e `.ipa` ou artefato de desenvolvimento para iOS.

Fluxo recomendado:

1. `checkout` e `setup-node` com a versão suportada pelo Expo; usar `npm ci` e rejeitar lockfile divergente.
2. Executar lint, testes Jest e geração de cobertura; os steps de build só devem iniciar com todos os testes aprovados.
3. Publicar os artefatos de teste antes do build nativo e manter a retenção mínima definida pela equipe.
4. Selecionar o perfil `development` para depuração, `preview` para APK/TestFlight interno ou `production` para loja.
5. Configurar uma variável não secreta `EXPO_PUBLIC_API_URL` por perfil. Segredos como credenciais de assinatura, Apple ID, App Store Connect API key e keystore Android devem ficar no EAS Secrets ou nos secrets do GitHub, nunca em `.env` versionado.
6. Para Android, usar EAS Build ou `npx expo run:android`/Gradle apenas como build local; para iOS, EAS Build ainda é necessário para a maioria dos fluxos sem Xcode em máquina macOS.
7. Assinar Android com um keystore protegido e iOS com certificados/perfis provisionados; usar arquivos de distribuição diferentes de chaves de desenvolvimento.
8. Validar o artefato em emulador/dispositivo limpo, coletar nome da versão/commit e anexar evidência à entrega.

Exemplo mínimo de modelo de perfil EAS para implementação futura:

```json
{
  "cli": {
    "version": ">= 16.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true
    }
  }
}
```

O projeto não exige publicação em App Store ou Google Play nesta etapa. Portanto, o critério operacional desta entrega é: pipeline reproduzível de testes, artefatos `.apk`/`.ipa` ou build de desenvolvimento gerados em ambiente controlado e instruções completas para executar o app.

### Gates de qualidade recomendados

| Gate | Comando/evidência | Bloqueio recomendado |
| :--- | :--- | :--- |
| Dependências reproduzíveis | `npm ci` | Falha na instalação bloqueia build |
| Qualidade estática | `npm run lint` | Remover `continue-on-error` após corrigir os avisos existentes |
| Testes automatizados | `npm run test:ci` | Qualquer falha bloqueia build e publicação |
| Build Android | EAS `preview` ou Gradle local | Erro de compilação/assinatura bloqueia artefato |
| Build iOS | EAS `preview` ou Xcode local | Falha de provisionamento/compilação bloqueia artefato |
| Evidência | relatório Markdown, JSON Jest e cobertura | Artefato deve ser publicado a cada execução |

---

## 5.2. Disponibilização de Ambiente de Teste e Emulação Local

O aplicativo usa React Native 0.88, Expo SDK 58 e Expo Router. A forma mais rápida de validação é Expo Go; para recursos nativos que não são suportados pelo Expo Go ou para validar o empacotamento real, use `expo run:android`, `expo run:ios` ou um build de desenvolvimento.

### Requisitos

- Git
- Node.js 20 e npm
- Docker Desktop opcional, para a suíte em container e para subir MongoDB/API/web
- Android Studio com Android SDK e emulador Android, ou dispositivo físico Android
- macOS com Xcode e iOS Simulator para o simulador iOS
- Backend PetLife acessível na rede usada pelo app

### Passo a passo no Android (Windows)

1. Clonar o repositório e entrar no módulo:

```powershell
git clone <URL_DO_REPOSITORIO>
cd pmv-ads-2026-2-e4-proj-infra-PetLife
cd src/mobile
npm ci
```

2. Criar o arquivo de ambiente a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

3. Subir o backend e o MongoDB pela raiz do repositório:

```powershell
cd ../..
docker compose up --build
```

4. Descobrir o IPv4 da máquina no Windows com `ipconfig`. Para celular físico, o PC e o celular precisam estar na mesma rede. Em `src/mobile/.env`, definir:

```env
EXPO_PUBLIC_API_URL=http://<IPV4_DO_PC>:5210
```

Não use `localhost` no dispositivo físico: a URL apontaria para o próprio celular. Na máquina Windows, a porta `5210` do Docker/API precisa aceitar o endereço e não estar bloqueada pelo firewall.

5. Iniciar o Expo no módulo mobile:

```powershell
cd src/mobile
npx expo start -c
```

6. Escolher uma das opções:
   - pressionar `a` para iniciar no emulador Android;
   - ler o QR code com Expo Go no celular, usando a mesma rede do backend;
   - pressionar `w` para executar no navegador.

### Emulador Android sem Docker

Com Android Studio e o backend em execução no Windows, use `http://10.0.2.2:5210` no `.env`, pois esse endereço representa o computador host a partir do emulador padrão do Android.

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:5210
```

No terminal do Expo, pressione `a`. Para um build nativo de desenvolvimento use `npm run android`.

### iOS Simulator

Em macOS com Xcode instalado:

```bash
cd src/mobile
npm ci
cp .env.example .env
npx expo start -c
```

No `.env`, use `http://localhost:5210` quando API e simulador iOS estiverem na mesma máquina. Pressione `i` no terminal do Expo para abrir o iOS Simulator ou use `npm run ios` para o build nativo.

### Backend com Docker

Pela raiz do repositório, `docker compose up --build` inicia MongoDB, API, web e suas redes internas. A API fica publicada em `http://localhost:5210` no computador host. O Swagger/Scalar do ambiente local pode ser confirmado em `http://localhost:5210/scalar/v1`, conforme disponibilizado pela API.

### Execução dos testes

```bash
cd src/mobile
npm ci
npm run lint
npm run test:ci
```

O relatório de evidência fica em `src/mobile/reports/mobile-test-evidence.md`; os resultados do Jest ficam em `src/mobile/reports/jest-results.json` e a cobertura em `src/mobile/reports/coverage/`.

Para executar exatamente a mesma suíte em container:

```bash
docker compose run --build --rm mobile-tests
```

Esse comando usa o perfil `test`, monta `src/mobile/reports/` no volume do relatório e não depende do backend para os testes mocks da suíte atual.

### Configuração e segurança

- Nunca adicione tokens, senhas ou certificados ao `.env` do aplicativo. Variáveis com prefixo `EXPO_PUBLIC_` são incorporadas ao pacote JavaScript e podem ser lidas por terceiros.
- Reinicie o Metro após alterar o `.env`:

```bash
npx expo start -c
```

- Se a API não responder no celular, confirme primeiro: mesma rede Wi-Fi, IPv4 correto, Docker/API ouvindo em `0.0.0.0`, firewall liberando a porta `5210` e backend no perfil HTTP esperado.
- O aplicativo permite `android.permission.VIBRATE`, câmera, galeria e notificações. Em testes físicos, confirme a concessão dessas permissões no sistema.

### Checklist de registro da validação manual

Em cada execução registrada, informe:

- data e responsável pela execução;
- commit/branch e versão do `app.json`;
- dispositivo físico ou emulador e sistema operacional;
- perfil utilizado (`tutor` ou `veterinário`);
- resultado dos cenários da seção 4.2;
- URL/ambiente do backend sem expor IP público ou credenciais;
- falha observada, passos de reprodução e captura sem dados pessoais.

---

# 6. Referências Acadêmicas e de Engenharia

1. **GOOGLE**. _Material Design Guidelines_. Disponível em: <https://m3.material.io/>.
2. **APPLE**. _Human Interface Guidelines_. Disponível em: <https://developer.apple.com/design/human-interface-guidelines/>.
3. **EXPO**. _Expo Router_. Disponível em: <https://docs.expo.dev/router/introduction/>.
4. **AXIOS**. _Getting Started_. Disponível em: <https://axios-http.com/docs/intro>.
5. **CALLSTACK**. _React Native Testing Library_. Disponível em: <https://callstack.github.io/react-native-testing-library/>.
