# Gestao Financeira API

API HTTP para salvar categorias e transacoes da aplicacao de gestao financeira.

## Como rodar

```bash
npm install
npm run dev
```

URL padrao: `http://localhost:3000`

Credenciais de teste do login:

```txt
email: aluno@pdm.com
senha: 123456
```

## Rotas

- `GET /` health-check.
- `POST /auth/login` valida acesso e retorna token demonstrativo.
- `GET /categories` lista categorias.
- `POST /categories` cria categoria.
- `PUT /categories/:id` atualiza categoria.
- `DELETE /categories/:id` exclui categoria customizada.
- `GET /transactions?month=4&year=2026` lista transacoes, com filtro opcional.
- `POST /transactions` cria transacao.
- `PUT /transactions/:id` atualiza transacao.
- `DELETE /transactions/:id` exclui transacao.

As validacoes retornam `400` com `error: "Dados inválidos"` e a lista `details`.
