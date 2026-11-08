# 💻 Etapa 3: Interface Web Responsiva (Front-end Web)

Este documento serve como diretriz mestre de interface e repositório de evidências para a **Etapa 3: Desenvolvimento do Front-end Web**. Ele foi estruturado para orientar o desenvolvimento prático do cliente web e permitir o acompanhamento e a auto-gestão das atividades pelos alunos.

---

## 🎯 Rubricas de Avaliação desta Etapa

Ao final desta Etapa, cada aluno será avaliado individualmente nestas 6 competências (incluindo oportunidades de desenvolvimento e reavaliação):

1. **H21a-ADS-CST - Aplicar corretamente os padrões de codificação para o desenvolvimento da API.**: Gerenciar e documentar serviços de TI, de forma clara e objetiva (Reavaliação teórica e prática a partir do gerenciamento de serviços no frontend web em [src/frontend/](src/frontend/)).
2. **H21b-ADS-CST - Aplicar corretamente os padrões de codificação para o desenvolvimento da aplicação web.**: Desenvolver uma arquitetura de aplicação distribuída (Integração dinâmica do cliente web com as APIs do backend distribuído desenvolvidas na Etapa 2, medido no código em [src/frontend/](src/frontend/) e na seção [Fluxo de Dados e Integração com Backend](#3-fluxo-de-dados-e-integracao-com-backend)).
3. **H22a-ADS-CST - Utilizar corretamente Framework web MVC.**: Gerenciar uma arquitetura de aplicação distribuída, testando, implantando e avaliando a solução (Processo de empacotamento, otimização de build estático e elaboração da proposta de deploy automatizado do front-end Web, medido na seção [Instruções de Implantação e DevOps Web](#5-instrucoes-de-implantacao-e-devops-web)).
4. **H23c-ADS-CST - Implementar o projeto de interface e o fluxo de telas do sistema de uma aplicação web.**: Planejar e documentar uma aplicação Web, de forma clara e objetiva (Reavaliação/ajustes de planejamento, diagramação e design, medido em [docs/frontend-web.md](docs/frontend-web.md)).
5. **HH24c-ADS-CST - Elaborar e documentar o projeto de interface e o fluxo de telas do sistema de uma aplicação web.**: Desenvolver uma aplicação Web (Construção de telas e componentes funcionais baseados no layout responsivo planejado, consumo de dados assíncronos e controle de estados locais, medido em [src/frontend/](src/frontend/) e na seção [Desenvolvimento de Páginas e Componentes](#2-desenvolvimento-de-paginas-e-componentes)).
6. **H27b-ADS-CST - Desenvolver testes de integração.**: Gerenciar uma aplicação Web, testando, implantando e avaliando a solução (Escrita de suítes de testes automatizados unitários de componentes ou de interface de ponta a ponta, e auditoria de qualidade/performance no ecossistema web, medido na seção [Estratégia e Relatório de Testes Web](#4-estrategia-e-relatorio-de-testes-web)).

---

## 📅 QUADRO DE CONTRIBUIÇÃO REAL (ETAPA 3)

**Atenção alunos:** Preencham esta tabela para atualizar o andamento das tarefas e quem foi o responsável técnico pela construção do Front-end Web. Os nomes, usuários e links de evidências devem corresponder aos entregáveis em [src/frontend/](src/frontend/).

- **Status admitidos**: `⌛ Não Iniciado` | `📝 Em Progresso` | `✔️ Entregue`
- **Autoria Git**: Indica se há commits desse estudante nos arquivos da tarefa.

**Atividades Semanais desta Etapa** (ver [Cronograma do Semestre](contexto.md#-cronograma-do-semestre-semana--periodo)):

- `ATV3.1` — Desenvolvimento de Funcionalidades - Web (Semanas 10 a 12)
- `ATV3.2` — Testes - Front-End Web (Semana 13)

| Rubrica Curricular | ID Tarefa | Atividade Semanal | Descrição Detalhada da Tarefa                                                                                          | Estudante Responsável | GitHub Username | Status de Entrega | Evidência/Seção Temática                                                    | Autoria Git |
| :----------------: | :-------: | :---------------: | :--------------------------------------------------------------------------------------------------------------------- | :-------------------- | :-------------: | :---------------: | :-------------------------------------------------------------------------- | :---------: |
|      **H37b**      |  `T3.1`   |     `ATV3.1`      | Configuração do Projeto Web (Create React App, Vite, etc.)                                                             | [Nome do Aluno 1]     |   `username1`   | `⌛ Não Iniciado` | [Instalação/README](src/frontend/README.md)                                 |     [ ]     |
|      **H37b**      |  `T3.2`   |     `ATV3.1`      | Estilização Global, Layout Base Responsivo e Temas (CSS)                                                               | [Nome do Aluno 2]     |   `username2`   | `⌛ Não Iniciado` | [Seção 1.2](#12-estilizacao-e-design-sistema)                               |     [ ]     |
|      **H37b**      |  `T3.3`   |     `ATV3.1`      | Desenvolvimento das Telas (Home Page de Tutor e veterinário, CRUD completo de Pet, Listagem de Pets de um veterinário) | Lucas Costa           | `Lucasmirandac` |   `✔️ Entregue`   | [Seção 2.1](#21-telas-implementadas)                                        |     [X]     |
|      **H35b**      |  `T3.4`   |     `ATV3.1`      | Consumo Assíncrono da API backend (Services HTTP / Axios)                                                              | [Nome do Aluno 4]     |   `username4`   | `⌛ Não Iniciado` | [Seção 3.2](#32-servicos-de-chamada-a-api)                                  |     [ ]     |
|      **H37b**      |  `T3.5`   |     `ATV3.1`      | Gerenciamento de Estado Global do Cliente (Auth, Rotas Privadas)                                                       | Erison Guimarães      |   `erisoff`   | ` ✔️ Entregue` | [Seção 2.2](#22-rotas-e-estado-de-autenticação)                             |     [X]     |
|      **H37c**      |  `T3.6`   |     `ATV3.2`      | Desenvolvimento de Testes Modernos (Jest / Testing Library / Cypress)                                                  | [Nome do Aluno 6]     |   `username6`   | `⌛ Não Iniciado` | [Seção 4.1](#41-arquivos-de-testes)                                         |     [ ]     |
|      **H35c**      |  `T3.7`   |     `ATV3.1`      | Configuração de Build, Otimização (Assets, Caching) e Docker                                                           | [Nome do Aluno 1]     |   `username1`   | `⌛ Não Iniciado` | [Seção 5.1](#51-conteinerisacao-da-aplicacao-web)                           |     [ ]     |
|      **H37c**      |  `T3.8`   |     `ATV3.2`      | Proposta de Implantação e Pipeline de CI/CD Web                                                                        | [Nome do Aluno 5]     |   `username5`   | `⌛ Não Iniciado` | [Seção 5.2](#52-proposta-de-infraestrutura-de-deploy-e-automacao-de-builds) |     [ ]     |

---

# 1. Escopo e Diretrizes da Interface Web

[Insira aqui uma breve introdução descrevendo o escopo técnico do produto Web que foi entregue. Qual framework visual principal foi adotado (ex: React com Vite, Angular, Vue), como a interface se conecta na topologia da sua rede distribuída e como as premissas de UX/UI foram priorizadas.]

## 1.1. Identidade Visual da Interface Web

[Justifique as escolhas visuais do design em conformidade com o que foi planejado na Etapa 1. Descreva brevemente a paleta de cores (ex: Primary `#1B2A47`, Secondary `#E2E8F0`), a tipografia (ex: `Inter, sans-serif`) e a biblioteca de componentes visuais adotada se houver (ex: TailwindCSS, ChakraUI, Bootstrap).]

---

# 2. Desenvolvimento de Páginas e Componentes

_(Esta seção atende diretamente à rubrica **H37b**)_

Abaixo detalhe como as interfaces visuais foram implementadas nos diretórios de código em [src/frontend/](src/frontend/).

## 2.1. Telas Implementadas

Abaixo estão detalhadas as telas chaves desenvolvidas para os dois perfis da aplicação (**Tutor** e **Veterinário**), além da arquitetura de navegação e layout responsivo implementados em `src/frontend/petlife-web/src/`:

- **Tela 1: Dashboard do Tutor (`TutorHomePage` — `/tutor`)**:
  ![alt text](home_page_tutor.png)
  - **Objetivo**: Centralizar as informações prioritárias de saúde dos pets sob responsabilidade do tutor autenticado.
  - **Controles e Recursos**:
    - Saudação dinâmica personalizada com o primeiro nome do usuário logado.
    - Botão de Notificações com badge contador de alertas não lidos integrados ao backend.
    - Card do **Pet do Dia / Pet em Destaque** (`FeaturedPetCard`), exibindo foto, espécie, raça, idade, peso e lembrete da próxima vacina e medicação ativa.
    - Grade de **Alertas e Notificações** (`AlertsList`) com códigos visuais de urgência.
    - Feed de **Atualizações Clínicas Recentes** (`VetUpdatesList`) informando laudos e vacinas recém-registradas pelo veterinário.
    - Botão de encerramento de sessão (**Sair/Logout**), acionando limpeza de credenciais no `AuthContext` e redirecionando para a tela de login.

- **Tela 2: Dashboard do Veterinário (`VetHomePage` — `/vet`)**:
  ![alt text](home_page_vet.png)
  - **Objetivo**: Apresentar um panorama operacional consolidado dos pacientes clínicos sob responsabilidade do médico veterinário.
  - **Controles e Recursos**:
    - Saudação profissional com identificação do médico e exibição do CRMV.
    - Card métrico destacando o total de pacientes ativos sob cuidado clínico.
    - Barra de busca preditiva em tempo real permitindo filtrar pacientes instantaneamente por nome do pet, tutor, espécie ou raça.
    - Grid responsivo de cards de pacientes (`VetPatientCard`), contendo link de navegação direta para o prontuário eletrônico completo.
    - Acesso a notificações e botão de logout no cabeçalho superior.

- **Tela 3: Gestão de Pacientes Veterinários (`VetPatientsPage` — `/vet/pacientes`)**:
  ![alt text](gestao_de_pacientes.png)
  - **Objetivo**: Painel administrativo detalhado para controle de todos os pacientes vinculados ao veterinário e vinculação de novos animais.
  - **Controles e Recursos**:
    - Tabela estruturada com avatar/foto do pet, espécie, raça, tutor responsável e registro da data da última consulta.
    - Filtro de busca textual abrangente (nome, tutor, espécie).
    - Botão de ação rápida **Abrir Prontuário** direcionando para as abas clínicas (`/vet/pacientes/:petId/consultas`).
    - Modal de **Novo Paciente**: formulário interativo para resgate do código alfanumérico de compartilhamento (8 caracteres) gerado pelo tutor, consumindo a rota assíncrona de vinculação com feedback de sucesso/erro e atualização imediata da listagem.

- **Estrutura de Layout Base e Navegação (`Sidebar`, `VetSidebar`, `TutorLayout`, `VetLayout`)**:
  ![alt text](sidebar.png)
  - **Objetivo**: Garantir navegação consistente, intuitiva e acessível em 100% das páginas da aplicação web.
  - **Controles e Recursos**:
    - Barra lateral persistente (`aside`) com estilização diferenciada por perfil (gradiente alaranjado/rosa para Tutores e ciano/azul para Veterinários).
    - Menu de navegação com indicação visual de rota ativa.
    - Rodapé integrado com avatar do usuário, nome, perfil/CRMV e **botão de Logout universal** com confirmação de limpeza de sessão.

- **Tela de Tratamentos (TreatmentsPage — /vet/tratamentos ou /tutor/tratamentos):**
  <img width="1347" height="589" alt="image" src="https://github.com/user-attachments/assets/760e4459-419c-40dd-bd59-8c2508212f15" />
  <img width="1345" height="632" alt="image" src="https://github.com/user-attachments/assets/e639a3db-2bc4-45d1-a4d1-d6fb7dabe1d1" />

- **Objetivo** Centralizar o acompanhamento, controle e histórico de prescrições, medicamentos ativos e procedimentos terapêuticos vinculados aos pets.
- **Controles e Recursos**:
  -Banner superior indicando o módulo ativo com métricas rápidas de tratamentos em curso.

  -Filtros dinâmicos por status (Ativos, Concluídos, Suspensos) e por pet responsável.

  -Lista ou grade de Tratamentos Ativos exibindo o nome do medicamento/procedimento, dosagem, frequência, data de início e término previsto.

  -Ação rápida para registrar novas interações ou evolução clínica no tratamento.

  -Botão de cadastro de novo tratamento integrando os campos de prescrição com o backend.

-**Tela de Relatórios (ReportsPage — /vet/relatorios):**
<img width="1359" height="600" alt="image" src="https://github.com/user-attachments/assets/1f8d113e-cb57-4c28-a732-5096c76cd0bf" />

- **Objetivo**: Centralizar a emissão, filtragem e exportação de documentos clínicos, prontuários completos e histórico de atendimento em formato PDF.
- **Controles e Recursos**:
  -Banner superior com identidade visual da Área do Veterinário ("Central de Relatórios e Prontuários").

  -Botão de emissão rápida (Gerar Prontuário de Pet ou Emitir sem modelo).

  -Gerenciamento de Modelos de Relatório personalizados salvos no sistema (com opções para criar novo modelo, editar ou excluir).

  -Área de filtros avançados por período, ordem dos registros e módulos clínicos específicos (como Consultas, Vacinas e Agenda).

  -Ferramenta de exportação automatizada e visualização de dados compilados para download imediato em PDF.

- **Tela de login (LoginPage — /login):**
  ![alt text](Login.png)
  **Objetivo**: Realizar login
  - **Controles e Recursos**:
    - Form para login.
    - Link para página de esqueci a senha.

- **Tela de cadastro (RegisterPage — /register):**
  ![alt text](Cadastro.png)
  **Objetivo**: Cadastrar usuários
  - **Controles e Recursos**:
    - Form para cadastro.
    - Link para página login

- **Tela de esqueci a senha (ForgotPasswordPage — /forgot-password):**
  ![alt text](<Esqueci a senha.png>)
  - **Controles e Recursos**:
    - Form para envio de email de recuperação.
    - Link para tela de login.

- **Tela de perfil (ProfilePage — /vet/profile ou /tutor/profile):**
  ![alt text](Perfil.png)
  - **Controles e Recursos**:
    - Form para atualizar informações de usuário
    - Form para atualizar senha

- **Tela de redefinição de senha (ResetPasswordPage — /reset-password):**  
  ![alt text](<Redefinição de senha.png>)
  - **Controles e Recursos**:
    - Form para redefinir senha, utilizando token enviado por email

- **Tela 4: Agenda do Tutor (`CalendarPage` — `/tutor/agenda`)**:
  ![Agenda do tutor](img/web/agenda-tutor.png)
  - **Objetivo**: Reunir em um só calendário os agendamentos de rotina, as consultas e as vacinas dos pets do tutor.
  - **Controles e Recursos**:
    - Grade de calendário reutilizável (`AgendaGrade`) com visões **Mês**, **Semana** e **Dia**, botão **Hoje** e legenda de cores por tipo (consulta, vacina, vermífugo, antipulgas, tosa e cancelado).
    - Botão **Novo agendamento**, que abre o formulário (`NewEventModal`); o tipo escolhido define os campos exibidos.
    - Consulta: o tutor escolhe o veterinário do pet e o pedido fica **Solicitado** até o veterinário confirmar.
    - Vacina: o tutor agenda uma vacina **a partir de amanhã** (vacina, data, horário e veterinário). Ela aparece no prontuário e fica aguardando a confirmação do veterinário.
    - Consultas e vacinas são as mesmas do prontuário do pet, consumidas de forma assíncrona (`/api/consultas`, `/api/vaccines` e `/api/EventosRotina`).

- **Tela 5: Agenda do Veterinário (`VetAgendaPage` — `/vet/agenda`)**:
  ![Agenda do veterinário](img/web/agenda-vet.png)
  - **Objetivo**: Mostrar ao veterinário as consultas e vacinas de todos os seus pacientes e os pedidos feitos pelos tutores.
  - **Controles e Recursos**:
    - Aviso com a quantidade de pedidos de tutores aguardando confirmação.
    - Cores por status: Solicitada, Confirmada, Realizada, Não compareceu e Vacina.
    - Ao abrir um pedido, o veterinário pode **confirmar** ou **recusar** a consulta e **confirmar** a vacina; o tutor é avisado.
    - Consulta confirmada: botão **Iniciar atendimento**, que abre o mesmo formulário do prontuário (`ConsultaFormModal`).
    - Botão **Novo agendamento**: o veterinário agenda uma consulta ou uma vacina para um paciente, que já fica confirmada.
    - Opção **Mostrar rotina dos pacientes**, com os agendamentos de rotina feitos pelos tutores.

- **Tela 6: Notificações (`NotificationsPage` — `/tutor/notificacoes` e `/vet/notificacoes`)**:
  ![Notificações do veterinário](img/web/notificacoes-vet.png)
  ![Notificações do tutor](img/web/notificacoes-tutor.png)
  - **Objetivo**: Avisar o tutor e o veterinário sobre o que acontece com os pets.
  - **Controles e Recursos**:
    - Filtros **Todas** e **Não lidas**, com contador, e botão **Marcar todas como lidas**.
    - Botão **Preferências** (`PreferenciasNotificacaoModal`) para escolher quais avisos receber.
    - Avisos de consultas (pedido, confirmação, recusa, remarcação e cancelamento), vacinas (pedido, agendamento, confirmação e registro), documentos e compartilhamento de pets.
    - Cada aviso tem ícone e cor conforme o assunto; ao clicar, ele é marcado como lido.

- **Tela 7: Consultas do Prontuário (`ConsultasPage` — `/tutor/pets/:petId/consultas` e `/vet/pacientes/:petId/consultas`)**:
 <img width="2880" height="1460" alt="Captura de tela 2026-11-08 135539" src="https://github.com/user-attachments/assets/9d03d6a7-7502-41e8-bbd5-2a3f90682109" />
 <img width="2874" height="1462" alt="Captura de tela 2026-11-08 135603" src="https://github.com/user-attachments/assets/64b006ab-2886-48f3-bff2-38d6acdedcaa" />


  - **Objetivo**: Gerenciar o fluxo de consultas de um pet, do agendamento feito pelo tutor até o atendimento registrado pelo veterinário.
  - **Controles e Recursos**:
    - Lista de consultas em cards (`ConsultaCard`) com tipo de atendimento, clínica, data/hora e valor.
    - Selo (tag) de status com visibilidade por perfil: o tutor vê apenas **Aguardando confirmação** (solicitada) e **Confirmada**; o veterinário vê todos os estados.
    - Ações do veterinário conforme o estado da consulta: **Aceitar** / **Recusar** (quando solicitada), **Iniciar** (quando confirmada, abrindo o preenchimento clínico em `ConsultaFormModal`) e **Excluir** nos estados em que é permitido.
    - Botão **+ Nova consulta** (exclusivo do veterinário) e botão **Ver detalhes** (`ConsultaDetailsModal`), que exibe os dados da consulta e os documentos vinculados em modo somente leitura.
    - Estados de carregamento, lista vazia e mensagem de erro de carregamento.

- **Tela 8: Vacinas do Prontuário (`VaccinesPage` — `/tutor/pets/:petId/vacinas` e `/vet/pacientes/:petId/vacinas`)**:
<img width="2850" height="1468" alt="image" src="https://github.com/user-attachments/assets/6deb4274-f79a-484a-89af-3fd7b61257d8" />
<img width="2872" height="1480" alt="Captura de tela 2026-11-08 145042" src="https://github.com/user-attachments/assets/b6534b96-5aa8-4ad1-9972-23a9b8d84b32" />
<img width="2872" height="1480" alt="Captura de tela 2026-11-08 145042" src="https://github.com/user-attachments/assets/d7fac35d-3d82-4cf2-8300-3ce44588f8d7" />



  - **Objetivo**: Controlar o histórico de vacinação do pet, permitindo ao tutor agendar vacinas futuras e ao veterinário confirmar, aplicar e registrar reforços.
  - **Controles e Recursos**:
    - Lista de vacinas em cards (`VaccineCard`) com tipo, fabricante/lote, data de aplicação (ou data agendada) e próxima dose.
    - Selo (tag) por status — **Agendada**, **Confirmada**, **Reforço**, entre outros — com aviso visual quando o prazo de aplicação expira.
    - Agendamento de vacina futura pelo tutor (formulário enxuto) e registro de vacinação pelo veterinário com os dados clínicos completos.
    - Ações do veterinário: **Confirmar** (agendamento), **Iniciar** (aplicação) e **Registrar reforço**.
    - Botão **Ver detalhes** (`VaccineDetailsModal`), com os dados completos, o histórico de reforços e o formulário de novo reforço (com opção de já agendar o próximo).
    - Botão **+ Nova vacina**, estados de carregamento, lista vazia e mensagem de erro.

- **Tela 9: Documentos do Prontuário (`DocumentsPage` — `/tutor/pets/:petId/documentos` e `/vet/pacientes/:petId/documentos`)**:
 
<img width="2880" height="1480" alt="Captura de tela 2026-11-08 135737" src="https://github.com/user-attachments/assets/09f80bae-5472-42ec-8c81-a1c4196ae530" />
<img width="2880" height="1476" alt="Captura de tela 2026-11-08 135714" src="https://github.com/user-attachments/assets/8ade6537-41ce-4761-927e-6baa6b750f38" />
  - **Objetivo**: Reunir os documentos clínicos do pet (exames, laudos, comprovantes) em um único lugar dentro do prontuário.
  - **Controles e Recursos**:
    - Lista de documentos em cards (`DocumentCard`) com título, tipo, data de upload, autor e indicação de vínculo com uma consulta.
    - Link para **abrir o arquivo** (hospedado externamente) e ação de **excluir** o documento.
    - Botão **+ Novo documento** (`DocumentFormModal`), com título, tipo, URL do arquivo e vínculo opcional a uma consulta.
    - Estados de carregamento, lista vazia e mensagem de erro de carregamento.

## 2.2. Rotas e Estado de Autenticação

A autenticação é centralizada no `AuthContext`, disponibilizado globalmente pelo `AuthProvider`. Após o login, o context mantém os dados do usuário e salva o JWT retornado pelo backend em `localStorage`, na chave `petlife_token`. Assim, o token permanece disponível após a atualização ou reabertura da página.

O componente `AuthHandler`, que envolve as rotas, verifica a sessão na inicialização. Sem token, permite acesso às páginas públicas (início, cadastro, login e recuperação de senha) e redireciona as demais para `/login`. Com token, consulta `/api/users/me` para validar a sessão e recuperar o usuário; se a validação falhar, encerra a sessão removendo o token e redireciona para o login quando a página for privada. Também direciona usuários para a área correspondente ao perfil (tutor ou veterinário) e impede que acessem a área do outro perfil.

O client Axios lê `petlife_token` do `localStorage` e o envia no cabeçalho `Authorization` das requisições. Ao sair, o contexto limpa o estado do usuário e remove o token.

---

# 3. Fluxo de Dados e Integração com Backend

_(Esta seção atende diretamente à rubrica **H35b**)_

## 3.1. Arquitetura de Comunicação Cliente-Servidor

```mermaid
sequenceDiagram
    autonumber
    actor User as Usuário (Tutor/Vet)
    participant Browser as Front-end (React SPA)
    participant Auth as AuthContext (LocalStorage)
    participant Axios as Cliente HTTP (Axios Interceptor)
    participant API as PetLife API (ASP.NET Core)
    participant DB as Banco de Dados (MongoDB)

    %% 1. Autenticação e Emissão de Token
    Note over User, DB: Fluxo 1: Autenticação de Usuário e Inicialização de Sessão
    User->>Browser: Preenche e-mail e senha no formulário (/login)
    Browser->>API: POST /api/users/login { Email, Password }
    API->>DB: Busca usuário e valida hash de senha (BCrypt)
    DB-->>API: Documento do usuário validado
    API->>API: Emite JWT assinado com Claims (id, email, role, crmv)
    API-->>Browser: Resposta 200 OK { token, user }
    Browser->>Auth: login(user, token) -> Grava "petlife_token" no LocalStorage
    Auth-->>Browser: Redireciona para o dashboard conforme o perfil (/tutor ou /vet)

    %% 2. Consumo de Rotas Protegidas com Injeção de JWT
    Note over User, DB: Fluxo 2: Consumo Assíncrono de Rotas Protegidas (Ex: Listagem de Pets/Pacientes)
    Browser->>Axios: Dispara chamada de serviço (ex: listPets / fetchVetPatients)
    Axios->>Auth: Interceptor de request lê "petlife_token" do LocalStorage
    Axios->>API: GET /api/pets (Headers: Authorization: Bearer <token>)
    API->>API: Middleware JWT valida assinatura e permissão do usuário
    API->>DB: Executa consulta filtrada pelo ID do usuário autenticado
    DB-->>API: Retorna coleção de dados
    API-->>Axios: Resposta 200 OK (JSON)
    Axios-->>Browser: Atualiza o estado React e renderiza os componentes
```

## 3.2. Serviços de Chamada à API

A camada de integração de rede da aplicação web é estruturada de forma modular, centralizada e fortemente tipada em TypeScript. A comunicação com o backend ASP.NET Core apoia-se em dois pilares:

### 1. Cliente HTTP Centralizado e Interceptor de Autenticação (`src/api/client.ts`)

Todas as requisições HTTP utilizam uma instância singleton do **Axios**. O cliente define a `baseURL` dinamicamente a partir da variável de ambiente `VITE_API_URL` (com fallback seguro para ambiente de desenvolvimento local em `http://localhost:5210`) e implementa um interceptor de requisição que anexa automaticamente o token JWT armazenado no `localStorage` sob o header `Authorization: Bearer <token>`:

```typescript
import axios from "axios";

// URL base da API do backend com suporte a variáveis de ambiente
export const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:5210";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor de requisição: anexa automaticamente o token JWT em toda chamada protegida
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("petlife_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### 2. Camada de Serviços por Domínio (`src/services/`)

Para desacoplar as telas e componentes visuais das regras de transporte e contratos da API, o projeto organiza as chamadas em módulos de serviços dedicados (`petService.ts`, `vetPatientsService.ts`, `tutorHomeService.ts`, `vetHomeService.ts`, `consultaService.ts`, etc.).

Exemplo prático de serviço assíncrono consumindo o cliente centralizado (`src/services/vetPatientsService.ts`):

```typescript
import api from "../api/client";
import type { Consulta, SharedPet } from "../types";

export interface VetPatientItem {
  id: string;
  name: string;
  species: string;
  breed: string;
  tutor: string;
  ultimaConsulta: string;
  photo?: string;
}

/**
 * Busca os pacientes compartilhados com o veterinário autenticado e consolida a data da última consulta.
 */
export async function fetchVetPatients(): Promise<VetPatientItem[]> {
  const [petsRes, consultasRes] = await Promise.all([
    api.get<SharedPet[]>("/api/pets/shared"),
    api
      .get<Consulta[]>("/api/consultas")
      .catch(() => ({ data: [] as Consulta[] })),
  ]);

  const sharedPets = petsRes.data ?? [];
  const consultas = consultasRes.data ?? [];

  return sharedPets.map((pet) => ({
    id: pet.id,
    name: pet.nome,
    species: pet.especie,
    breed: pet.raca?.trim() || "Não informada",
    tutor: pet.tutor_nome?.trim() || "Tutor não informado",
    ultimaConsulta: findLatestConsultaDate(consultas, pet.id),
    photo: pet.foto_url || undefined,
  }));
}

/**
 * Vincula um novo paciente ao veterinário via código de compartilhamento de 8 caracteres.
 */
export async function redeemPatientShareCode(code: string): Promise<void> {
  const cleanCode = code.trim();
  await api.post("/api/shares/redeemsharecode", JSON.stringify(cleanCode), {
    headers: { "Content-Type": "application/json" },
  });
}
```

### 3. Tratamento Padronizado de Erros da API (`src/utils/apiError.ts`)

As respostas de erro HTTP (ex: 400 Bad Request, 401 Unauthorized, 404 Not Found ou erros de rede) são interceptadas e normalizadas pela função utilitária `getApiErrorMessage(err, fallbackMessage)`, extraindo mensagens retornadas pelo backend (`response.data.message` ou `response.data.error`) para exibição amigável e acessível nas telas ao usuário.

---

# 4. Estratégia e Relatório de Testes Web

_(Esta seção atende diretamente à rubrica **H37c**)_

[Descreva como a qualidade da interface e a resiliência a bugs foram validadas no projeto Web. Indique que ferramentas foram aplicadas para rodar os testes localmente.]

## 4.1. Arquivos de Testes

- **Ferramenta de Asserção de Interface**: `Vitest` + `@testing-library/react` + `@testing-library/user-event`.
- **Comando de Execução**: `npm test -- --run`

### Tabela de Cobertura de Testes Web (Telas Chaves e Componentes de Layout):

| Componente Web / Página          | Tipo de Teste         | Cenário de Teste Validado                                                                                                                                                                                   |   Status da Suíte    |
| :------------------------------- | :-------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------: |
| **`RegisterPage`**               | Integração            | Cadastra usuário e segue para seleção de perfil                                                                                                                                                             | ✔️ Passou (1 teste)  |
| **`LoginPage`**                  | Integração            | Faz login e direciona usuário sem perfil selecionado                                                                                                                                                        | ✔️ Passou (1 teste)  |
| **`RegisterRole`**               | Integração            | Seleciona Tutor e abre a área do tutor                                                                                                                                                                      | ✔️ Passou (1 teste)  |
| **`SearchPage` (Tutor)**         | Integração            | Pesquisa veterinários e atualiza os resultados                                                                                                                                                              | ✔️ Passou (1 teste)  |
| **`ProfilePage`**                | Integração            | Salva dados do perfil do tutor                                                                                                                                                                              | ✔️ Passou (1 teste)  |
| **`TutorHomePage`**              | Unitário / Integração | Renderização de sidebar, saudação personalizada, badge de notificações, card de destaque do pet e feeds de alertas e atualizações                                                                           | ✔️ Passou (6 testes) |
| **`VetHomePage`**                | Unitário / Integração | Exibição de cabeçalho com CRMV, estatística total de pacientes sob cuidados, barra de busca com filtragem dinâmica e listagem de pacientes                                                                  | ✔️ Passou (7 testes) |
| **`VetPatientsPage`**            | Unitário / Integração | Tabela de pacientes com busca por nome/espécie/tutor, link para prontuário, abertura e validação de modal com código de compartilhamento e tratamento de erros                                              | ✔️ Passou (7 testes) |
| **`Sidebar` (Tutor)**            | Unitário              | Navegação completa por links ativos, renderização do avatar/nome do tutor e disparo da rotina de encerramento de sessão (Logout)                                                                            | ✔️ Passou (2 testes) |
| **`VetSidebar` (Veterinário)**   | Unitário              | Links de navegação clínica, dados profissionais (CRMV) e disparo da função de Logout e redirecionamento para login                                                                                          | ✔️ Passou (2 testes) |
| **`ConsultasPage` (Prontuário)** | Unitário / Integração | Listagem de consultas, estado vazio e erro, cadastro pelo veterinário, aceitar/recusar agendamento do tutor e visibilidade de ações e selos de status por papel (tutor x vet)                               | ✔️ Passou (9 testes) |
| **`ConsultaCard`**               | Unitário              | Exibição de tipo, clínica, data e selo de status; ações de aceitar/recusar (SOLICITADA) e iniciar (CONFIRMADA); ocultação do selo e rótulo customizado                                                      | ✔️ Passou (8 testes) |
| **`ConsultaDetailsModal`**       | Unitário              | Exibição dos detalhes da consulta e dos documentos vinculados em modo somente leitura                                                                                                                       | ✔️ Passou (4 testes) |
| **`VaccinesPage` (Prontuário)**  | Unitário / Integração | Listagem de vacinas, estado vazio e erro, agendamento futuro pelo tutor, cadastro pelo veterinário, abertura dos detalhes e botão de registrar reforço                                                      | ✔️ Passou (9 testes) |
| **`VaccineCard`**                | Unitário              | Exibição de tipo, detalhes e datas; selo por status (Agendada/Reforço); disparo das ações Ver detalhes e Registrar reforço                                                                                  | ✔️ Passou (5 testes) |
| **`VaccineFormModal`**           | Unitário / Integração | Agendamento pelo tutor (status AGENDADA) e registro pelo veterinário, validação de campos obrigatórios e abertura/fechamento do modal                                                                       | ✔️ Passou (6 testes) |
| **`DocumentsPage` (Prontuário)** | Unitário / Integração | Listagem de documentos, estado vazio, abertura do modal de novo documento e exclusão da lista                                                                                                               | ✔️ Passou (4 testes) |
| **`DocumentCard`**               | Unitário              | Exibição de título/tipo/data de upload e vínculo com consulta; abertura do arquivo pelo link e disparo da ação de excluir                                                                                   | ✔️ Passou (3 testes) |
| **`TreatmentsPage`**             | Unitário / Integração | Renderização de banner dinâmico com métricas, aplicação de filtros por status (ativos, concluídos, suspensos) e pet, listagem detalhada de tratamentos e abertura de modal para cadastro de nova prescrição | ✔️ Passou (5 testes) |
| **`ReportsPage` (Veterinário)**  | Unitário /Integração  | Exibição de banner customizado da área do veterinário, botões de ação rápida para geração de prontuários avulsos ou estruturados, gerenciamento de modelos salvos e exportação automatizada em PDF          | ✔️ Passou (6 testes) |

---

# 5. Instruções de Implantação e DevOps Web

_(Esta seção atende diretamente à rubrica **H35c**)_

## 5.1. Conteinerização da Aplicação Web

O frontend Web é conteinerizado com um `Dockerfile` **multi-stage**, separando a geração do build estático da entrega em produção:

- **Estágio `build`** (`node:20-alpine`): instala as dependências com `npm ci` e gera o build de produção com `npm run build` (Vite → pasta `dist`). A variável `VITE_API_URL` é recebida como _build arg_ e embutida no bundle nesse momento.
- **Estágio `runtime`** (`nginx:alpine`): copia apenas o `dist` gerado e o serve por um Nginx estático (configurado em `nginx.conf`), expondo a porta `80`. Servir os arquivos estáticos pelo Nginx dá mais performance e mantém a imagem final enxuta (sem Node em produção).

- **Caminho do Dockerfile do Frontend Web**: [src/frontend/petlife-web/Dockerfile](../src/frontend/petlife-web/Dockerfile)
- **Orquestração local**: o serviço `web` do [docker-compose.yml](../docker-compose.yml) sobe o frontend junto da API e do MongoDB, passando `VITE_API_URL` como argumento de build.

---

## 5.2. Infraestrutura de Deploy e Automação de Builds

**Nota:** Não há cobrança de deploy prático na nuvem para esta disciplina; a avaliação consiste na demonstração do plano de implantação/hospedagem e nos testes de interface executados localmente.

- **Automação de build e testes (CI)**: o repositório conta com o workflow [.github/workflows/frontend-ci.yml](../.github/workflows/frontend-ci.yml), que roda no GitHub Actions a cada _push_ e _pull request_ que toquem em `src/frontend/**`. O pipeline executa, em sequência: `npm ci` → **lint** (`npm run lint`) → **build** (`npm run build`) → **testes unitários** (`npm run test:run`, Vitest). Um segundo job executa os **testes E2E** com Playwright e publica o relatório como artefato.
- **Serviço de Hospedagem Planejado**: por se tratar de um build estático (Vite), a publicação se encaixa em serviços de site estático como **GitHub Pages**, **Vercel** ou **Netlify**. A proposta é que o mesmo pipeline que valida o build (acima) gere e publique o `dist` após o merge na `main`.
- **Tratamento de Variáveis e Integração**: o frontend não usa URLs _hardcoded_ — a comunicação com a API distribuída é feita via `VITE_API_URL`, lida em tempo de build. Em desenvolvimento, usa-se o arquivo `.env` (modelo em [.env.example](../src/frontend/petlife-web/.env.example)); em produção/conteiner, o valor é injetado como _build arg_/variável de ambiente (ou _secret_ do CI), apontando para a URL pública do backend sem expor o valor no código-fonte.

---

# 6. Referências Acadêmicas e de Engenharia

[Registre as fontes técnicas, documentação de frameworks (React, Angular) ou livros sobre usabilidade que inspiraram a solução.]

1. **NIELSEN, Jakob**. _Projetando Websites_: Usabilidade Desenvolvido por Jakob Nielsen. Rio de Janeiro: Campus, 2000.
2. **KRUG, Steve**. _Não me faça pensar_: Uma abordagem de bom senso à usabilidade na Web. Rio de Janeiro: Alta Books, 2014.
3. [Adicione referências de documentação oficial de frameworks e CSS utilizados].
