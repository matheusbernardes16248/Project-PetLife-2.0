# 📦 Módulo de Backend (APIs)

Este diretório deve conter todo o código-fonte da API central e serviços distribuídos do projeto.

---

## 🚀 Orientações de Desenvolvimento

Para manter a organização e a qualidade do projeto, garanta que:
1. Os códigos estejam organizados em camadas limpas (ex: Controllers, Services, Models, Repositories).
2. Não sejam utilizados dados estáticos ou JSONs simulados ("mocado") nas lógicas de resposta, as requisições devem persistir e consultar em seu Banco de Dados distribuído.
3. Seus arquivos de testes unitários ou de integração residam nesta pasta.

## 🛠️ Como Executar a Aplicação

1. **Requisitos Prévios**: .NET 9 SDK, MongoDB Atlas (ou Mongo local via Docker Compose).
2. **Setup**: copie `appsettings.example.json` para `appsettings.Development.json` e preencha as credenciais. Depois `dotnet restore`.
3. **Execução**: `dotnet run` (perfil `http`, porta 5210).
4. **Testes**: `dotnet test`.

### Celular físico (Expo Go)

O perfil HTTP escuta em **todas as interfaces** (`http://0.0.0.0:5210`) para o app no celular alcançar a API na mesma Wi‑Fi. No Mac, descubra o IPv4 (`ipconfig getifaddr en0`) e teste no Safari do aparelho:

```text
http://<IP-do-Mac>:5210/scalar/v1
```

Se a página não abrir, permita conexões de entrada para `dotnet` / porta 5210 no firewall do macOS. Em desenvolvimento a API **não** redireciona HTTP → HTTPS (isso quebraria o cliente no celular).

Reinicie o processo (`dotnet run`) depois de alterar `Properties/launchSettings.json`.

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
  - `FrontendSettings__BaseUrl`
  - `Jwt__Secret`
  - `MailSettings__Password`
  - `Cloudinary__ApiSecret`

> ⚠️ Se alguma credencial já tiver sido exposta (compartilhada fora do time, por exemplo),
> **rotacione-a** no provedor correspondente (Atlas, Gmail, Cloudinary) antes do deploy.
