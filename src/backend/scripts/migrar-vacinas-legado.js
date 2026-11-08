// Migração dos documentos antigos da coleção "vacinas".
//
// Preenche os campos do fluxo de vacina (status/reforço/agendamento) nos
// documentos criados antes dessas colunas existirem, evitando o erro de leitura:
//   "Document element is missing for required non-nullable property 'ReforcoPendente'"
//
// Como rodar (mongosh):
//   mongosh "<connection-string>" --file migrar-vacinas-legado.js
// ou dentro do mongosh já conectado ao banco:
//   load("migrar-vacinas-legado.js")
//
// É idempotente: só altera documentos onde o campo está ausente.

const vacinas = db.getCollection("vacinas");

// Vacinas antigas já eram aplicações concluídas.
printjson(vacinas.updateMany({ status: { $exists: false } }, { $set: { status: "APLICADA" } }));

// Sem reforço pendente por padrão.
printjson(vacinas.updateMany({ reforco_pendente: { $exists: false } }, { $set: { reforco_pendente: false } }));

// Lista de reforços vazia (o provider não aceita a coleção ausente).
printjson(vacinas.updateMany({ reforcos: { $exists: false } }, { $set: { reforcos: [] } }));

// Campos de agendamento ficam nulos nos registros antigos.
printjson(vacinas.updateMany({ data_agendada: { $exists: false } }, { $set: { data_agendada: null } }));
printjson(vacinas.updateMany({ proximo_reforco_data: { $exists: false } }, { $set: { proximo_reforco_data: null } }));
printjson(vacinas.updateMany({ hora: { $exists: false } }, { $set: { hora: null } }));

print("Migração de vacinas legado concluída.");
