# 📦 Módulo de Backend (APIs)

Este diretório deve conter todo o código-fonte da API central e serviços distribuídos do projeto.

---

## 🚀 Orientações de Desenvolvimento

Para manter a organização e a qualidade do projeto, garanta que:
1. Os códigos estejam organizados em camadas limpas (ex: Controllers, Services, Models, Repositories).
2. Não sejam utilizados dados estáticos ou JSONs simulados ("mocado") nas lógicas de resposta, as requisições devem persistir e consultar em seu Banco de Dados distribuído.
3. Seus arquivos de testes unitários ou de integração residam nesta pasta.

## 🛠️ Como Executar a Aplicação (Preencher)

*[Estudantes: substituam esta seção pelas instruções reais de compilação, execução e testes do backend]*

1. **Requisitos Prévios**: [Instalar Node.js, .NET SDK, etc]
2. **Setup do Projeto**: `[npm install | dotnet restore]`
3. **Execução**: `[npm run dev | dotnet run]`
4. **Testes**: `[npm run test | dotnet test]`

## 🔐 Configuração e Segredos

A API lê suas configurações sensíveis (MongoDB, JWT, e-mail, Cloudinary) do sistema de
configuração do ASP.NET Core. **Nunca** versione credenciais reais.

- **Local**: copie `appsettings.example.json` para `appsettings.Development.json` e preencha
  com os valores reais. Esse arquivo é ignorado pelo Git (ver `.gitignore`), então fica só na
  sua máquina.
- **Produção / Azure**: não use arquivo. Informe os valores como **variáveis de ambiente**,
  usando `__` (duplo sublinhado) para aninhar as seções. Exemplos:
  - `MongoDB__ConnectionString`
  - `MongoDB__DatabaseName`
  - `Jwt__Secret`
  - `MailSettings__Password`
  - `Cloudinary__ApiSecret`

> ⚠️ Se alguma credencial já tiver sido exposta (compartilhada fora do time, por exemplo),
> **rotacione-a** no provedor correspondente (Atlas, Gmail, Cloudinary) antes do deploy.
