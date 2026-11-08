# Roteiro de Deploy — PetLife na Azure

Este guia descreve o deploy **manual** da aplicação PetLife na Microsoft Azure
usando **containers Docker**. A arquitetura publicada é:

- **Frontend (React/Vite + Nginx)** → Azure App Service (container)
- **Backend (.NET 9)** → Azure App Service (container)
- **Banco de dados** → MongoDB Atlas (já existente, fora da Azure)

> Os endereços públicos usados são os gratuitos da Azure
> (`https://<app>.azurewebsites.net`). Não é necessário domínio próprio.
> Todos os segredos são informados como **variáveis de ambiente** (App Settings),
> nunca no código.

---

## Pré-requisitos

- Conta Azure ativa (ex.: Azure for Students, com crédito).
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) instalado e logado (`az login`).
- Docker instalado localmente.
- Acesso ao cluster MongoDB Atlas do projeto (connection string e painel).

Nomes usados neste roteiro (ajuste se algum já estiver em uso):

| Recurso            | Nome sugerido          |
| ------------------ | ---------------------- |
| Resource Group     | `rg-petlife`           |
| Azure Container Registry | `acrpetlife`     |
| App Service Plan   | `plan-petlife`         |
| Web App — API      | `petlife-api`          |
| Web App — Frontend | `petlife-web`          |
| Região             | `brazilsouth`          |

URLs resultantes:

- API: `https://petlife-api.azurewebsites.net`
- Frontend: `https://petlife-web.azurewebsites.net`

---

## 1. Grupo de recursos e registro de container

```bash
# 1.1 Grupo de recursos
az group create --name rg-petlife --location brazilsouth

# 1.2 Azure Container Registry (ACR) para guardar as imagens Docker
az acr create --resource-group rg-petlife --name acrpetlife --sku Basic --admin-enabled true

# 1.3 Login no ACR (para dar push das imagens)
az acr login --name acrpetlife
```

> Alternativa: em vez do ACR, dá para publicar as imagens no Docker Hub ou
> construir via GitHub Container Registry. O ACR é o mais integrado à Azure.

---

## 2. Build e push das imagens Docker

Execute na raiz do repositório.

```bash
# 2.1 Backend
docker build -t acrpetlife.azurecr.io/petlife-api:latest ./src/backend
docker push acrpetlife.azurecr.io/petlife-api:latest

# 2.2 Frontend
# O VITE_API_URL é embutido no build; aponte para a URL pública da API.
docker build \
  --build-arg VITE_API_URL=https://petlife-api.azurewebsites.net \
  -t acrpetlife.azurecr.io/petlife-web:latest \
  ./src/frontend/petlife-web
docker push acrpetlife.azurecr.io/petlife-web:latest
```

> Observação: como o `VITE_API_URL` é embutido no build do frontend, sempre que a
> URL da API mudar é preciso rebuildar e dar push da imagem do frontend.

---

## 3. App Service Plan e os dois Web Apps

```bash
# 3.1 Plano Linux (B1 cabe no crédito de estudante)
az appservice plan create --name plan-petlife --resource-group rg-petlife --is-linux --sku B1

# 3.2 Web App do backend a partir da imagem do ACR
az webapp create --resource-group rg-petlife --plan plan-petlife \
  --name petlife-api \
  --deployment-container-image-name acrpetlife.azurecr.io/petlife-api:latest

# 3.3 Web App do frontend
az webapp create --resource-group rg-petlife --plan plan-petlife \
  --name petlife-web \
  --deployment-container-image-name acrpetlife.azurecr.io/petlife-web:latest
```

Se o ACR não for admin-enabled, configure as credenciais de pull em cada Web App
(`az webapp config container set ...` com usuário/senha do ACR).

### Portas dos containers

- O **backend** escuta na porta `8080` (definida no Dockerfile via `ASPNETCORE_URLS`).
  Configure: `az webapp config appsettings set -g rg-petlife -n petlife-api --settings WEBSITES_PORT=8080`
- O **frontend** (Nginx) escuta na `80` (padrão do App Service, nada a fazer).

---

## 4. Variáveis de ambiente (segredos) do backend

Nunca coloque esses valores no código. Informe-os como App Settings. Use `__`
(duplo sublinhado) para aninhar seções do `appsettings`.

```bash
az webapp config appsettings set -g rg-petlife -n petlife-api --settings \
  ASPNETCORE_ENVIRONMENT=Production \
  WEBSITES_PORT=8080 \
  MongoDB__ConnectionString="<connection-string-do-atlas>" \
  MongoDB__DatabaseName="petlife" \
  Jwt__Secret="<chave-secreta-forte>" \
  Jwt__Issuer="PetLifeApi" \
  Jwt__Audience="PetLifeClients" \
  MailSettings__Server="smtp.gmail.com" \
  MailSettings__Port="587" \
  MailSettings__SenderName="Pet Life" \
  MailSettings__SenderEmail="<email>" \
  MailSettings__Username="<usuario-smtp>" \
  MailSettings__Password="<app-password>" \
  Cloudinary__CloudName="<cloud-name>" \
  Cloudinary__ApiKey="<api-key>" \
  Cloudinary__ApiSecret="<api-secret>" \
  Cors__AllowedOrigins__0="https://petlife-web.azurewebsites.net"
```

> `Cors__AllowedOrigins__0` libera o frontend a chamar a API. Para adicionar mais
> origens, use `Cors__AllowedOrigins__1`, `__2`, etc.

---

## 5. Liberar o acesso do backend ao MongoDB Atlas

No painel do **MongoDB Atlas** → *Network Access*:

1. Adicione os **IPs de saída** do App Service da API
   (em *Networking* do Web App na Azure há a lista de *Outbound IP addresses*).
2. Para um trabalho/demonstração, é aceitável liberar `0.0.0.0/0`
   (qualquer IP) — menos seguro, porém mais simples. Em produção real, restrinja
   aos IPs do App Service.

---

## 6. Reiniciar e testar

```bash
az webapp restart -g rg-petlife -n petlife-api
az webapp restart -g rg-petlife -n petlife-web
```

Validação:

1. **API**: abra `https://petlife-api.azurewebsites.net` (em dev, a doc Scalar
   fica em `/scalar`; em produção os endpoints respondem em `/api/...`).
2. **Frontend**: abra `https://petlife-web.azurewebsites.net` e faça login.
3. Confirme no navegador (DevTools → Network) que as chamadas vão para a URL
   `https://petlife-api...` e **não** há erro de CORS.

---

## 7. Fluxo de atualização (deploy manual seguinte)

A cada nova versão:

```bash
# Backend
docker build -t acrpetlife.azurecr.io/petlife-api:latest ./src/backend
docker push acrpetlife.azurecr.io/petlife-api:latest
az webapp restart -g rg-petlife -n petlife-api

# Frontend (rebuild sempre que VITE_API_URL ou o código mudar)
docker build --build-arg VITE_API_URL=https://petlife-api.azurewebsites.net \
  -t acrpetlife.azurecr.io/petlife-web:latest ./src/frontend/petlife-web
docker push acrpetlife.azurecr.io/petlife-web:latest
az webapp restart -g rg-petlife -n petlife-web
```

Marque a versão publicada com uma tag Git (ex.: `git tag v1.0.0 && git push --tags`).

---

## 8. Segurança aplicada

Medidas já presentes no código/infra deste projeto:

- **Segredos fora do repositório**: configuração sensível só via variáveis de
  ambiente (ver `src/backend/appsettings.example.json`).
- **HTTPS**: o App Service fornece certificado gerenciado; o backend força
  redirecionamento HTTPS.
- **CORS restritivo**: apenas as origens listadas em `Cors__AllowedOrigins`.
- **Rate limiting**: limite de requisições por IP na API (ajustável via
  `RateLimiting:PermitLimit` / `RateLimiting:WindowSeconds`).
- **Security headers no frontend** (Nginx): CSP, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- **Scans no CI**: `npm audit`, `dotnet list package --vulnerable` e varredura
  de segredos (gitleaks) — ver `.github/workflows/security-scan.yml`.

### Evoluções possíveis (fora do escopo atual)

- **Azure Key Vault** para guardar os segredos em vez de App Settings.
- **WAF** (Azure Front Door / Application Gateway) na frente do frontend.
- Restringir o *Network Access* do Atlas aos IPs do App Service (em vez de `0.0.0.0/0`).
