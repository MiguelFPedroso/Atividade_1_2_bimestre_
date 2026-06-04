# Testes no Postman

Collection versionada em `collection.json`.

## Ambiente

Crie uma variavel:

- `baseUrl`: `http://localhost:3000`

## Token

A rota `POST /auth/login` retorna um token demonstrativo, mas as rotas de categoria e transacao nao exigem token nesta entrega para manter os testes solicitados pelo professor diretos.

Credenciais:

```json
{
  "email": "aluno@pdm.com",
  "password": "123456"
}
```

## Rotas testadas

- `GET /`: deve retornar `{ "ok": true, "name": "gestao-financeira-api" }`.
- `GET /categories`: lista as 5 categorias iniciais.
- `POST /categories`: cria categoria customizada.
- `PUT /categories/:id`: atualiza categoria.
- `DELETE /categories/:id`: remove categoria customizada.
- `DELETE /categories/cat-income`: retorna `400` para categoria padrao.
- `POST /transactions`: cria transacao com categoria aninhada.
- `GET /transactions`: lista transacoes com categoria expandida.
- `GET /transactions?month=4&year=2026`: lista com filtro de mes e ano.
- `DELETE /transactions/:id`: remove transacao.
- `POST /transactions` com corpo invalido: retorna `400` com `error` e `details`.
