# Gestao Financeira App

Aplicativo Expo/React Native para controlar receitas, despesas e categorias.

## Como rodar

1. Suba a API:

```bash
cd ../gestao-financeira-api
npm install
npm run dev
```

2. Suba o app:

```bash
cd ../gestao-financeira-app
npm install
npm start
```

Credenciais:

```txt
email: aluno@pdm.com
senha: 123456
```

## API no celular fisico

Se estiver usando Expo Go em um celular fisico, troque `localhost` pelo IP do computador na variavel:

```txt
EXPO_PUBLIC_API_BASE_URL=http://SEU_IP:3000
```

## Funcionalidades

- Login com validacao na API.
- Mensagem de boas-vindas com o nome do usuario autenticado.
- Filtro de mes e ano nas listas e no resumo.
- CRUD de transacoes com edicao por toque longo e exclusao.
- Categorias vindas da API e criacao de novas categorias.
- Resumo com totais e grafico de pizza por categoria de despesa.
