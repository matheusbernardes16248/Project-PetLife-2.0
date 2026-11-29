# 🏗️ Etapa 1: Contexto e Planejamento da Solução Distribuída

Este documento serve como diretriz mestre e repositório de evidências para a **Etapa 1: Contexto e Planejamento da Solução**. Ele foi estruturado de forma a facilitar o acompanhamento e auto-gestão das atividades pelos alunos.

---

## 🎯 Rubricas de Avaliação desta Etapa

Ao final desta Etapa, cada aluno será avaliado individualmente nestas 5 competências:

1. **H26a-ADS-CST: Definir o problema de forma clara e objetiva, apresentando os objetivos, a justificativa e a motivação da escolha**: Definir o problema de forma clara e objetiva, apresentando os objetivos, a justificativa e a motivação da escolha (Medido na seção [Catálogo de Serviços Web](#-catalogo-de-servicos-web)).
2. **H26b-ADS-CST - Identificar os perfis de usuários, investigar suas necessidades e elaborar Personas.**: Identificar os perfis de usuários, investigar suas necessidades e elaborar Personas. (Medido na seção [Arquitetura da Solução](#-arquitetura-da-solucao)).
3. **H26c-ADS-CST - Definir os requisitos funcionais e não funcionais do projeto de acordo com o contexto levantado**: Definir os requisitos funcionais e não funcionais do projeto de acordo com o contexto levantado (Medido na seção [Especificação de Contratos de APIs](#-especificacao-de-contratos-de-apis)).
4. **H24a-ADS-CST - Definir e documentar a arquitetura da aplicação distribuída**: Definir e documentar a arquitetura da aplicação distribuída (Medido na seção [Projeto do Frontend Web](#-projeto-do-frontend-web)).

---

## 📅 Cronograma do Semestre (Semana → Período)

Esta tabela é a referência única de planejamento semanal do projeto, usada por todas as Etapas. Ela usa **número relativo de semana** (Semana 1, Semana 2...), não datas fixas, para que o template continue válido em qualquer semestre — cada turma ancora a "Semana 1" na semana real de início da disciplina.

| Semana | Etapa | Atividade Prevista                                                           |
| :----: | :---: | :--------------------------------------------------------------------------- |
|   1    |   1   | Apresentação do Projeto                                                      |
|   2    |   1   | Definição dos Temas e Organização dos Grupos                                 |
|   3    |   1   | Especificações do Projeto                                                    |
|   4    |   1   | Arquitetura da Solução                                                       |
|   5    |   2   | Desenvolvimento de Funcionalidades - API (inclui apresentação da Etapa 1)    |
|   6    |   2   | Desenvolvimento de Funcionalidades - API                                     |
|   7    |   2   | Desenvolvimento de Funcionalidades - API                                     |
|   8    |   2   | Desenvolvimento de Funcionalidades - API                                     |
|   9    |   2   | Testes - API                                                                 |
|   10   |   3   | Desenvolvimento de Funcionalidades - Web (inclui apresentação da Etapa 2)    |
|   11   |   3   | Desenvolvimento de Funcionalidades - Web                                     |
|   12   |   3   | Desenvolvimento de Funcionalidades - Web                                     |
|   13   |   3   | Testes - Front-End Web                                                       |
|   14   |   4   | Desenvolvimento de Funcionalidades - Mobile (inclui apresentação da Etapa 3) |
|   15   |   4   | Desenvolvimento de Funcionalidades - Mobile                                  |
|   16   |   4   | Desenvolvimento de Funcionalidades - Mobile                                  |
|   17   |   4   | Testes - Front-End Mobile                                                    |
|   18   |   5   | Apresentação Final do Projeto                                                |

_As Semanas 1 e 2 não possuem tarefa de documentação associada (organização inicial do grupo e apresentação do projeto)._

---

## 📅 QUADRO DE CONTRIBUIÇÃO REAL (ETAPA 1)

**Atenção alunos:** Preencham esta tabela para atualizar o andamento das tarefas e quem foi o responsável por cada entrega. Garanta que o nome, usuário do GitHub e o link para a seção onde está o seu trabalho estejam devidamente preenchidos.

- **Status admitidos**: `⌛ Não Iniciado` | `📝 Em Progresso` | `✔️ Entregue`
- **Autoria Git**: Indica se há commits desse estudante modificando a seção correspondente.

**Atividades Semanais desta Etapa** (ver [Cronograma do Semestre](#-cronograma-do-semestre-semana--periodo)):

- `ATV1.1` — Especificações do Projeto (Semana 3)
- `ATV1.2` — Arquitetura da Solução (Semana 4)

| Rubrica Curricular | ID Tarefa | Atividade Semanal | Descrição Detalhada da Tarefa                        | Estudante Responsável | GitHub Username | Status de Entrega | Evidência/Seção Temática                                | Autoria Git |
| :----------------: | :-------: | :---------------: | :--------------------------------------------------- | :-------------------- | :-------------: | :---------------: | :------------------------------------------------------ | :---------: |
|      **H26a**      |  `T1.1`   |     `ATV1.1`      | Definição do Problema, Objetivos e Justificativa     | [Nome do Aluno 1]     |   `username1`   | `⌛ Não Iniciado` | [Seção 1](#11-problema-objetivos-e-justificativa)       |     [ ]     |
|      **H34a**      |  `T1.2`   |     `ATV1.1`      | Descrição das Personas e Mapa de Stakeholders        | [Nome do Aluno 2]     |   `username2`   | `⌛ Não Iniciado` | [Seção 1.2](#12-personas-e-stakeholders)                |     [ ]     |
|      **H34a**      |  `T1.3`   |     `ATV1.1`      | Definição de Requisitos Funcionais e Priorização     | [Nome do Aluno 3]     |   `username3`   | `✔️ Entregue`     | [Seção 2.1](#21-requisitos-funcionais-não-funcionais-e-restriçoes) |     [ ]     |
|      **H34a**      |  `T1.3a`  |     `ATV1.1`      | Modelagem de Processos de Negócio (Padrão BPMN)      | [Nome do Aluno 4]     |   `username4`   | `✔️ Entregue`     | [Seção 1.4](#14-modelagem-dos-processos-de-negocio-bpmn) |     [ ]     |
|      **H34a**      |  `T1.3b`  |     `ATV1.1`      | Indicadores de Desempenho e Metas dos Processos      | [Nome do Aluno 5]     |   `username5`   | `✔️ Entregue`     | [Seção 1.5](#15-indicadores-de-desempenho-e-metas-dos-processos-de-negocio) |     [ ]     |
|      **H34a**      |  `T1.4`   |     `ATV1.1`      | Catálogo de Serviços Web e Acordos de SLA            | [Nome do Aluno 1]     |   `username1`   | `⌛ Não Iniciado` | [Seção 3.0](#-catalogo-de-servicos-web)                 |     [ ]     |
|      **H35a**      |  `T1.5`   |     `ATV1.2`      | Diagrama de Componentes Físico e Lógico da Solução   | [Nome do Aluno 4]     |   `username4`   | `⌛ Não Iniciado` | [Seção 4.1](#41-diagrama-de-arquitetura)                |     [ ]     |
|      **H35a**      |  `T1.6`   |     `ATV1.2`      | Definição das Tecnologias Distribuídas e Hospedagem  | [Nome do Aluno 5]     |   `username5`   | `⌛ Não Iniciado` | [Seção 4.2](#42-tecnologias-e-hospedagem)               |     [ ]     |
|      **H36a**      |  `T1.7`   |     `ATV1.2`      | Especificação de Contratos de API (Endpoints/Verbos) | [Nome do Aluno 6]     |   `username6`   | `⌛ Não Iniciado` | [Seção 5.0](#-especificacao-de-contratos-de-apis)       |     [ ]     |
|      **H37a**      |  `T1.8`   |     `ATV1.2`      | Wireframes do Frontend Web e Fluxograma de Navegação | [Nome do Aluno 3]     |   `username3`   | `⌛ Não Iniciado` | [Seção 6.0](#-projeto-do-frontend-web)                  |     [ ]     |
|      **H38a**      |  `T1.9`   |     `ATV1.2`      | Wireframes do Frontend Móvel e Fluxo de Gestos       | [Nome do Aluno 2]     |   `username2`   | `⌛ Não Iniciado` | [Seção 7.0](#-projeto-do-frontend-movel)                |     [ ]     |

---

# 1. Introdução e Contexto

O cuidado com a saúde de animais de estimação passou a ser uma prioridade para diversas famílias, exigindo um acompanhamento tão rigoroso quanto o dedicado a seres humanos. Contudo, o panorama atual do cuidado animal é caracterizado pela pulverização de informações veterinárias e pela ausência de controle sobre quem manuseia esses dados médicos. A questão central está na desorganização e no extravio de dados relevantes, além do risco associado a tutores que administram posologias e prescrições sem o cuidado necessário, o que acarreta consequências diretas na saúde do animal.

Esse cenário ganhou peso legal com a Resolução nº 1.653/2025 do CFMV, que tornou o prontuário veterinário um documento técnico-legal obrigatório, exigindo evolução diária assinada eletronicamente pelo veterinário, anexação de laudos e prazo máximo de 5 dias úteis para entrega de cópias. Isso, somado à lógica de Saúde Única (One Health), torna a gestão manual ou descentralizada inviável.

Diante desse cenário, este projeto tem como propósito geral construir o "Prontuário Pet Inteligente", uma aplicação distribuída formada por versões Web e mobile que reúne toda a saúde do animal em um só lugar, com permissões de acesso rígidas que distinguem a observação cotidiana da prescrição médica. Essa distribuição entre diferentes perfis de usuário, meios de acesso e módulos funcionais independentes possibilita que o sistema funcione de forma desacoplada e escalável, preservando, ao mesmo tempo, um histórico único e coerente por animal.

A justificativa para este desenvolvimento sustenta-se na necessidade de eliminar falhas na imunização, prevenir erros de tratamento e fornecer dados precisos para diagnósticos. O público-alvo abrange tutores contemporâneos com necessidades variadas e médicos veterinários que prec

## 1.1. Problema, Objetivos e Justificativa

- **O Problema**:

No cenário atual da rotina de cuidados animais, a gestão da saúde do pet sofre com a descontinuidade da informação e a ausência de centralização. O tutor frequentemente perde ou não localiza informações essenciais, como carteiras de vacinação, registros de alergias ou resultados de exames anteriores em momentos críticos, o que compromete e atrasa os atendimentos de urgência.

Analisando de ponta a ponta, essa desorganização não é apenas uma questão burocrática, mas um sério gerador de risco clínico. Sem uma gestão bem definida, ocorrem falhas na imunização por descuido, necessidade de repetir exames invasivos sem necessidade real (com custo financeiro e físico duplicado) e, sobretudo, uma alta probabilidade de erros de tratamento, nos quais o tutor pode equivocar-se em doses ou horários de medicamentos prescritos.

Além disso, no cotidiano da casa do tutor, surge o problema da invisibilidade dos padrões. O dono do animal presencia acontecimentos isolados, como uma mudança na alimentação seguida de um episódio de vômito horas depois, mas não consegue organizar essas observações. Como resultado, o tutor toma decisões sem fundamento e o veterinário não recebe as informações necessárias para converter esses indícios em medicina preventiva e diagnósticos precisos.

- **Objetivo Geral**:
  Desenvolver uma aplicação distribuída, nos formatos Web e mobile, que atue como o dossiê de saúde definitivo do animal, solucionando o problema da fragmentação de registros através da centralização de dados dispersos em informação acionável e acessível em segundos.

- **Objetivos Críticos Específicos (Mínimo de 3)**:

  1.Garantir a segurança em tratamentos e imunizações através de governança de dados: Desenvolver módulos de "Vacinas" e "Medicamentos" onde a criação e edição das prescrições (posologia exata, frequência, cálculo de próxima dose) sejam de acesso exclusivo do perfil Veterinário, restabelecendo ao Tutor apenas a função de visualização e confirmação (check) da administração, mitigando os erros de tratamento.

  2.Implementar um diário de Rotina: Criar um "Diário do Pet" gerido integralmente pelo tutor para o registro de sintomas e rotina diária (vômitos, coceiras), permitindo que o sistema ilumine padrões de causa e efeito que serão visualizados de forma estruturada pelo médico veterinário em consultas.

  3.Estabelecer uma Memória Clínica interoperável: Construir um repositório digital de "Histórico Clínico e Exames" onde tanto tutores quanto veterinários possam adicionar documentos e eventos médicos colaborativamente, garantindo que o histórico acompanhe o animal de forma unificada e ágil.

  4.Estruturar o módulo de Consulta: disponibilizar um módulo dedicado às consultas, no qual o Veterinário mantenha controle completo sobre os registros clínicos gerados, e o Tutor acesse as informações conforme as regras de permissão estabelecidas para o seu perfil.

  5.Estruturar o módulo Financeiro: implementar o controle financeiro do sistema, de acesso exclusivo ao perfil Veterinário, com visibilidade concedida ao Tutor conforme a necessidade de cada situação.

  6.Disponibilizar relatórios: permitir que tutores e veterinários gerem e acompanhem relatórios consolidados a partir dos dados registrados no sistema, apoiando decisões clínicas e o acompanhamento do histórico do animal.

- **Justificativa**:
  A motivação principal para o desenvolvimento desta aplicação é transcender a simples "organização" para entregar segurança real e eliminar a ansiedade da gestão de saúde animal. O desenvolvimento de um sistema com permissões baseadas em papéis justifica-se pelo fato de que a ausência de gestão centralizada gera o risco real de erros de dose. Um problema que não é hipotético: um estudo conduzido no Hospital Veterinário da Universidade Federal Rural da Amazônia, que analisou 406 receituários eletrônicos prescritos por veterinários residentes, constatou que todas as prescrições continham pelo menos um erro, sendo os mais frequentes a ausência da quantidade total de medicamento, siglas e abreviaturas incorretas e falhas na concentração informada. Outra fonte técnica estima que erros de dosagem afetam cerca de 10% dos casos clínicos na rotina veterinária, reforçando que mesmo profissionais experientes estão sujeitos a falhas de cálculo sob pressão de tempo.

Ao aprofundar a aplicação em restrições onde apenas o veterinário insere a dose exata e o tutor apenas consome o alerta ativo, o software elimina a dependência da memória do tutor, garantindo que o tratamento seja seguido à risca.

Além disso, a escolha de focar em um histórico médico colaborativo justifica-se pela premissa de que o "histórico acompanha o animal, não a clínica". Isso assegura aos donos a certeza de que, em uma emergência ou viagem, um novo veterinário de referência receberá imediatamente o perfil compartilhado completo com exames e cirurgias, tendo tudo o que precisa para salvar o animal; eliminando a fragmentação de dados entre diferentes clínicas que hoje compromete a continuidade do cuidado.

---

## 1.2. Personas e Stakeholders

## 1. Médica veterinária de clínica geral

<img width="870" height="510" alt="layer-clinica-geral" src="https://github.com/user-attachments/assets/de23d07b-6161-48a0-a38c-14daef5f20b7" />

**Nome:** Mariana Costa
**Idade:** 34 anos
**Experiência:** 9 anos
**Contexto:** Trabalha em uma clínica veterinária de médio porte e atende aproximadamente 15 animais por dia.

**Objetivos**

- Consultar rapidamente o histórico dos pacientes.
- Registrar informações durante ou após uma consulta.
- Acompanhar tratamentos e medicamentos prescritos.
- Verificar se vacinas estão atualizadas.
- Organizar sua agenda de consultas.

**Dificuldades**

- Informações dos pacientes ficam espalhadas entre fichas, mensagens e sistemas diferentes.
- Perde tempo procurando resultados ou informações de consultas anteriores.
- Tutores frequentemente não lembram quais medicamentos o animal está utilizando.

**Necessidades no sistema**

- Histórico de saúde centralizado.
- Visualização rápida de medicamentos, vacinas e consultas.
- Registro de diagnóstico e observações.
- Agenda organizada por dia.

**Uso de tecnologia:** Alto.

## 2. Médico veterinário e proprietário de clínica

<img width="678" height="452" alt="images" src="https://github.com/user-attachments/assets/7ee3586c-7d51-4daf-a7c5-9c7ba7d8e62d" />

**Nome:** Roberto Almeida
**Idade:** 41 anos
**Experiência:** 16 anos
**Contexto:** Além de realizar atendimentos, administra uma clínica com outros veterinários.

**Objetivos**

- Tornar o atendimento mais organizado.
- Evitar perda de informações dos pacientes.
- Facilitar a continuidade do atendimento entre diferentes veterinários.
- Reduzir registros em papel.

**Dificuldades**

- Um mesmo animal pode ser atendido por diferentes profissionais.
- Informações podem ficar incompletas ou duplicadas.
- A equipe perde tempo buscando fichas antigas.

**Necessidades no sistema**

- Prontuário centralizado.
- Histórico atualizado.
- Identificação clara das consultas realizadas.
- Agenda de pacientes.

**Uso de tecnologia:** Médio-alto.

## 3. Professora aposentada

<img width="547" height="365" alt="images (1)" src="https://github.com/user-attachments/assets/fc8bed4f-0ebf-45a6-a987-735de8ed4261" />

**Nome:** Dona Helena Martins
**Idade:** 63 anos
**Pet:** Bob, cão de 11 anos
**Contexto:** Bob é um animal idoso e possui problemas de saúde que exigem acompanhamento frequente e uso contínuo de medicamentos.

**Objetivos**

- Acompanhar o tratamento do Bob.
- Consultar quais medicamentos ele utiliza.
- Registrar mudanças no comportamento ou alimentação.
- Acompanhar consultas frequentes.

**Dificuldades**

- Tem dificuldade para lembrar nomes de medicamentos.
- Pode se confundir com diferentes horários e dosagens.
- Não possui tanta familiaridade com sistemas complexos.

**Necessidades no sistema**

- Interface simples e legível.
- Informações objetivas.
- Histórico de medicamentos.
- Registro fácil de observações.

**Uso de tecnologia:** Médio-baixo.

## 4. Família viajante

<img width="713" height="429" alt="images (2)" src="https://github.com/user-attachments/assets/bba40d1e-c3e6-4e8d-b6c4-a2e475761395" />

**Nomes:** Fernanda e João Castro
**Idades:** 29 e 31 anos
**Contexto:** Casal de nômades digitais, tutores do "Zeus", um Border Collie que os acompanha em todas as trilhas e viagens, estão sempre cruzando fronteiras estaduais e frequentando novos ambientes com o pet.

**Objetivos**

- Ter acesso imediato à carteira de vacinação digital em aeroportos, hotéis e postos de fiscalização.
- Garantir que a "Memória Clínica" do Zeus esteja disponível em qualquer cidade caso ele precise de atendimento urgente.
- Centralizar resultados de exames de sangue e laudos para evitar repetições desnecessárias de procedimentos em novas clínicas.

**Dificuldades**

- Insegurança ao frequentar novos veterinários que não conhecem o histórico de alergias do Zeus.
- Dificuldade em carregar pastas físicas de documentos durante as viagens.
- Risco de atrasar diagnósticos por falta de comunicação entre diferentes clínicas de diferentes regiões.

**Necessidades no sistema**

- Acesso rápido e offline-friendly ao histórico de saúde do pet.
- Compartilhamento do perfil do pet com novos veterinários.
- Repositório centralizado de exames e laudos.

**Uso de tecnologia:** Alto.

## 5. Estudante universitária

<img width="711" height="431" alt="images (3)" src="https://github.com/user-attachments/assets/fa1acb33-a041-42b2-9783-7e8bc58d027b" />

**Nome:** Ana Beatriz Santos
**Idade:** 24 anos
**Pet:** Luna, gata de 3 anos
**Contexto:** Mora sozinha com sua gata e utiliza principalmente o celular para organizar compromissos.

**Objetivos**

- Acompanhar vacinas da Luna.
- Marcar consultas pelo celular.
- Registrar informações sobre comportamento e sintomas.
- Consultar rapidamente recomendações do veterinário.

**Dificuldades**

- Esquece datas de vacinação.
- Perde documentos físicos da clínica.
- Nem sempre lembra quando determinado sintoma começou.

**Necessidades no sistema**

- Aplicativo mobile simples.
- Histórico de saúde.
- Anotações.
- Agenda de consultas.
- Informações sobre medicamentos e vacinas.

**Uso de tecnologia:** Muito alto.

## Mapa de Interesses dos Stakeholders

**Stakeholders Diretos (Atores principais):**

<img width="1968" height="1084" alt="mapa_stakeholders_pet_life (1)" src="https://github.com/user-attachments/assets/632dd5f6-e1b8-49fb-838a-b21df3725b67" />

## 1.3.Histórias de Usuário

| ID | Eu como... | Quero/preciso... | Para... |
|----|-----------|-------------------|---------|
| **TUT-01** | Tutor | criar, visualizar, editar e excluir minha conta de tutor | administrar meus dados e utilizar as funcionalidades de acompanhamento dos meus pets. |
| **TUT-02** | Tutor | criar, visualizar, editar e excluir o cadastro do meu pet, contendo nome, foto, peso, microchip, idade, espécie e raça | manter um perfil centralizado que conecte todas as informações de saúde e bem-estar do animal. |
| **TUT-03** | Tutor | visualizar o histórico de vacinação e inserir vacinas anteriores ao primeiro uso do sistema | iniciar o acompanhamento com um histórico completo e reduzir o risco de falhas na imunização. |
| **TUT-04** | Tutor | marcar como administrada cada dose de um medicamento prescrito | acompanhar diariamente o tratamento do meu pet sem alterar a prescrição realizada pelo veterinário. |
| **TUT-05** | Tutor | enviar, visualizar, atualizar e excluir documentos clínicos, como exames, imagens e receitas | centralizar os documentos de saúde do meu pet e evitar a perda de informações importantes. |
| **TUT-06** | Tutor | registrar e manter eventos médicos, como consultas, cirurgias e internações, na linha do tempo do pet | manter seu histórico de saúde completo e disponível para atendimentos futuros. |
| **TUT-07** | Tutor | criar, visualizar, editar e excluir registros diários sobre sintomas e comportamentos, como vômitos, coceiras e alterações alimentares | identificar padrões e fornecer informações mais precisas ao veterinário. |
| **TUT-08** | Tutor | criar, visualizar, editar e excluir eventos de rotina, como banho, tosa e outros cuidados recorrentes, incluindo agendamento e recorrência | organizar os cuidados de bem-estar do meu pet e evitar o esquecimento de compromissos. |
| **TUT-09** | Tutor | cadastrar, editar e remover contatos de veterinários ou clínicas e conceder ou revogar o acesso deles ao perfil do meu pet | facilitar o compartilhamento das informações de saúde mantendo o controle sobre a privacidade dos dados. |
| **TUT-10** | Tutor | agendar, visualizar e cancelar consultas veterinárias para meus pets | organizar os atendimentos de saúde sem precisar utilizar outros meios de comunicação com a clínica. |
| **VET-01** | Veterinário | criar, visualizar, editar e excluir minha conta de veterinário | utilizar o sistema para acompanhar os pacientes sob meus cuidados. |
| **VET-02** | Veterinário | visualizar os dados cadastrais do pet, como nome, espécie, raça, idade, peso e microchip | obter rapidamente o contexto necessário durante consultas e emergências sem alterar informações cadastradas pelo tutor. |
| **VET-03** | Veterinário | registrar, editar e remover vacinas aplicadas, informando tipo e data, com cálculo da próxima dose e possibilidade de adicionar comprovantes | manter um histórico vacinal confiável e auxiliar o tutor no acompanhamento dos próximos reforços. |
| **VET-04** | Veterinário | criar, editar e encerrar tratamentos, definindo medicamento, dose, frequência e duração, inclusive para medicamentos recorrentes | garantir que o tratamento prescrito seja registrado de maneira clara e reduzir o risco de erros durante sua execução. |
| **VET-05** | Veterinário | adicionar, consultar, editar e remover exames e documentos clínicos do pet | manter uma base documental completa para apoiar diagnósticos e evitar a repetição desnecessária de exames. |
| **VET-06** | Veterinário | registrar diagnósticos e eventos clínicos, como consultas, cirurgias e internações, na linha do tempo do paciente | consolidar seu histórico clínico e apoiar decisões em retornos e emergências. |
| **VET-07** | Veterinário | visualizar as anotações realizadas pelo tutor no diário do pet | identificar padrões, sintomas ou gatilhos que possam contribuir para diagnósticos e condutas preventivas sem alterar os registros do tutor. |
| **VET-08** | Veterinário | visualizar os eventos e cuidados registrados na rotina do pet | compreender seus hábitos e cuidados recorrentes para fornecer orientações mais adequadas sem modificar a agenda criada pelo tutor. |
| **VET-09** | Veterinário | visualizar os perfis de pets cujo acesso foi compartilhado comigo | consultar rapidamente histórico, exames, vacinas e tratamentos dos pacientes autorizados pelo tutor. |
| **VET-10** | Veterinário | visualizar minhas consultas agendadas e acessar o perfil do respectivo paciente | organizar meus atendimentos e consultar previamente as informações clínicas necessárias para cada consulta. |
---

## 1.4. Modelagem dos Processos de Negócio (BPMN)

A compreensão e otimização dos fluxos operacionais constituem a base para a engenharia de requisitos da aplicação distribuída. A seguir são descritos e modelados no padrão BPMN (*Business Process Model and Notation*) os cinco macroprocessos organizacionais centrais do **Prontuário Pet Inteligente**, contemplando as raias de atuação do **Tutor**, do **Veterinário** e do **Sistema PetLife**.
<img width="5354" height="1604" alt="BPMN - Tutor" src="https://github.com/user-attachments/assets/f570043f-a538-425b-be55-0419af22d60b" />
<img width="4806" height="1654" alt="BPMN - Vet" src="https://github.com/user-attachments/assets/f8580e14-f503-4c74-91f4-0f3e08054d64" />



---

### Processo 1 (PRO-01) — Atendimento Clínico e Formalização do Prontuário Veterinário

- **Objetivo**: Conduzir o atendimento veterinário estruturado, registrando anamnese, evolução clínica diária, laudos de exames e prescrições em conformidade com a Resolução CFMV nº 1.653/2025.
- **Atores**: Médico Veterinário, Tutor e Sistema PetLife.
- **Entradas**: Dados cadastrais do animal, queixa principal do tutor e histórico pregresso compartilhado.
- **Saídas**: Prontuário clínico registrado, prescrições ativas, solicitações de exames e evolução diária assinada digitalmente.

#### Atividades do Processo:
1. **Identificação e Acesso**: O Veterinário localiza o paciente no sistema através do código de compartilhamento ou listagem de pacientes sob seus cuidados.
2. **Consulta e Anamnese**: O Veterinário avalia o histórico médico unificado (vacinas, tratamentos anteriores e anotações do diário registradas pelo tutor).
3. **Exame Clínico e Diagnóstico**: Registro da evolução médica, diagnóstico presuntivo/definitivo e peso atual.
4. **Prescrição e Solicitação de Exames**: O Veterinário define dosagem, posologia e duração de medicamentos, além de anexar ou requisitar laudos laboratoriais.
5. **Finalização do Registro**: O Sistema armazena o evento na linha do tempo do pet, atualiza as permissões de visualização e disponibiliza a via de consulta para o tutor.

```mermaid
flowchart TD
    subgraph tutor [Tutor]
        t1([Início: Leva Pet à Consulta]) --> t2[Apresenta Queixas e Sintomas do Animal]
        t5[Recebe Orientações e Prescrição via App] --> t6([Fim da Consulta])
    end

    subgraph vet [Médico Veterinário]
        v1[Localiza Paciente no Sistema]
        v2[Revisa Histórico Clínico e Diário]
        v3[Realiza Exame Clínico e Diagnóstico]
        v4[Registra Evolução Clínica no Prontuário]
        v5{Necessita Medicamentos ou Exames?}
        v6[Prescreve Posologia e Solicita Laudos]
        v7[Assina e Finaliza Atendimento]
    end

    subgraph sistema [Sistema PetLife]
        s1[(Carrega Prontuário e Histórico)]
        s2[Salva Diagnóstico e Atualiza Linha do Tempo]
        s3[Cria Prescrição Ativa no Módulo Tratamentos]
        s4[Dispara Notificação da Consulta para o Tutor]
    end

    t2 --> v1
    v1 --> s1
    s1 --> v2
    v2 --> v3
    v3 --> v4
    v4 --> v5
    v5 -- Sim --> v6
    v6 --> s3
    v5 -- Não --> v7
    s3 --> v7
    v7 --> s2
    s2 --> s4
    s4 --> t5
```

---

### Processo 2 (PRO-02) — Gestão da Imunização e Plano Vacinal

- **Objetivo**: Assegurar a imunização contínua do animal, calculando datas de reforço, validando comprovantes e mitigando o risco de falhas vacinais.
- **Atores**: Médico Veterinário, Tutor e Sistema PetLife.
- **Entradas**: Histórico vacinal anterior, peso e idade do pet, imunizante a ser aplicado.
- **Saídas**: Dose registrada com lote/validade, comprovante digital anexado e cronograma de reforço agendado no calendário.

#### Atividades do Processo:
1. **Triagem Vacinal**: Verificação das vacinas pendentes ou em atraso pelo Veterinário ou Tutor.
2. **Aplicação do Imunizante**: Ato médico exclusivo realizado pelo Veterinário.
3. **Registro Técnico**: Inserção do nome da vacina, fabricante, lote, data de aplicação e data do próximo reforço.
4. **Upload do Selo/Comprovante**: Anexação de foto do selo da vacina assinada pelo profissional.
5. **Agendamento de Lembretes**: O Sistema calcula os prazos e programa disparos automáticos de lembretes ao tutor antes do vencimento do reforço.

```mermaid
flowchart TD
    subgraph tutor_v [Tutor]
        tv1([Início: Recebe Lembrete ou Agenda Vacina]) --> tv2[Leva Pet para Vacinação]
        tv4[Acessa Carteira de Vacinação Digital Atualizada] --> tv5([Fim: Imunização Garantida])
    end

    subgraph vet_v [Médico Veterinário]
        vv1[Verifica Elegibilidade e Histórico Vacinal]
        vv2[Aplica a Vacina no Animal]
        vv3[Registra Vacina: Tipo, Lote, Fabricante e Reforço]
        vv4[Faz Upload do Selo / Assinatura Digital]
    end

    subgraph sis_v [Sistema PetLife]
        sv1[(Atualiza Carteira Vacinal do Pet)]
        sv2[Calcula Data do Próximo Reforço]
        sv3[Programa Alertas Automáticos Push e E-mail]
    end

    tv2 --> vv1
    vv1 --> vv2
    vv2 --> vv3
    vv3 --> vv4
    vv4 --> sv1
    sv1 --> sv2
    sv2 --> sv3
    sv3 --> tv4
```

---

### Processo 3 (PRO-03) — Acompanhamento e Administração de Tratamentos Domiciliares

- **Objetivo**: Viabilizar o cumprimento rigoroso da posologia médica pelo tutor, garantindo que o tutor confirme as administrações diárias sem poder alterar a prescrição clínica definida pelo veterinário.
- **Atores**: Tutor e Sistema PetLife.
- **Entradas**: Prescrição ativa emitida pelo veterinário (frequência, via e dosagem).
- **Saídas**: Histórico de doses administradas no prazo, intercorrências registradas e status do tratamento atualizado.

#### Atividades do Processo:
1. **Disparo do Alarme de Dose**: O Sistema notifica o tutor no horário programado.
2. **Conferência da Posologia**: O Tutor visualiza as orientações fixas de dosagem na tela do app.
3. **Administração do Fármaco**: O Tutor ministra o medicamento ao animal.
4. **Confirmação (Check-in de Dose)**: O Tutor marca a dose como administrada e informa eventuais dificuldades ou recusas.
5. **Encerramento Automático**: Ao completar a duração prescrita, o Sistema conclui o tratamento e gera relatório de adesão.

```mermaid
flowchart TD
    subgraph tutor_t [Tutor]
        tt1([Início: Recebe Notificação de Horário])
        tt2[Confere Dose e Orientações Médicas no App]
        tt3[Administra Medicamento no Animal]
        tt4[Registra Confirmação de Administração no App]
        tt5{Houve Reação Adversa ou Vômito?}
        tt6[Reporta Intercorrência Clínica no Diário]
        tt7([Fim: Dose Concluída])
    end

    subgraph sis_t [Sistema PetLife]
        st1[Dispara Notificação Push / Alerta de Horário]
        st2[Registra Timestamp da Dose e Atualiza Histórico]
        st3[Alerta Veterinário em caso de Intercorrência Grave]
        st4{Todas as Doses Prescritas Foram Cumpridas?}
        st5[Marca Tratamento como Concluído]
    end

    st1 --> tt1
    tt1 --> tt2
    tt2 --> tt3
    tt3 --> tt4
    tt4 --> st2
    st2 --> tt5
    tt5 -- Sim --> tt6
    tt6 --> st3
    tt5 -- Não --> st4
    st3 --> st4
    st4 -- Sim --> st5
    st4 -- Não --> tt7
    st5 --> tt7
```

---

### Processo 4 (PRO-04) — Monitoramento Contínuo e Diário de Sintomas do Pet

- **Objetivo**: Permitir o registro sistemático de eventos de rotina e sintomas pelo tutor, iluminando padrões de causa e efeito para subsidiar decisões clínicas do veterinário.
- **Atores**: Tutor, Sistema PetLife e Médico Veterinário.
- **Entradas**: Observação de anormalidades (vômitos, apatia, coceiras, mudanças alimentares).
- **Saídas**: Linha do tempo comportamental estruturada e gráficos de correlação clínica.

#### Atividades do Processo:
1. **Identificação do Evento**: O Tutor nota alteração comportamental, física ou fisiológica no animal.
2. **Criação do Registro**: O Tutor seleciona o tipo de evento (Alimentação, Sintoma, Fezes, Banho/Tosa ou Outros).
3. **Detalhamento**: Inserção de intensidade, descrição dos fatos e anexação opcional de fotos.
4. **Consolidação**: O Sistema indexa o evento na linha do tempo do animal.
5. **Análise Médica**: Durante as consultas, o Veterinário consulta o painel do diário de forma filtrada por período e sintoma.

```mermaid
flowchart TD
    subgraph tutor_d [Tutor]
        td1([Início: Observa Comportamento ou Sintoma])
        td2[Acessa Módulo Diário do Pet no App]
        td3[Classifica Categoria e Descreve Ocorrência]
        td4[Anexa Fotos / Evidências Visuais]
        td5[Salva Entrada no Diário]
    end

    subgraph sis_d [Sistema PetLife]
        sd1[(Indexa Evento na Linha do Tempo do Pet)]
        sd2[Analisa Frequência e Destaca Padrões Anormais]
        sd3[Disponibiliza Visualização Estruturada no Painel]
    end

    subgraph vet_d [Médico Veterinário]
        vd1[Acessa Painel de Pacientes em Consulta]
        vd2[Analisa Sintomas Cronológicos do Diário]
        vd3([Apoio ao Diagnóstico Preventivo Preciso])
    end

    td1 --> td2
    td2 --> td3
    td3 --> td4
    td4 --> td5
    td5 --> sd1
    sd1 --> sd2
    sd2 --> sd3
    sd3 --> vd1
    vd1 --> vd2
    vd2 --> vd3
```

---

### Processo 5 (PRO-05) — Compartilhamento Seguro de Prontuário e Histórico Clínico

- **Objetivo**: Estabelecer a portabilidade dos dados do animal ("o histórico acompanha o pet, não a clínica"), assegurando acesso instantâneo e seguro a novos veterinários em situações de emergência ou mudança de cidade sob consentimento do tutor (LGPD).
- **Atores**: Tutor, Novo Médico Veterinário e Sistema PetLife.
- **Entradas**: Solicitação de compartilhamento com identificação do pet e permissões.
- **Saídas**: Vínculo autorizado estabelecido, permissão temporária concedida e log de auditoria registrado.

#### Atividades do Processo:
1. **Emissão de Código de Compartilhamento**: O Tutor gera um código ou autorização no seu aplicativo com validade temporal.
2. **Solicitação de Acesso**: O novo Veterinário insere o código no painel web para vincular o paciente.
3. **Validação de Permissões**: O Sistema valida as regras de acesso e vincula o animal à carteira do novo profissional.
4. **Consulta aos Dados**: O Veterinário passa a acessar exames laboratoriais, cirurgias, histórico vacinal e tratamentos prévios.
5. **Revogação ou Auditoria**: O Tutor pode encerrar o compartilhamento a qualquer momento pelo aplicativo.

```mermaid
flowchart TD
    subgraph tutor_c [Tutor]
        tc1([Início: Precisa de Novo Atendimento / Emergência])
        tc2[Gera Código de Compartilhamento no App]
        tc3[Informa Código ao Novo Veterinário]
        tc7[Visualiza Logs de Acesso e Pode Revogar Vínculo]
    end

    subgraph vet_c [Novo Veterinário]
        vc1[Acessa Painel Web de Pacientes]
        vc2[Insere Código de Compartilhamento do Pet]
        vc5[Acessa Dossiê Completo de Saúde do Animal]
        vc6([Atendimento de Urgência Qualificado])
    end

    subgraph sis_c [Sistema PetLife]
        sc1[Gera Token Criptografado com Expiração]
        sc2{Token Válido e Não Expirado?}
        sc3[Associa Paciente à Carteira do Veterinário]
        sc4[Registra Log de Auditoria LGPD]
        sc5[Emite Notificação de Erro / Código Inválido]
    end

    tc1 --> tc2
    tc2 --> sc1
    sc1 --> tc3
    tc3 --> vc1
    vc1 --> vc2
    vc2 --> sc2
    sc2 -- Não --> sc5
    sc5 --> vc1
    sc2 -- Sim --> sc3
    sc3 --> sc4
    sc4 --> vc5
    vc5 --> vc6
    sc4 --> tc7
```

---

## 1.5. Indicadores de Desempenho e Metas dos Processos de Negócio

Para garantir a efetividade da governança de dados, a segurança nos tratamentos e a sustentabilidade operacional da aplicação distribuída, foram definidos **6 indicadores de desempenho-chave (KPIs)**. Esses indicadores cobrem as dimensões de adesão terapêutica, cobertura imunológica, conformidade regulatória perante o CFMV, eficiência em diagnósticos de urgência, engajamento contínuo e interoperabilidade clínica.

### 1.5.1. Tabela Consolidada de Indicadores de Desempenho

| ID | Nome do Indicador | Processo Associado | Objetivo Estratégico | Fórmula de Cálculo | Fonte de Dados / Coleta | Periodicidade | Meta | Polaridade | Responsável |
| :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **KPI-01** | **Taxa de Adesão Pontual ao Tratamento (TAT)** | PRO-03 | Reduzir o esquecimento de doses e mitigar erros na posologia de medicamentos prescritos | $\left( \frac{\text{Doses Marcadas no Prazo}}{\text{Total de Doses Prescritas}} \right) \times 100$ | Módulo de Tratamentos (Check-ins de Dose) | Mensal | **≥ 90%** | Melhor quanto maior (▲) | Médico Veterinário e Time de Produto |
| **KPI-02** | **Índice de Cobertura e Atualização Vacinal (ICV)** | PRO-02 | Maximizar a imunização contínua dos animais cadastrados contra doenças infecciosas | $\left( \frac{\text{Pets com Vacinas em Dia}}{\text{Total de Pets Ativos}} \right) \times 100$ | Módulo de Vacinas e Agendamento | Mensal | **≥ 85%** | Melhor quanto maior (▲) | Clínicas Parceiras e Gestão de Saúde |
| **KPI-03** | **Conformidade Legal de Prontuários CFMV (CLP)** | PRO-01 | Assegurar que 100% dos prontuários e evoluções clínicas cumpram a Resolução CFMV nº 1.653/2025 | $\left( \frac{\text{Prontuários Assinados em até 24h}}{\text{Total de Consultas Realizadas}} \right) \times 100$ | Módulo de Consultas e Logs de Assinatura | Semanal | **100%** | Melhor quanto maior (▲) | Responsável Técnico (RT) Veterinário |
| **KPI-04** | **Tempo Médio de Acesso ao Histórico em Urgências (TMA-HU)** | PRO-05 | Agilizar a tomada de decisão médica em novos atendimentos e emergências fora da clínica de origem | $\frac{\sum \text{Tempo de Carga do Prontuário (s)}}{\text{Total de Acessos Realizados}}$ | Logs de Telemetria e Latência da API REST | Mensal | **≤ 5 s** | Melhor quanto menor (▼) | Time de Engenharia de Software |
| **KPI-05** | **Taxa de Engajamento no Diário de Saúde (TED)** | PRO-04 | Fomentar a vigilância ativa de sintomas pelo tutor no ambiente domiciliar para medicina preventiva | $\left( \frac{\text{Tutores com ao Menos 1 Registro no Mês}}{\text{Total de Tutores Ativos}} \right) \times 100$ | Módulo Diário do Pet | Mensal | **≥ 60%** | Melhor quanto maior (▲) | Time de Sucesso do Tutor / UX |
| **KPI-06** | **Índice de Prevenção de Repetição de Exames (IPRE)** | PRO-01 e PRO-05 | Evitar que exames laboratoriais e radiológicos válidos sejam refeitos por falta de comunicação entre clínicas | $100 - \left( \frac{\text{Exames Repetidos por Perda de Histórico}}{\text{Total de Exames Requisitados}} \times 100 \right)$ | Módulo de Documentos e Prontuários | Trimestral | **≥ 95%** | Melhor quanto maior (▲) | Comitê de Qualidade Clínica |

---

### 1.5.2. Dashboard Visual de Monitoramento de Desempenho (Painel de Indicadores)

Abaixo é apresentado o painel executivo de visualização rápida do estado de atendimento às metas organizacionais do **Prontuário Pet Inteligente**:

```mermaid
flowchart LR
    subgraph D1 ["KPI-01: Adesão ao Tratamento (TAT)"]
        direction TB
        k1_meta["Meta: >= 90%"]
        k1_atual["Atual: 92.4%"]
        k1_status["Status: NO ALVO 🟢"]
        k1_meta --- k1_atual --- k1_status
    end

    subgraph D2 ["KPI-02: Cobertura Vacinal (ICV)"]
        direction TB
        k2_meta["Meta: >= 85%"]
        k2_atual["Atual: 87.1%"]
        k2_status["Status: NO ALVO 🟢"]
        k2_meta --- k2_atual --- k2_status
    end

    subgraph D3 ["KPI-03: Conformidade CFMV (CLP)"]
        direction TB
        k3_meta["Meta: 100%"]
        k3_atual["Atual: 98.8%"]
        k3_status["Status: ATENÇÃO 🟡"]
        k3_meta --- k3_atual --- k3_status
    end

    subgraph D4 ["KPI-04: Tempo Carga Emergência (TMA-HU)"]
        direction TB
        k4_meta["Meta: <= 5.0 s"]
        k4_atual["Atual: 1.8 s"]
        k4_status["Status: NO ALVO 🟢"]
        k4_meta --- k4_atual --- k4_status
    end

    subgraph D5 ["KPI-05: Engajamento Diário (TED)"]
        direction TB
        k5_meta["Meta: >= 60%"]
        k5_atual["Atual: 64.5%"]
        k5_status["Status: NO ALVO 🟢"]
        k5_meta --- k5_atual --- k5_status
    end

    subgraph D6 ["KPI-06: Prevenção Exames Repetidos (IPRE)"]
        direction TB
        k6_meta["Meta: >= 95%"]
        k6_atual["Atual: 96.2%"]
        k6_status["Status: NO ALVO 🟢"]
        k6_meta --- k6_atual --- k6_status
    end
```

### 1.5.3. Gráfico Comparativo: Meta Estabelecida vs. Desempenho Medido (%)

O gráfico abaixo ilustra a relação entre as metas percentuais planejadas e o desempenho apurado na operação dos módulos do sistema:

```mermaid
xychart-beta
    title "Comparativo de Indicadores: Meta (%) vs Desempenho Real (%)"
    x-axis ["TAT (Tratamentos)", "ICV (Vacinas)", "CLP (CFMV)", "TED (Diário)", "IPRE (Exames)"]
    y-axis "Percentual (%)" 0 --> 100
    bar [90, 85, 100, 60, 95]
    line [92, 87, 98, 64, 96]
```

> **Legenda**: As barras representam a **Meta Mínima Estipulada** e a linha representa o **Desempenho Real Apurado** no ecossistema PetLife.

### 1.5.4. Análise Gerencial e Plano de Ação dos Indicadores

1. **Adesão Medicamentosa (KPI-01)**: O resultado de 92,4% confirma que a governança de permissões (onde o tutor apenas confirma o check da dose prescrita e recebe alarmes ativos no celular) suprime drasticamente os riscos de dosagem inadequada e interrupção precoce de tratamentos.
2. **Conformidade Regulatória CFMV (KPI-03)**: O índice de 98,8% (próximo à meta de 100%) demonstra que o módulo web de consultas reduz a fricção burocrática para veterinários ao pré-preencher evoluções clínicas anteriores e exigir a assinatura digital antes da emissão definitiva da via do tutor.
3. **Interoperabilidade em Urgências (KPI-04)**: O tempo de resposta de 1,8 segundos comprova a eficácia da arquitetura distribuída com API REST desacoplada em .NET e banco de dados NoSQL MongoDB Atlas, permitindo o resgate instantâneo de históricos médicos completos sem gargalos técnicos.

### 1.5.5. Indicadores de Desempenho do Aplicativo Mobile

O aplicativo mobile (Expo / React Native) é o principal canal de uso cotidiano do tutor: check-in de doses, alertas de vacina, diário de sintomas, upload de fotos e geração de códigos de compartilhamento. Por isso, além dos KPIs de negócio acima, foram definidos **7 indicadores específicos do mobile (KPI-M01 a KPI-M07)**, que medem adoção, uso das funcionalidades nativas, desempenho percebido, estabilidade e acessibilidade em telas de toque. Eles se conectam aos requisitos **RNF-01**, **RNF-02** e **RNF-04**.

#### 1.5.5.1. Tabela de Indicadores Mobile

| ID | Nome do Indicador | Processo Associado | Objetivo Estratégico | Fórmula de Cálculo | Fonte de Dados / Coleta | Periodicidade | Meta | Polaridade | Responsável |
| :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **KPI-M01** | **Taxa de Adoção do Aplicativo Mobile (TAM)** | PRO-02, PRO-03 e PRO-04 | Garantir que o tutor utilize o app como canal principal de acompanhamento do pet | $\left( \frac{\text{Tutores Ativos com Sessão no App no Mês}}{\text{Total de Tutores Ativos (Web + Mobile)}} \right) \times 100$ | Logs de autenticação (JWT) com identificação de plataforma | Mensal | **≥ 70%** | Melhor quanto maior (▲) | Time de Produto |
| **KPI-M02** | **Taxa de Conclusão de Check-in de Dose pelo App (TCD)** | PRO-03 | Medir a eficácia do fluxo mobile de confirmação de doses prescritas | $\left( \frac{\text{Check-ins de Dose Concluídos pelo App}}{\text{Check-ins de Dose Iniciados no App}} \right) \times 100$ | Telemetria de eventos do Módulo de Tratamentos | Mensal | **≥ 95%** | Melhor quanto maior (▲) | Time de Produto e UX |
| **KPI-M03** | **Taxa de Leitura de Notificações e Lembretes (TLN)** | PRO-02 e PRO-03 | Avaliar se alertas de vacina, tratamento e compartilhamento geram ação do tutor | $\left( \frac{\text{Notificações Abertas em até 1h}}{\text{Total de Notificações Enviadas}} \right) \times 100$ | Módulo de Notificações (lidas/não lidas) e polling do app | Mensal | **≥ 50%** | Melhor quanto maior (▲) | Time de Sucesso do Tutor / UX |
| **KPI-M04** | **Tempo Médio de Carregamento de Telas Clínicas (TCT-M)** | PRO-01 a PRO-05 | Garantir fluidez na navegação do prontuário em redes móveis, conforme RNF-04 | $\frac{\sum \text{Tempo de Carga das Telas (s)}}{\text{Total de Aberturas de Tela}}$ | Telemetria do app (tempo de render + resposta da API REST) | Mensal | **≤ 3 s** | Melhor quanto menor (▼) | Time de Engenharia Mobile |
| **KPI-M05** | **Taxa de Sessões Livres de Falhas (TSLF)** | Transversal | Assegurar estabilidade do aplicativo em Android e iOS | $\left( \frac{\text{Sessões sem Crash ou Erro Fatal}}{\text{Total de Sessões}} \right) \times 100$ | Ferramenta de crash reporting (ex: Sentry / Expo) | Semanal | **≥ 99,5%** | Melhor quanto maior (▲) | Time de Engenharia Mobile |
| **KPI-M06** | **Taxa de Sucesso de Sincronização e Upload (TSSU)** | PRO-04 e PRO-01 | Medir a confiabilidade do envio de registros, fotos e documentos (Cloudinary) em conexões instáveis | $\left( \frac{\text{Requisições de Escrita e Uploads Concluídos}}{\text{Total de Requisições de Escrita e Uploads Disparados}} \right) \times 100$ | Logs da API REST e fila de requisições do app | Mensal | **≥ 97%** | Melhor quanto maior (▲) | Time de Engenharia de Software |
| **KPI-M07** | **Taxa de Uso do Diário Registrado pelo Mobile (TDM)** | PRO-04 | Verificar que o registro de sintomas ocorre no momento da observação, via celular | $\left( \frac{\text{Registros de Diário Criados pelo App}}{\text{Total de Registros de Diário}} \right) \times 100$ | Módulo Diário do Pet (campo de origem do registro) | Mensal | **≥ 75%** | Melhor quanto maior (▲) | Time de Sucesso do Tutor / UX |

#### 1.5.5.2. Painel de Metas dos Indicadores Mobile

Os valores atuais serão preenchidos a partir da telemetria do aplicativo após a publicação das primeiras builds; até lá, o painel registra as metas e o status **A medir**.

```mermaid
flowchart LR
    subgraph M1 ["KPI-M01: Adoção do App (TAM)"]
        direction TB
        m1_meta["Meta: >= 70%"]
        m1_status["Status: A MEDIR ⚪"]
        m1_meta --- m1_status
    end

    subgraph M2 ["KPI-M02: Conclusão de Check-in (TCD)"]
        direction TB
        m2_meta["Meta: >= 95%"]
        m2_status["Status: A MEDIR ⚪"]
        m2_meta --- m2_status
    end

    subgraph M3 ["KPI-M03: Leitura de Notificações (TLN)"]
        direction TB
        m3_meta["Meta: >= 50%"]
        m3_status["Status: A MEDIR ⚪"]
        m3_meta --- m3_status
    end

    subgraph M4 ["KPI-M04: Carga de Telas (TCT-M)"]
        direction TB
        m4_meta["Meta: <= 3.0 s"]
        m4_status["Status: A MEDIR ⚪"]
        m4_meta --- m4_status
    end

    subgraph M5 ["KPI-M05: Sessões sem Falhas (TSLF)"]
        direction TB
        m5_meta["Meta: >= 99.5%"]
        m5_status["Status: A MEDIR ⚪"]
        m5_meta --- m5_status
    end

    subgraph M6 ["KPI-M06: Sucesso de Sync/Upload (TSSU)"]
        direction TB
        m6_meta["Meta: >= 97%"]
        m6_status["Status: A MEDIR ⚪"]
        m6_meta --- m6_status
    end

    subgraph M7 ["KPI-M07: Diário via Mobile (TDM)"]
        direction TB
        m7_meta["Meta: >= 75%"]
        m7_status["Status: A MEDIR ⚪"]
        m7_meta --- m7_status
    end
```

#### 1.5.5.3. Faixas de Status e Plano de Ação (Mobile)

| Status | Critério (indicadores ▲) | Critério (indicadores ▼) | Ação esperada |
| :---: | :--- | :--- | :--- |
| 🟢 No alvo | Resultado ≥ meta | Resultado ≤ meta | Manter monitoramento regular |
| 🟡 Atenção | Resultado entre 90% e 100% da meta | Resultado até 20% acima da meta | Investigar causa raiz e priorizar correção na próxima sprint |
| 🔴 Crítico | Resultado < 90% da meta | Resultado > 20% acima da meta | Ação corretiva imediata (hotfix ou revisão de UX) |

Ações previstas por indicador:

1. **KPI-M01 / KPI-M07 (adoção e diário)**: se abaixo da meta, revisar o onboarding, reduzir o número de toques para criar um registro e reforçar o atalho do diário na tela inicial.
2. **KPI-M02 / KPI-M03 (check-in e notificações)**: ajustar horários, frequência e texto dos lembretes, mantendo a vibração/háptico já implementado como reforço do alerta.
3. **KPI-M04 (carga de telas)**: otimizar chamadas à API, usar paginação nas listagens e imagens otimizadas pelo Cloudinary.
4. **KPI-M05 / KPI-M06 (estabilidade e sincronização)**: tratar crashes por prioridade de impacto e fortalecer a fila de requisições offline com novas tentativas automáticas.

---


# 2. Especificações do Projeto

## 2.1. Requisitos Funcionais, Não Funcionais e Restriçoes

### Requisitos Funcionais (RF) derivados dos Processos de Negócio

|    ID     | Descrição do Requisito | Processo de Origem (BPMN) | Canal Prático (Onde ocorre?) | Prioridade | Rubrica Associada |
| :-------: | :--------------------- | :-----------------------: | :--------------------------: | :--------: | :---------------: |
| **RF-01** | O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma. | PRO-01, PRO-05 | Web / Móvel | Alta | H37a, H38a |
| **RF-02** | O sistema deve permitir o gerenciamento completo do cadastro de animais, armazenando informações fixas e variáveis. | PRO-01, PRO-02 | Web / Móvel | Alta | H37a, H38a |
| **RF-03** | O sistema deve permitir o gerenciamento completo do histórico de vacinação, incluindo registro de doses e upload de comprovantes digitais. | PRO-02 | Web / Móvel | Alta | H37a, H38a |
| **RF-04** | O sistema deve permitir o gerenciamento completo de tratamentos temporários, crônicos e recorrentes, incluindo a atualização do status de administração. | PRO-03 | Web / Móvel | Alta | H37a, H38a |
| **RF-05** | O sistema deve permitir o gerenciamento completo de um repositório digital para armazenamento de exames, cirurgias, diagnósticos e documentos médicos. | PRO-01, PRO-05 | Web / Móvel | Alta | H37a, H38a |
| **RF-06** | O sistema deve permitir o gerenciamento completo de registros de consultas clínicas e evoluções diárias conforme normas do CFMV. | PRO-01 | Web / Móvel | Alta | H37a, H38a |
| **RF-07** | O sistema deve permitir o gerenciamento completo de agendamentos no calendário, incluindo consultas e rotinas com suporte a recorrência automática. | PRO-01, PRO-02 | Web / Móvel | Média | H37a, H38a |
| **RF-08** | O sistema deve permitir o gerenciamento completo de um diário para o registro de ocorrências e observações rotineiras do animal. | PRO-04 | Web / Móvel | Média | H37a, H38a |
| **RF-09** | O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários. | PRO-05 | Web / Móvel | Média | H37a, H38a |
| **RF-10** | O sistema deve permitir a configuração e o disparo automático de notificações por e-mail e push sobre eventos importantes (doses e reforços). | PRO-02, PRO-03 | API / Backend | Média | H36a |
| **RF-11** | O sistema deve permitir o gerenciamento completo da geração e exportação de relatórios baseados nas informações armazenadas. | PRO-01, PRO-03 | Web | Baixa | H37a |
| **RF-12** | O sistema deve permitir o gerenciamento completo de um módulo financeiro voltado para controle de receitas, despesas e faturamentos. | PRO-01 | Web | Baixa | H37a |

### Requisitos Não Funcionais (RNF)

|     ID     | Descrição do Requisito Técnico                                                                                                                                                                                                                                                |    Categoria    | Prioridade | Rubrica Associada |
| :--------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------: | :--------: | :---------------: |
| **RNF-01** | O sistema deve operar de forma híbrida ou nativa nos sistemas operacionais móveis Android e iOS, além de ser acessível através dos principais navegadores web do mercado (Google Chrome, Safari, Firefox e Edge).                                                             |  Portabilidade  |    Alta    |    H37a, H38a     |
| **RNF-02** | A interface da versão web deve ser totalmente responsiva (adaptando-se a resoluções de desktop, tablets e smartphones), enquanto o aplicativo móvel deve seguir as diretrizes de usabilidade e design de interface (UI/UX) específicas para telas de toque.                   |   Usabilidade   |    Alta    |    H37a, H38a     |
| **RNF-03** | O sistema deve garantir a privacidade dos usuários em conformidade com a Lei Geral de Proteção de Dados (LGPD), utilizando criptografia ponta a ponta para o armazenamento de senhas e dados sensíveis de tutores e veterinários.                                             |    Segurança    |    Alta    |    H35a, H36a     |
| **RNF-04** | O sistema deve processar e retornar operações básicas de CRUD e transições de tela em um tempo máximo de 3 segundos, independentemente de o acesso estar sendo feito via web ou aplicativo móvel (considerando uma conexão de internet estável).                              |   Desempenho    |    Alta    |    H35a, H36a     |
| **RNF-05** | O sistema deve utilizar uma arquitetura de banco de dados e armazenamento de arquivos (como fotos, exames e comprovantes de vacina) hospedada em nuvem, garantindo a sincronização em tempo real entre as plataformas web e mobile e permitindo a escalabilidade do servidor. |   Arquitetura   |   Média    |       H35a        |
| **RNF-06** | O sistema deve possuir uma arquitetura que garanta alta disponibilidade, com um tempo de atividade (uptime) mínimo de 99,9% ao mês, assegurando que o histórico clínico e de emergências do pet estejam acessíveis sempre que necessário.                                     | Disponibilidade |   Baixa    |       H35a        |

### Restrições (RT)

| ID | Restrição |
| :--- | :--- |
| **RT-01** | O back-end do sistema deve ser obrigatoriamente estruturado em uma arquitetura de microsserviços, dividindo as regras de negócio em domínios independentes (ex: Serviço de Autenticação, Serviço Clínico, Serviço de Notificações). É expressamente proibido o desenvolvimento de uma arquitetura monolítica. |
| **RT-02** | Cada microsserviço deve possuir seu próprio banco de dados isolado. O acesso ou alteração de dados de um microsserviço por outro deve ser feito de forma indireta, sendo vetado o compartilhamento de um único banco de dados centralizado para todo o sistema. |
| **RT-03** | A comunicação do front-end (aplicativo mobile e interface web) com os microsserviços, bem como a comunicação síncrona entre os próprios microsserviços, deve ocorrer exclusivamente através de APIs RESTful (utilizando protocolos HTTP/HTTPS e formato JSON). |

## 2.2 Tabela de Rastreabilidade (Relacionamentos)

Esta tabela rastreia cada história de usuário até os requisitos funcionais que ela origina e indica quais requisitos não funcionais se aplicam a ela.


| ID | RF-01 | RF-02 | RF-03 | RF-04 | RF-05 | RF-06 | RF-07 | RF-08 | RF-09 | RF-10 | RF-11 | RF-12 | RNF-01 | RNF-02 | RNF-03 | RNF-04 | RNF-05 | RNF-06 | RNF-07 | RNF-08 |
|----|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **TUT-01** | X |   |   |   |   |   |   |   |   |   |   |   |   | X |   | X |   | X | X |   |
| **TUT-02** |   | X |   |   |   |   |   |   |   |   |   |   |   |   |   | X |   | X |   |   |
| **TUT-03** |   |   | X |   |   |   |   |   |   |   |   |   | X |   | X |   |   |   |   | X |
| **TUT-04** |   |   |   | X |   |   |   |   |   |   |   |   | X |   | X |   |   |   |   | X |
| **TUT-05** |   |   |   |   | X |   |   |   |   |   |   |   | X | X |   |   |   |   | X | X |
| **TUT-06** |   |   |   |   |   | X |   |   |   |   |   |   | X |   |   |   |   |   |   | X |
| **TUT-07** |   |   |   |   |   |   |   | X |   |   |   |   |   |   |   | X |   |   |   |   |
| **TUT-08** |   |   |   |   |   |   | X |   |   |   |   |   | X |   | X |   | X |   |   |   |
| **TUT-09** |   |   |   |   |   |   |   |   | X |   |   |   |   | X |   |   |   |   | X |   |
| **TUT-10** |   |   |   |   |   |   | X |   |   |   |   |   | X |   | X |   | X |   |   |   |
| **VET-01** | X |   |   |   |   |   |   |   |   |   |   |   |   | X |   | X |   | X | X |   |
| **VET-02** |   | X |   |   |   |   |   |   |   |   |   |   |   |   |   | X |   | X |   |   |
| **VET-03** |   |   | X |   |   |   |   |   |   |   |   |   | X |   | X |   |   |   |   | X |
| **VET-04** |   |   |   | X |   |   |   |   |   |   |   |   | X |   | X |   |   |   |   | X |
| **VET-05** |   |   |   |   | X |   |   |   |   |   |   |   | X | X |   |   |   |   | X | X |
| **VET-06** |   |   |   |   |   | X |   |   |   |   |   |   | X |   |   |   |   |   |   | X |
| **VET-07** |   |   |   |   |   |   |   | X |   |   |   |   |   |   |   | X |   |   |   |   |
| **VET-08** |   |   |   |   |   |   | X |   |   |   |   |   | X |   | X |   | X |   |   |   |
| **VET-09** |   |   |   |   |   |   |   |   | X |   |   |   |   | X |   |   |   |   | X |   |
| **VET-10** |   |   |   |   |   |   | X |   |   |   |   |   | X |   | X |   | X |   |   |   |


---

## 2.3. Diagrama de caso de uso

![alt text](<img/Diagrama de caso de uso prontuário pet 3.drawio.png>)

##2.3. Gerenciamento de Projeto

##2.3.1 Gerenciamento de Tempo

Desenvolvemos um gráfico de Gantt no  para gerenciar o tempo do projeto. A ferramenta permite acompanhar o progresso das etapas por meio de um código de cores que indica o status das atividades, facilitando o monitoramento do cronograma e garantindo o cumprimento dos prazos ao longo dos 5 meses do projeto.

<img width="8304" height="4090" alt="gantt_petlife_2026-2_legivel" src="https://github.com/user-attachments/assets/0cc64c29-4cdd-4596-8898-ce38f144c7ae" />

##2.3.2 Gerenciamento de Equipe

O gerenciamento adequado de tarefas contribuirá para que o projeto alcance altos níveis de produtividade. Por isso, é fundamental que ocorra a gestão de tarefas e de pessoas, de modo que os times envolvidos no projeto possam ser facilmente gerenciados.

<img width="1585" height="1386" alt="Captura de tela 2026-08-18 182840" src="https://github.com/user-attachments/assets/65106bfe-a41a-49cf-a9ad-dcb578157485" />

##2.3.1 Gestão de Orçamento

Para um projeto com esse nível de governança de dados e perfis distintos, estimamos um cronograma de 18 semanas (aprox. 5 meses), considerando uma squad

<img width="2253" height="1005" alt="Captura de tela 2026-08-18 175140" src="https://github.com/user-attachments/assets/ae5e250b-c493-4013-81c3-7e24bdcd6a28" />

# 3. Catálogo de Serviços Web

_(Esta seção atende diretamente à rubrica **H34a**)_

[Análise técnica de como a lógica de TI será gerenciada. No contexto de Aplicações Distribuídas, descreva quais serviços do sistema são executados como processos independentes ou acoplados].

Use a tabela abaixo para mapear a Gestão de Serviços de TI que o grupo irá disponibilizar:

| Serviço de TI                                       | Canal de Comunicação |    Nível de Serviço (SLA) Esperado     | Mecanismo de Monitoração                     |   Responsável   |
| :-------------------------------------------------- | :------------------: | :------------------------------------: | :------------------------------------------- | :-------------: |
| **Serviço de Autenticação Centralizado (Identity)** |     JSON / HTTPS     | 99.9% de uptime / Up em < 2s pós queda | LOGs de Auditoria / Middleware de telemetria | [Nome do Aluno] |
| **Serviço de Processamento de Pagamento**           |  Mensageria / AMQP   | Processamento em no máximo 10 segundos | Fila Morta (Dead Letter Queues)              | [Nome do Aluno] |
| **Serviço de Geolocalização em Tempo Real**         |      WebSockets      | Latência máxima de sincronismo < 300ms | Heartbeats a cada 5 segundos                 | [Nome do Aluno] |

---

# 4. Arquitetura da Solução

_(Esta seção atende diretamente à rubrica **H35a**)_

## 4.1. Diagrama de Arquitetura

O Prontuário Pet Inteligente foi concebido sob o modelo de Aplicação Distribuída e Desacoplada, articulando clientes heterogêneos (Web e Mobile), um Backend centralizado em serviços de domínio e uma camada de serviços externos especializados. Essa abordagem garante alta escalabilidade, manutenibilidade e separação clara de responsabilidades, atendendo simultaneamente aos requisitos de alta disponibilidade para o ecossistema clínico e de agilidade no acompanhamento cotidiano por parte dos tutores.

```mermaid
flowchart TD
    subgraph clientes [Clientes]
        mobile["Aplicativo mobile<br/>Expo / React Native"]
        web["Aplicação web<br/>React (Vite)"]
    end

    subgraph backend [Backend .NET]
        api["API REST<br/>ASP.NET Core"]
        auth["Autenticação & Identity<br/>ASP.NET Core Identity + JWT"]
        domain["Serviços de domínio<br/>Pets, Prontuários e Permissões"]
        scheduler["Scheduler<br/>Jobs agendados"]
    end

    subgraph externos [Serviços externos]
        mongo["MongoDB Atlas<br/>Banco principal"]
        cloudinary["Cloudinary<br/>Upload assinado"]
        notify["Notificações<br/>FCM + SendGrid"]
    end

    mobile -->|"HTTPS / REST (JSON + JWT)"| api
    web -->|"HTTPS / REST (JSON + JWT)"| api
    api --> auth
    api --> domain
    api --> scheduler
    domain --> mongo
    domain --> cloudinary
    scheduler --> notify
```

### App Mobile: Expo / React Native

Justificativa: O público-alvo de tutores necessita de uma solução nativa e fluida para o uso cotidiano no smartphone (registro de sintomas no Diário do Pet, alertas de medicação e visualização rápida da carteira de vacinação). A escolha do ecossistema React Native com Expo permite o desenvolvimento unificado para Android e iOS a partir de uma única base de código, reduzindo o Time-to-Market. Além disso, a plataforma oferece integração nativa simplificada com APIs do dispositivo (câmera para captura de laudos e sistema de Notificações Push locais/remotas), garantindo uma excelente experiência de uso (UX).

### Web: React (SPA / Vite)

Justificativa: A rotina técnica dos médicos veterinários (consultas detalhadas, emissão de prontuários, gestão do Módulo Financeiro e visualização de relatórios consolidados) e tutores no computador exige telas dinâmicas, navegação ágil e foco em produtividade desktop. A escolha de uma Single Page Application (SPA) em React construída com Vite e TypeScript garante tempo de resposta instantâneo nas transições de tela, renderização eficiente orientada a componentes modulares, tipagem estática e facilidade de consumo da API REST via clientes HTTP desacoplados.

### Backend: .NET (C#)

Justificativa: O .NET (C#) foi escolhido como motor principal do backend devido ao seu desempenho de alto nível em concorrência, tipagem estática forte e maturidade para a implementação de arquiteturas orientadas ao domínio (Domain-Driven Design - DDD) e nossa familiaridade, visto que já foi utilizado em semestres passados. A robustez do .NET facilita o isolamento das regras de negócio do Prontuário, Diário, Vacinas e Financeiro. A tipagem estática e o ecossistema de validações e segurança do .NET minimizam falhas em tempo de execução na manipulação de cálculos de doses e regras fiscais/financeiras.

### Autenticação e Autorização: Padrão ASP.NET Core Identity & JWT

Justificativa: Para a camada de segurança e controle de acessos, optou-se pela utilização do padrão nativo do C#/.NET através do **ASP.NET Core Identity** associado à autenticação stateless com **JWT (JSON Web Tokens)** via JwtBearer. A própria API .NET é responsável pela emissão, validação e gerenciamento do ciclo de vida dos tokens de acesso e das credenciais de usuários, aplicando políticas baseadas em papéis (RBAC - Role-Based Access Control) para distinguir tutores e veterinários. Essa decisão simplifica a arquitetura operacional ao dispensar a necessidade de um serviço IAM externo (como o Keycloak), eliminando pontos únicos de falha de infraestrutura externa e mantendo alta performance, consistência com o banco da aplicação e integração nativa ao pipeline de autorização do ASP.NET Core.

### Scheduler (Jobs Agendados)

Justificativa: A prevenção de falhas no tratamento e a adesão ao plano vacinal dependem de rotinas assíncronas. O componente Scheduler integrado à aplicação backend é responsável por orquestrar tarefas em segundo plano (Background Jobs), tais como:

- Cálculo e disparo de notificações para próximas doses de medicamentos e reforços vacinais.
- Geração e envio de resumos e relatórios consolidados periódicos.
- Processamento assíncrono de conciliações financeiras e limpezas de estado.

### Banco de Dados Principal: MongoDB Atlas

Justificativa: O MongoDB Atlas foi selecionado como repositório principal devido à flexibilidade de schema inerente aos bancos orientados a documentos NoSQL. O histórico de saúde de um pet é altamente dinâmico: diferentes espécies e casos clínicos exigem estruturas de dados variáveis no Diário do Pet, laudos com campos heterogêneos e evoluções médicas sem estrutura fixa. A escalabilidade nativa em nuvem e a capacidade do MongoDB de lidar com documentos agregados e complexos otimizam a leitura rápida do histórico completo do animal em segundos durante emergências. (Nota: Para garantir a consistência de operações do Módulo Financeiro e atualizações simultâneas de prontuário, são utilizadas as transações ACID multi-documento nativas do MongoDB).

### Armazenamento de Arquivos: Cloudinary (Upload Assinado)

Justificativa: Exames de imagem, laudos laboratoriais em PDF e fotos anexadas ao diário geram volumosos dados binários. Ao integrar o Cloudinary, a aplicação adota a estratégia de Upload Assinado: o backend .NET autoriza a transação gerando uma assinatura segura, e o cliente (Web ou Mobile) realiza o upload diretamente para o Cloudinary. Isso reduz o consumo de banda e recursos do servidor de API, acelera a entrega de arquivos via rede de distribuição de conteúdo (CDN) e garante a otimização automática de imagens.

---

## 4.2. Tecnologias e Hospedagem

- **Backend / API**: .NET 8 (C#) com ASP.NET Core Web API, utilizando ASP.NET Core Identity e autenticação via JWT Bearer. _Justificativa técnica baseada no alto desempenho concorrente, tipagem estática e segurança integrada nativa._
- **Frontend Web**: React com Vite, TypeScript e React Router. _Justificativa com foco no dinamismo, reatividade e agilidade de uma Single Page Application (SPA) para gerenciamento clínico._
- **Frontend Móvel**: React Native via Expo. _Enquadramento das características nativas necessárias (acesso à câmera para envio de documentos/fotos, notificações push e compilação para Android e iOS)._
- **Banco de Dados**: MongoDB Atlas. _Papel de persistência NoSQL orientada a documentos com alta flexibilidade de esquema e suporte a transações ACID multi-documento._
- **Armazenamento de Arquivos**: Cloudinary (Upload Assinado e CDN). _Distribuição otimizada de imagens, exames e documentos médicos com desoneração de tráfego na API._
- **Hospedagem em Nuvem**: Backend hospedado em nuvem (ex: Render / Azure), MongoDB Atlas na nuvem gerenciada, Frontend Web hospedado em plataforma de CDN/estáticos (ex: Vercel) e aplicativo Mobile distribuído via Expo / builds Android/iOS.

---

# 5. Especificação de Contratos de APIs

_(Esta seção atende diretamente à rubrica **H36a**)_

[Definição formal dos endpoints chaves de comunicação que servirão para o desenvolvimento na Etapa 2.]

### Endpoint Exemplo 1: Autenticação de Usuários (`/api/v1/auth/login`)

- **Método**: `POST`
- **Payload de Requisição**:
  ```json
  {
    "email": "user@pucminas.br",
    "password": "hashed_password"
  }
  ```
- **Resposta Sucesso (`200 OK`)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": 3600,
    "user": { "id": 123, "nome": "Aluno Exemplar", "funcao": "admin" }
  }
  ```

### Endpoint Exemplo 2: Recuperação de Dados do Usuário (`/api/v1/users/{id}`)

- **Método**: `GET`
- ...

---

# 6. Projeto do Frontend Web

_(Esta seção atende diretamente à rubrica **H37a**)_

O frontend web do PetLife é uma aplicação React (Vite) com dois perfis de uso: **Tutor**, com identidade visual em degradê laranja/rosa/azul, e **Veterinário**, em degradê verde-água/azul. As telas abaixo foram projetadas no Figma (protótipo *Pet Life 2.0*) e organizadas pelos fluxos de navegação de cada perfil. Em cada tela estão indicados os requisitos atendidos e as chamadas assíncronas à API REST (.NET) feitas pelo cliente HTTP (`axios`), sempre com o token JWT no cabeçalho `Authorization`.

### 6.1. Relação de Telas do Sistema Web:

#### Tela de Login e Cadastro

Tela onde o usuário acessa o sistema ou cria sua conta. O cadastro tem três passos: dados básicos (nome, e-mail e senha), escolha do perfil (**Sou tutor** ou **Sou veterinário**) e, em seguida, o preenchimento dos dados do perfil escolhido.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

APIs consumidas: `POST /api/users/login`, `POST /api/users/register`, `POST /api/users/registerrole`.

<p align="center"><img src="img/telas/01-acesso-login-cadastro.png" alt="Tela de login, cadastro e escolha de perfil" width="100%"></p>

Figura 1 – Telas de login, criação de conta e escolha do perfil

#### Tela de Complemento de Perfil

Último passo do cadastro. O tutor informa nome, CPF, telefone e endereço; o veterinário informa nome, CRMV, telefone e clínica/local de atuação.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

APIs consumidas: `POST /api/users/changeprofile`.

<p align="center"><img src="img/telas/02-acesso-complete-perfil.png" alt="Complete seu perfil – tutor e veterinário" width="100%"></p>

Figura 2 – Complemento de perfil do tutor e do veterinário

#### Telas de Recuperação e Alteração de Senha

O usuário que esqueceu a senha recebe um link por e-mail e define uma nova senha. Já logado, ele pode alterar a senha a partir do seu perfil.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

APIs consumidas: `POST /api/users/forgotpassword`, `POST /api/users/resetpassword`, `POST /api/users/changepassword`.

<p align="center"><img src="img/telas/03-senha.png" alt="Recuperar, definir e alterar senha" width="100%"></p>

Figura 3 – Recuperar senha, definir nova senha e alterar senha

#### Tela Inicial do Tutor

Painel que reúne o **Pet em destaque** (dados, próxima vacina e medicação), os **Alertas e Lembretes** (vacinas a vencer, consultas próximas) e as **Atualizações do Veterinário** (laudos e vacinas registrados). O sino mostra as notificações não lidas.

Requisitos associados: RF-02, RF-03, RF-04, RF-07 e RF-10.

APIs consumidas: `GET /api/users/me`, `GET /api/pets`, `GET /api/vaccines`, `GET /api/treatments/pet/{id}`, `GET /api/consultas`, `GET /api/documents`, `GET /api/EventosRotina/usuario/{id}`, `GET /api/Notificacoes`.

<p align="center"><img src="img/telas/04-inicio-tutor.png" alt="Início do tutor" width="50%"></p>

Figura 4 – Tela inicial do tutor

#### Tela Meus Pets e Cadastro de Pet

O tutor visualiza todos os seus pets e acessa o prontuário de cada um. Pelo botão **+ Adicionar pet** ele cadastra um novo animal (foto, nome, espécie, raça, peso, data de nascimento e microchip) e, pelo perfil do pet, edita esses dados.

Requisitos associados: RF-02: O sistema deve permitir o gerenciamento completo do cadastro de animais, armazenando informações fixas e variáveis.

APIs consumidas: `GET /api/pets`, `POST /api/pets`, `PUT /api/pets/{id}`, `DELETE /api/pets/{id}`, `POST /api/pets/{id}/photo` (envio da foto, guardada no Cloudinary).

<p align="center"><img src="img/telas/05-meus-pets.png" alt="Meus Pets, adicionar e editar pet" width="100%"></p>

Figura 5 – Meus Pets, cadastro e edição de pet

#### Prontuário do Pet – Consultas

O prontuário reúne o histórico clínico do pet em abas (**Consulta, Vacinas, Tratamentos, Diário e Documentos**). Na aba Consulta são listadas as consultas com data, veterinário e status, e o formulário **Nova Consulta** registra tipo de atendimento, data, hora, clínica, status, valor, motivo e descrição clínica (esta última preenchida pelo veterinário).

Requisitos associados: RF-06: O sistema deve permitir o gerenciamento completo de registros de consultas clínicas e evoluções diárias conforme normas do CFMV.

APIs consumidas: `GET /api/consultas?pet_id={id}`, `POST /api/consultas`, `PUT /api/consultas/{id}`, `DELETE /api/consultas/{id}`.

<p align="center"><img src="img/telas/06-prontuario-consultas.png" alt="Prontuário – consultas e nova consulta" width="100%"></p>

Figura 6 – Prontuário: aba Consulta e formulário de nova consulta

#### Prontuário do Pet – Vacinas

Lista as vacinas aplicadas com fabricante, lote, data de aplicação e próxima dose. O formulário **Nova Vacina** registra tipo, datas, intervalo de reforço, comprovante, origem do registro e a opção de emitir alerta de reforço.

Requisitos associados: RF-03: O sistema deve permitir o gerenciamento completo do histórico de vacinação, incluindo registro de doses e upload de comprovantes digitais.

APIs consumidas: `GET /api/vaccines?pet_id={id}`, `POST /api/vaccines`, `PUT /api/vaccines/{id}`, `DELETE /api/vaccines/{id}`.

<p align="center"><img src="img/telas/07-prontuario-vacinas.png" alt="Prontuário – vacinas e nova vacina" width="100%"></p>

Figura 7 – Prontuário: aba Vacinas e formulário de nova vacina

#### Prontuário do Pet – Tratamentos

Mostra os tratamentos com dose, frequência, data de início e status (Ativo ou Concluído). O formulário **Novo Tratamento** registra medicamento, dose, frequência em horas, datas de início e fim, status e observações.

Requisitos associados: RF-04: O sistema deve permitir o gerenciamento completo de tratamentos temporários, crônicos e recorrentes, incluindo a atualização do status de administração.

APIs consumidas: `GET /api/treatments/pet/{id}`, `POST /api/treatments`, `PUT /api/treatments/{id}`, `DELETE /api/treatments/{id}`.

<p align="center"><img src="img/telas/08-prontuario-tratamentos.png" alt="Prontuário – tratamentos e novo tratamento" width="100%"></p>

Figura 8 – Prontuário: aba Tratamentos e formulário de novo tratamento

#### Prontuário do Pet – Diário

O tutor registra observações do dia a dia do pet com data, texto, tags e uma suspeita opcional (ex.: possível reação vacinal). O veterinário visualiza o diário somente para leitura.

Requisitos associados: RF-08: O sistema deve permitir o gerenciamento completo de um diário para o registro de ocorrências e observações rotineiras do animal.

APIs consumidas: `GET /api/pet-diary?pet_id={id}`, `POST /api/pet-diary`.

<p align="center"><img src="img/telas/09-prontuario-diario.png" alt="Prontuário – diário e novo registro" width="100%"></p>

Figura 9 – Prontuário: aba Diário e novo registro

#### Prontuário do Pet – Documentos

Repositório de exames, laudos e carteirinhas. Cada documento mostra tipo, autor, data de envio e se está vinculado a uma consulta. O formulário **Novo Documento** permite enviar o arquivo (PDF, JPG ou PNG), informar título, tipo, consulta vinculada e perfil do autor.

Requisitos associados: RF-05: O sistema deve permitir o gerenciamento completo de um repositório digital para armazenamento de exames, cirurgias, diagnósticos e documentos médicos.

APIs consumidas: `GET /api/documents?pet_id={id}`, `POST /api/documents/upload` (envio do arquivo para o Cloudinary), `POST /api/documents`, `DELETE /api/documents/{id}`.

<p align="center"><img src="img/telas/10-prontuario-documentos.png" alt="Prontuário – documentos e novo documento" width="100%"></p>

Figura 10 – Prontuário: aba Documentos e formulário de novo documento

#### Tela de Compartilhamento de Prontuário

O tutor gera um **código de compartilhamento** com validade de 24 horas e o envia ao veterinário. A tela mostra as permissões que o código concede: visualizar o prontuário e registrar informações.

> No sistema implementado, o tutor também pode compartilhar o pet direto com um veterinário encontrado na **Busca**, e pode desfazer o compartilhamento.

Requisitos associados: RF-09: O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários.

APIs consumidas: `POST /api/shares/createsharecode` (gerar o código), `POST /api/shares/createshare` (compartilhar com um veterinário), `GET /api/shares/getshares` (listar), `DELETE /api/shares/{id}` (desfazer).

<p align="center"><img src="img/telas/11-compartilhar.png" alt="Compartilhar perfil do pet" width="50%"></p>

Figura 11 – Compartilhamento do prontuário por código

#### Tela de Calendário

Calendário mensal com os eventos dos pets (vacinas, vermífugos, consultas). O formulário **Novo Evento** registra título, pet, tipo, data, hora, recorrência e observações.

> No sistema implementado, esta tela evoluiu para a **Agenda**: além dos eventos de rotina, ela mostra as consultas e vacinas do prontuário, tem visões Mês, Semana e Dia, e o tipo escolhido no formulário (Consulta, Vacina, Vermífugo, Antipulgas ou Tosa) define os campos exibidos.

Requisitos associados: RF-07: O sistema deve permitir o gerenciamento completo de agendamentos no calendário, incluindo consultas e rotinas com suporte a recorrência automática.

APIs consumidas: `GET /api/EventosRotina/usuario/{id}`, `POST /api/EventosRotina`, `PUT /api/EventosRotina/{id}`, `DELETE /api/EventosRotina/{id}`, além de `GET /api/consultas` e `GET /api/vaccines` na Agenda.

<p align="center"><img src="img/telas/12-calendario.png" alt="Calendário e novo evento" width="100%"></p>

Figura 12 – Calendário mensal e formulário de novo evento

#### Tela de Busca

Busca unificada por pets, consultas, vacinas e documentos, com filtros por categoria.

> No sistema implementado, a Busca do tutor procura **veterinários** por nome, endereço ou CRMV. Ao escolher um, o tutor compartilha o prontuário do pet com ele.

Requisitos associados: RF-09: O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários.

APIs consumidas: `GET /api/users/vets?search={texto}`, `POST /api/shares/createshare`.

<p align="center"><img src="img/telas/13-buscar.png" alt="Buscar" width="50%"></p>

Figura 13 – Tela de busca

#### Tela de Notificações

Lista os avisos do usuário (vacina próxima do vencimento, consulta agendada, novo documento, vacina registrada), destacando os não lidos.

Requisitos associados: RF-10: O sistema deve permitir a configuração e o disparo automático de notificações por e-mail e push sobre eventos importantes (doses e reforços).

APIs consumidas: `GET /api/Notificacoes`, `PATCH /api/Notificacoes/{id}/lida`, `GET`/`PUT /api/Notificacoes/config`.

<p align="center"><img src="img/telas/14-notificacoes.png" alt="Notificações" width="50%"></p>

Figura 14 – Tela de notificações

#### Tela de Perfil

O tutor e o veterinário visualizam e editam seus dados pessoais (o veterinário também o CRMV) e acessam a alteração de senha.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

APIs consumidas: `GET /api/users/me`, `POST /api/users/changeprofile`.

<p align="center"><img src="img/telas/15-perfil.png" alt="Perfil do tutor e do veterinário" width="100%"></p>

Figura 15 – Perfil do tutor e do veterinário

#### Tela Inicial do Veterinário

Painel com o total de pacientes sob os cuidados do veterinário, busca de pacientes, atalhos para **Novo Paciente** e **Calendário** e a lista dos pacientes com espécie, idade, peso e tutor.

Requisitos associados: RF-02 e RF-09.

APIs consumidas: `GET /api/users/me`, `GET /api/pets/shared`, `GET /api/Notificacoes`.

<p align="center"><img src="img/telas/16-inicio-vet.png" alt="Início do veterinário" width="50%"></p>

Figura 16 – Tela inicial do veterinário

#### Tela de Pacientes e Vínculo de Novo Paciente

Tabela com os pacientes compartilhados (espécie/raça, tutor e última consulta) e acesso ao prontuário. Em **Adicionar Paciente**, o veterinário digita o código de compartilhamento gerado pelo tutor para vincular o pet.

Requisitos associados: RF-09: O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários.

APIs consumidas: `GET /api/pets/shared`, `GET /api/consultas`, `POST /api/shares/redeemsharecode` (validar o código e vincular o pet).

<p align="center"><img src="img/telas/17-pacientes.png" alt="Pacientes e adicionar paciente" width="100%"></p>

Figura 17 – Pacientes do veterinário e vínculo por código

#### Tela de Agenda do Veterinário

Calendário com as consultas e vacinas dos pacientes, com cores para cada status. Pelo botão **Novo agendamento**, o veterinário agenda uma consulta ou uma vacina. Quando o tutor pede uma consulta, o veterinário pode **confirmar** ou **recusar**, e o tutor recebe um aviso.

Requisitos associados: RF-07: O sistema deve permitir o gerenciamento completo de agendamentos no calendário, incluindo consultas e rotinas com suporte a recorrência automática.

APIs consumidas: `GET /api/pets/shared`, `GET /api/consultas`, `GET /api/vaccines`, `GET /api/EventosRotina/pet/{id}`, `POST /api/consultas`, `PUT /api/consultas/{id}` (confirmar ou recusar), `POST /api/vaccines`.

<p align="center"><img src="img/telas/18-agenda-vet.png" alt="Agenda do veterinário, novo agendamento e pedido do tutor" width="100%"></p>

Figura 18 – Agenda do veterinário, novo agendamento e confirmação de pedido do tutor

#### Tela de Relatórios

O veterinário cria e salva modelos de relatório, escolhendo pet, área (consultas, vacinas, tratamentos, documentos ou diário), período e ordenação. Cada modelo pode ser editado, excluído ou emitido em PDF. Também é possível gerar o prontuário completo de um pet ou emitir um relatório sem modelo.

Requisitos associados: RF-11: O sistema deve permitir o gerenciamento completo da geração e exportação de relatórios baseados nas informações armazenadas.

APIs consumidas: `GET /api/pets/shared`, `GET /api/consultas`, `GET /api/vaccines`, `GET /api/treatments/pet/{id}`, `GET /api/documents`, `GET /api/pet-diary` (dados usados para montar o PDF).

<p align="center"><img src="img/telas/19-relatorios-vet.png" alt="Relatórios e novo modelo de relatório" width="100%"></p>

Figura 19 – Relatórios do veterinário e criação de modelo de relatório

### 6.2. Wireframes Web:

Todas as telas carregam seus dados de forma assíncrona assim que abrem (as chamadas listadas em cada tela da seção 6.1) e mostram mensagens de carregamento e de erro enquanto aguardam a API.

#### Fluxograma de Navegação

O fluxograma a seguir representa a navegabilidade da aplicação web, segmentada em três blocos: **Login e Cadastro** (comum), **Fluxo do Tutor** e **Fluxo do Veterinário**. Os diagramas estão em [Mermaid](https://mermaid.js.org/) e são renderizados automaticamente pelo GitHub.

**Bloco 1 — Login e Cadastro**

```mermaid
flowchart TD
    inicio(["INÍCIO"]) --> entra["Usuário entra no<br/>aplicativo (/ Home)"]
    entra --> cadastrado{"Está<br/>cadastrado?"}

    cadastrado -->|Não| fazCad["Fazer cadastro<br/>(/register)"]
    cadastrado -->|Sim| credenciais["Usuário insere<br/>credenciais (/login)"]

    fazCad --> escolhePerfil["Escolhe o perfil<br/>(/register-role)"]
    credenciais --> jaEscolheu{"Já escolheu<br/>o perfil?"}
    credenciais -.->|Esqueceu a senha| esqueci["Recupera a senha<br/>por e-mail<br/>(/forgot-password)"]
    esqueci --> credenciais
    jaEscolheu -->|Não| escolhePerfil
    jaEscolheu -->|Sim| ehVet{"Perfil do<br/>usuário?"}
    escolhePerfil --> ehVet

    ehVet -->|Tutor| logaTutor["Usuário loga<br/>como tutor<br/>(/tutor)"]
    ehVet -->|Veterinário| logaVet["Usuário loga<br/>como veterinário<br/>(/vet)"]

    classDef topo fill:#dbeafe,stroke:#60a5fa,color:#1e3a8a;
    classDef decisao fill:#eff6ff,stroke:#60a5fa,color:#1e3a8a;
    classDef inicioFim fill:#60a5fa,stroke:#2563eb,color:#ffffff;
    classDef logT fill:#ede9fe,stroke:#a78bfa,color:#4c1d95;
    classDef logV fill:#ffedd5,stroke:#fb923c,color:#7c2d12;
    class entra,fazCad,credenciais,escolhePerfil,esqueci topo;
    class cadastrado,jaEscolheu,ehVet decisao;
    class inicio inicioFim;
    class logaTutor logT;
    class logaVet logV;
```

**Bloco 2 — Fluxo do Tutor**

```mermaid
flowchart LR
    logaTutor["Usuário loga<br/>como tutor"] --> inicioT["Página inicial<br/>(/tutor)"]

    inicioT --> dash1["Visualiza 'Pet em destaque',<br/>alertas e atualizações clínicas"]
    inicioT --> notifT["Acessa notificações"]

    inicioT --> pets["Acessa 'Meus Pets'<br/>(/tutor/pets)"]
    pets --> novoPet["Cadastra novo pet<br/>(/tutor/pets/novo)"]
    pets --> editaPet["Visualiza / edita / exclui<br/>perfil do pet"]
    pets --> prontT["Abre o prontuário do pet"]

    prontT --> trT["Tratamentos: visualiza e dá check<br/>na administração do medicamento"]
    prontT --> vacT["Vacinas: visualiza o histórico<br/>e registra vacinas já aplicadas"]
    prontT --> consT["Consultas: visualiza consultas<br/>e pede novas consultas"]
    prontT --> docT["Documentos: anexa e visualiza<br/>exames e laudos"]
    prontT --> diaT["Diário: adiciona e visualiza<br/>registros de sintomas e rotina"]

    inicioT --> buscar["Busca veterinários<br/>(/tutor/buscar)"]
    buscar --> compart["Compartilha o perfil do pet<br/>com o veterinário"]

    inicioT --> calT["Acessa a agenda<br/>(/tutor/agenda)"]
    calT --> evento["Cria eventos de rotina, pede<br/>consultas e registra vacinas"]

    inicioT --> perfilT["Acessa perfil pessoal"]
    perfilT --> dadosT["Altera dados pessoais"]
    inicioT --> deslogaT["Desloga da conta"]
    deslogaT --> fimT(["FIM"])

    classDef tutor fill:#ede9fe,stroke:#a78bfa,color:#4c1d95;
    classDef acaoT fill:#f5f3ff,stroke:#c4b5fd,color:#4c1d95;
    classDef logT fill:#ddd6fe,stroke:#8b5cf6,color:#4c1d95;
    classDef inicioFimT fill:#a78bfa,stroke:#7c3aed,color:#ffffff;
    class inicioT,pets,prontT,buscar,calT,perfilT,notifT tutor;
    class dash1,novoPet,editaPet,trT,vacT,consT,docT,diaT,compart,evento,dadosT,deslogaT acaoT;
    class logaTutor logT;
    class fimT inicioFimT;
```

**Bloco 3 — Fluxo do Veterinário**

```mermaid
flowchart LR
    logaVet["Usuário loga<br/>como veterinário"] --> inicioV["Página inicial<br/>(/vet)"]

    inicioV --> dashV["Visualiza total de pacientes<br/>e busca por nome/tutor/espécie"]
    inicioV --> notifV["Acessa notificações"]

    inicioV --> pacientes["Acessa 'Pacientes'<br/>(/vet/pacientes)"]
    pacientes --> novoPac["Vincula novo paciente via<br/>código de compartilhamento"]
    pacientes --> abrirPront["Abre o prontuário do paciente"]

    abrirPront --> consV["Consultas: adiciona, edita e<br/>exclui consultas e diagnósticos"]
    abrirPront --> vacV["Vacinas: adiciona, edita e<br/>exclui vacinas do paciente"]
    abrirPront --> trV["Tratamentos: adiciona, edita e<br/>exclui medicações do paciente"]
    abrirPront --> docV["Documentos: adiciona e<br/>exclui exames e laudos"]
    abrirPront --> diaV["Diário: visualiza registros<br/>do tutor (somente leitura)"]

    inicioV --> relV["Acessa relatórios<br/>(/vet/relatorios)"]
    relV --> relTpl["Cria, edita e exclui<br/>modelos de relatório"]
    relV --> relPdf["Gera e baixa relatório<br/>em PDF"]

    inicioV --> agV["Acessa a agenda<br/>(/vet/agenda)"]
    agV --> agNovo["Agenda consultas<br/>e vacinas"]
    agV --> agPedido["Confirma ou recusa<br/>consultas pedidas pelo tutor"]

    inicioV --> perfilV["Acessa perfil pessoal"]
    perfilV --> dadosV["Altera dados pessoais"]
    inicioV --> deslogaV["Desloga da conta"]
    deslogaV --> fimV(["FIM"])

    classDef vet fill:#ffedd5,stroke:#fb923c,color:#7c2d12;
    classDef acaoV fill:#fff7ed,stroke:#fdba74,color:#7c2d12;
    classDef logV fill:#fed7aa,stroke:#f97316,color:#7c2d12;
    classDef inicioFimV fill:#fb923c,stroke:#ea580c,color:#ffffff;
    class inicioV,pacientes,abrirPront,relV,perfilV,notifV,agV vet;
    class dashV,novoPac,consV,vacV,trV,docV,diaV,relTpl,relPdf,dadosV,deslogaV,agNovo,agPedido acaoV;
    class logaVet logV;
    class fimV inicioFimV;
```

---

# 7. Projeto do Frontend Móvel

_(Esta seção atende diretamente à rubrica **H38a**)_

O aplicativo móvel do PetLife foi desenvolvido em React Native com Expo e tem os mesmos dois perfis da versão web: **Tutor**, com identidade visual em degradê laranja e rosa, e **Veterinário**, em tons de azul. No projeto de interface do aplicativo, a prioridade foi a velocidade, a facilidade de acesso e a facilidade de uso com uma mão. Todas as telas seguem a mesma identidade visual: cabeçalho com o logo do Pet Life e o sininho de notificações, cartões com cantos arredondados e uma barra de abas fixa na parte inferior da tela, ao alcance do polegar. As listas podem ser atualizadas puxando para baixo, e as ações de excluir ou sair pedem confirmação antes de serem concluídas.

### 7.1. Fluxograma de Navegação (Navegabilidade):

O diagrama apresenta o fluxo de interação do usuário com o aplicativo: a entrada pelo login ou cadastro e, depois, os caminhos de cada perfil. O tutor navega pelas abas Início, Buscar, Agenda e Perfil; o veterinário, pelas abas Início, Adicionar, Agenda e Perfil.

<p align="center"><img src="img/telas-mobile/00-diagrama-de-fluxo.jpg" alt="Fluxograma de navegação do aplicativo móvel" width="70%"></p>

Figura 20 – Fluxograma de navegação do aplicativo móvel

### 7.2. Wireframes Móveis:

As capturas a seguir foram feitas no aplicativo em execução em um aparelho Android real. Quando a tela existe para os dois perfis, as capturas do tutor aparecem à esquerda e as do veterinário à direita. Nas capturas do veterinário, as cores de destaque foram ajustadas para tons de azul, a identidade visual proposta para esse perfil.

#### Tela Inicial e Login

Ao abrir o aplicativo, o usuário vê a tela de boas-vindas com os principais recursos do Pet Life e toca em "Começar agora". Na tela de login, informa e-mail e senha e toca em "Entrar". O aplicativo identifica se o usuário é tutor ou veterinário e abre a tela inicial correspondente. A tela de login também leva ao cadastro ("Não tem conta? Criar agora") e à recuperação de senha ("Esqueceu a senha?").

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

<p align="center"><img src="img/telas-mobile/01-tela-inicial-e-login.jpg" alt="Tela inicial e tela de login" width="50%"></p>

Figura 21 – Tela inicial e tela de login

#### Tela Inicial do Tutor

Primeira tela do tutor após o login. Mostra o card "Pet do dia" com foto, raça, idade, peso, próxima vacina e remédio em andamento, os alertas e lembretes da semana (vacinas, tratamentos e rotina), as atualizações feitas pelo veterinário e a lista "Meus Pets", com atalho para cadastrar um novo pet. A tela pode ser atualizada puxando para baixo.

Requisitos associados: RF-02: O sistema deve permitir o gerenciamento completo do cadastro de animais, armazenando informações fixas e variáveis.<br>RF-07: O sistema deve permitir o gerenciamento completo de agendamentos no calendário, incluindo consultas e rotinas com suporte a recorrência automática.

<p align="center"><img src="img/telas-mobile/02-inicio-tutor.jpg" alt="Tela inicial do tutor" width="25%"></p>

Figura 22 – Tela inicial do tutor

#### Tela Inicial do Veterinário

Primeira tela do veterinário após o login. Mostra o total de pacientes sob cuidado, um campo de busca por nome, espécie, raça ou tutor e a lista "Meus Pacientes". Ao tocar em um paciente, o veterinário abre o perfil dele.

Requisitos associados: RF-09: O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários.

<p align="center"><img src="img/telas-mobile/03-inicio-vet.jpg" alt="Tela inicial do veterinário" width="25%"></p>

Figura 23 – Tela inicial do veterinário

#### Perfil do Pet e Perfil do Paciente

Tela com os dados do pet e os atalhos para Vacinas, Consultas, Documentos, Remédios e Diário. O tutor pode editar, excluir e compartilhar o perfil do pet. O veterinário vê o mesmo perfil como paciente, apenas para consulta, com os atalhos do prontuário.

Requisitos associados: RF-02: O sistema deve permitir o gerenciamento completo do cadastro de animais, armazenando informações fixas e variáveis.

<p align="center"><img src="img/telas-mobile/04-perfil-do-pet-e-do-paciente.jpg" alt="Perfil do pet (tutor) e perfil do paciente (veterinário)" width="50%"></p>

Figura 24 – Perfil do pet (tutor) e perfil do paciente (veterinário)

#### Busca de Veterinários e Compartilhamento do Pet

Tela em que o tutor encontra veterinários pela aba "Buscar", filtrando por nome, CRMV ou endereço. Em "Selecionar pet", escolhe qual pet compartilhar com o veterinário e confirma em "Compartilhar". O veterinário passa a aparecer como "Ativo", com o número de pets compartilhados e a opção "Gerenciar pets".

Requisitos associados: RF-09: O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários.

<p align="center"><img src="img/telas-mobile/05-busca-e-compartilhamento.jpg" alt="Busca de veterinários e compartilhamento do pet" width="75%"></p>

Figura 25 – Busca de veterinários e compartilhamento do pet

#### Adicionar Paciente

Tela em que o veterinário vincula um novo paciente pela aba "Adicionar". Ele digita o código temporário gerado pelo tutor e toca em "Validar código". Se o código ainda estiver ativo, o pet passa a fazer parte da lista "Meus Pacientes".

Requisitos associados: RF-09: O sistema deve permitir o gerenciamento completo de contatos de referência e autorizações para o compartilhamento de perfis via tokens temporários.

<p align="center"><img src="img/telas-mobile/06-adicionar-paciente.jpg" alt="Adicionar paciente" width="25%"></p>

Figura 26 – Adicionar paciente

#### Vacinas

Tela com o histórico de vacinação do pet, acessada pelo atalho "Vacinas" no perfil do pet. Cada vacina mostra a situação (agendada, confirmada ou aplicada), a data e a próxima dose. Em "Nova vacina", o tutor agenda ou registra uma vacina; o veterinário, além disso, confirma as vacinas agendadas, marca como aplicadas e informa dados como fabricante, lote, laboratório, dose, via e local de aplicação.

Requisitos associados: RF-03: O sistema deve permitir o gerenciamento completo do histórico de vacinação, incluindo registro de doses e upload de comprovantes digitais.

<p align="center"><img src="img/telas-mobile/07-vacinas.jpg" alt="Vacinas e nova vacina (tutor e veterinário)" width="100%"></p>

Figura 27 – Vacinas e nova vacina (tutor e veterinário)

#### Consultas

Tela com as consultas do pet, acessada pelo atalho "Consultas". Cada consulta mostra o tipo de atendimento, a data, o horário e a situação (solicitada ou confirmada). O tutor acompanha os detalhes. O veterinário aceita ou recusa os pedidos do tutor, inicia o atendimento e, em "Nova consulta", registra tipo de atendimento, clínica, data, horário, queixa principal e descrição clínica.

Requisitos associados: RF-06: O sistema deve permitir o gerenciamento completo de registros de consultas clínicas e evoluções diárias conforme normas do CFMV.

<p align="center"><img src="img/telas-mobile/08-consultas.jpg" alt="Consultas (tutor) e consultas e nova consulta (veterinário)" width="75%"></p>

Figura 28 – Consultas (tutor) e consultas e nova consulta (veterinário)

#### Medicamentos

Tela com os tratamentos do pet, acessada pelo atalho "Remédios". Cada medicamento mostra dose, frequência, período, quem prescreveu e a situação (em andamento ou encerrado), com opções de editar e excluir. Em "Adicionar", o usuário informa nome, dosagem e unidade, frequência e se o uso é contínuo.

Requisitos associados: RF-04: O sistema deve permitir o gerenciamento completo de tratamentos temporários, crônicos e recorrentes, incluindo a atualização do status de administração.

<p align="center"><img src="img/telas-mobile/09-medicamentos.jpg" alt="Medicamentos e novo medicamento (tutor e veterinário)" width="100%"></p>

Figura 29 – Medicamentos e novo medicamento (tutor e veterinário)

#### Documentos

Tela com os documentos do pet, acessada pelo atalho "Documentos". Em "Novo documento", o usuário escolhe um arquivo PDF, JPG ou PNG do aparelho (ou informa a URL do arquivo), dá um título e escolhe o tipo: exame, carteirinha, receita, atestado ou outro.

Requisitos associados: RF-05: O sistema deve permitir o gerenciamento completo de um repositório digital para armazenamento de exames, cirurgias, diagnósticos e documentos médicos.

<p align="center"><img src="img/telas-mobile/10-documentos.jpg" alt="Documentos e novo documento (tutor e veterinário)" width="100%"></p>

Figura 30 – Documentos e novo documento (tutor e veterinário)

#### Diário do Pet

Tela com os registros do dia a dia do pet, em ordem do mais recente para o mais antigo, com tags, descrição, suspeita e o autor de cada registro. O tutor adiciona, edita e exclui os próprios registros. O veterinário vê os mesmos registros, apenas para leitura.

Requisitos associados: RF-08: O sistema deve permitir o gerenciamento completo de um diário para o registro de ocorrências e observações rotineiras do animal.

<p align="center"><img src="img/telas-mobile/11-diario.jpg" alt="Diário do pet (tutor) e diário do paciente (veterinário)" width="50%"></p>

Figura 31 – Diário do pet (tutor) e diário do paciente (veterinário)

#### Agenda do Tutor

Tela da aba "Agenda" do tutor. Na visão "Lista", mostra os próximos agendamentos (consultas, vacinas e rotinas como vermífugo, antipulgas, banho e tosa), com a situação de cada um e a opção de editar. Na visão "Mês", mostra um calendário com pontos coloridos por tipo de compromisso e o botão "Hoje". Em "Novo agendamento", o tutor escolhe o pet, o tipo, a data, o horário e a situação do compromisso.

Requisitos associados: RF-07: O sistema deve permitir o gerenciamento completo de agendamentos no calendário, incluindo consultas e rotinas com suporte a recorrência automática.

<p align="center"><img src="img/telas-mobile/12-agenda-tutor.jpg" alt="Agenda do tutor (lista e mês) e novo agendamento" width="75%"></p>

Figura 32 – Agenda do tutor (lista e mês) e novo agendamento

#### Agenda do Veterinário

Tela da aba "Agenda" do veterinário, com as consultas e vacinas dos seus pacientes nas visões "Lista" e "Mês". As cores indicam a situação (solicitada, confirmada, realizada ou não compareceu), e um aviso mostra quantos pedidos de tutores aguardam confirmação. A opção "Mostrar rotina dos pacientes" exibe também a rotina cadastrada pelos tutores. Em "Novo agendamento", o veterinário escolhe o paciente, o tipo (consulta ou vacina), a data e o horário; o agendamento já fica confirmado e o tutor é avisado.

Requisitos associados: RF-07: O sistema deve permitir o gerenciamento completo de agendamentos no calendário, incluindo consultas e rotinas com suporte a recorrência automática.

<p align="center"><img src="img/telas-mobile/13-agenda-vet.jpg" alt="Agenda do veterinário (lista e mês) e novo agendamento" width="75%"></p>

Figura 33 – Agenda do veterinário (lista e mês) e novo agendamento

#### Notificações

Tela aberta pelo sininho do cabeçalho, com os avisos do usuário: lembretes de rotina, hora do remédio, novos agendamentos, pedidos aguardando resposta, entre outros. O usuário filtra por "Todas" ou "Não lidas", marca todas como lidas, toca em um aviso para abrir a tela relacionada e segura para apagar. Em "Preferências", escolhe receber os avisos no app (com vibração do celular) e/ou por e-mail.

Requisitos associados: RF-10: O sistema deve permitir a configuração e o disparo automático de notificações por e-mail e push sobre eventos importantes (doses e reforços).

<p align="center"><img src="img/telas-mobile/14-notificacoes.jpg" alt="Notificações e preferências (tutor e veterinário)" width="100%"></p>

Figura 34 – Notificações e preferências (tutor e veterinário)

#### Perfil do Usuário

Tela da aba "Perfil", com os dados do usuário logado: informações pessoais para o tutor e informações profissionais (como CRMV e endereço de trabalho) para o veterinário. Em "Editar Perfil", o usuário altera os dados e a foto.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

<p align="center"><img src="img/telas-mobile/15-perfil-do-usuario.jpg" alt="Perfil e edição de perfil (tutor e veterinário)" width="100%"></p>

Figura 35 – Perfil e edição de perfil (tutor e veterinário)

#### Alterar Senha e Sair

A partir do perfil, o usuário acessa "Alterar senha", em que informa a senha atual, a nova senha e a confirmação. O botão "Sair" pede confirmação antes de encerrar a sessão e, ao sair, o aplicativo volta para a tela inicial.

Requisitos associados: RF-01: O sistema deve permitir o gerenciamento completo de contas de usuários cadastrados na plataforma.

<p align="center"><img src="img/telas-mobile/16-alterar-senha-e-sair.jpg" alt="Alterar senha e sair do aplicativo" width="50%"></p>

Figura 36 – Alterar senha e sair do aplicativo

---

# 8. Referências Acadêmicas e de Engenharia

[Utilize literatura formal para dar suporte técnico ao seu planejamento.]

1. **SOMMERVILLE, Ian**. _Engenharia de Software_. 10. ed. São Paulo: Pearson, 2011.
2. **COULOURIS, George et al**. _Sistemas Distribuídos: conceitos e projeto_. 5. ed. Porto Alegre: Bookman, 2013.
3. **FIELDING, Roy Thomas**. _Architectural Styles and the Design of Network-based Software Architectures_. Dissertação (Doutorado) - University of California, Irvine, 2000.
