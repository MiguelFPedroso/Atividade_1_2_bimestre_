# Gestao Financeira App

Aplicativo Expo/React Native para controlar receitas, despesas e categorias, integrado com a API local `gestao-financeira-api`.

## O que precisa instalar

Para o funcionamento completo do projeto, instale:

- **Node.js LTS**: recomendado para rodar `npm`, a API e o app Expo.
- **Git**: para clonar o repositorio, criar branch, commit e push.
- **Visual Studio Code**: editor recomendado para abrir e alterar o projeto.
- **Expo Go**: necessario se quiser testar em um celular Android/iOS fisico.
- **Android Studio**: necessario se quiser testar no Android Emulator.
- **Postman**: recomendado para testar e documentar as rotas da API.

Versoes recomendadas:

- Node.js 20 LTS ou superior.
- npm 10 ou superior.
- Android Studio atualizado com Android SDK instalado.
- Expo Go compativel com o SDK do projeto.

## Estrutura do projeto

O repositorio possui duas partes principais:

```txt
gestao-financeira-api/
gestao-financeira-app/
```

- `gestao-financeira-api`: backend em Node.js/Express, com rotas de login, categorias e transacoes.
- `gestao-financeira-app`: frontend em Expo/React Native, com telas de login, lista, resumo e categorias.

## 1. Instalar dependencias

Abra o terminal na raiz do repositorio e instale as dependencias da API:

```bash
cd gestao-financeira-api
npm install
```

Depois instale as dependencias do app:

```bash
cd ../gestao-financeira-app
npm install
```

## 2. Rodar a API

Antes de abrir o app, a API precisa estar ligada.

No terminal:

```bash
cd gestao-financeira-api
npm run dev
```

A API deve ficar disponivel em:

```txt
http://localhost:3000
```

Teste rapido no navegador ou Postman:

```txt
GET http://localhost:3000/
```

Resposta esperada:

```json
{
  "ok": true,
  "name": "gestao-financeira-api"
}
```

Mantenha esse terminal aberto enquanto usa o app.

## 3. Configurar URL da API

O app usa a variavel `EXPO_PUBLIC_API_BASE_URL` para saber onde a API esta rodando.

Crie um arquivo `.env.local` dentro de `gestao-financeira-app` se precisar personalizar:

```txt
EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
```

Para Web e Android Emulator, normalmente `localhost` funciona.

Para Expo Go em celular fisico, use o IP do computador na mesma rede Wi-Fi:

```txt
EXPO_PUBLIC_API_BASE_URL=http://SEU_IP:3000
```

Exemplo:

```txt
EXPO_PUBLIC_API_BASE_URL=http://192.168.0.10:3000
```

Depois de mudar essa variavel, pare e inicie novamente o Expo.

## 4. Abrir o app na Web

Com a API rodando em outro terminal, abra um novo terminal:

```bash
cd gestao-financeira-app
npm start
```

Quando o Expo abrir, pressione:

```txt
w
```

Tambem pode rodar diretamente:

```bash
npm run web
```

O app sera aberto no navegador. Se a tela de login aparecer, a parte Web esta funcionando.

## 5. Abrir no Android Emulator

Para rodar no emulador Android:

1. Abra o **Android Studio**.
2. Entre em **Device Manager**.
3. Crie ou inicie um emulador Android.
4. Deixe a API rodando em `http://localhost:3000`.
5. Em outro terminal, rode:

```bash
cd gestao-financeira-app
npm start
```

Quando o Expo abrir, pressione:

```txt
a
```

Tambem pode rodar diretamente:

```bash
npm run android
```

Se o Android Studio e o SDK estiverem configurados corretamente, o Expo vai instalar e abrir o app no emulador.

## 6. Abrir no celular com Expo Go

Para testar em celular fisico:

1. Instale o **Expo Go** no celular.
2. Garanta que o computador e o celular estejam na mesma rede Wi-Fi.
3. Descubra o IP local do computador.
4. Configure `gestao-financeira-app/.env.local` com esse IP:

```txt
EXPO_PUBLIC_API_BASE_URL=http://SEU_IP:3000
```

5. Rode a API:

```bash
cd gestao-financeira-api
npm run dev
```

6. Rode o app:

```bash
cd ../gestao-financeira-app
npm start
```

7. Escaneie o QR Code no Expo Go.

Se o celular nao conseguir acessar a API, verifique se o firewall do Windows permite conexoes na porta `3000`.

## Login de teste

Use estas credenciais para entrar:

```txt
email: aluno@pdm.com
senha: 123456
```

## Funcionalidades implementadas

- Login com validacao na API.
- Mensagem de boas-vindas com o nome do usuario autenticado.
- Filtro de mes e ano nas telas de lista e resumo.
- Lista de transacoes salva no banco da API.
- Criacao, edicao por toque longo e exclusao de transacoes.
- Categorias fixas vindas do seed da API.
- Criacao de categorias customizadas.
- Resumo com totais de receitas, despesas e saldo.
- Grafico de pizza por categoria de despesa.
- API Client HTTP centralizado em `src/services/api.js`.

## Testar a API antes do app

A Collection do Postman esta em:

```txt
../gestao-financeira-api/postman/collection.json
```

Importe essa collection no Postman e configure:

```txt
baseUrl = http://localhost:3000
```

Tambem existe um smoke test automatizado para as rotas principais:

```bash
cd gestao-financeira-api
npm run test:routes
```

## Problemas comuns

Se a Web abre, mas o login falha:

- Confirme se a API esta rodando.
- Teste `http://localhost:3000/` no navegador.
- Confira a variavel `EXPO_PUBLIC_API_BASE_URL`.

Se o Android Emulator nao abre:

- Confirme se o emulador esta iniciado no Android Studio.
- Confira se o Android SDK foi instalado.
- Feche e abra novamente o Expo com `npm start`.

Se o Expo Go no celular nao acessa a API:

- Use o IP local do computador no lugar de `localhost`.
- Celular e computador precisam estar na mesma rede.
- Libere a porta `3000` no firewall.

Se mudar `.env.local` e nada acontecer:

- Pare o Expo.
- Inicie novamente com `npm start`.
