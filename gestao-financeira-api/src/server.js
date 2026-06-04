require('dotenv').config();

const cors = require('cors');
const express = require('express');
const { createId, readDatabase, writeDatabase } = require('./database');
const {
  categoryCreateSchema,
  categoryUpdateSchema,
  loginSchema,
  transactionCreateSchema,
  transactionUpdateSchema,
  validate
} = require('./validators');

const app = express();
const port = Number(process.env.PORT || 3000);
const appName = process.env.APP_NAME || 'gestao-financeira-api';

app.use(cors());
app.use(express.json());

function expandTransaction(transaction, categories) {
  return {
    ...transaction,
    category: categories.find((category) => category.id === transaction.categoryId) || null
  };
}

function parseMonthYear(query) {
  const month = query.month ? Number(query.month) : null;
  const year = query.year ? Number(query.year) : null;

  if ((month && (month < 1 || month > 12)) || (year && year < 1900)) {
    return { error: 'Mes ou ano invalidos.' };
  }

  return { month, year };
}

app.get('/', (_request, response) => {
  response.json({ ok: true, name: appName });
});

app.post('/auth/login', (request, response) => {
  const { data, error } = validate(loginSchema, request.body);
  if (error) return response.status(400).json(error);

  const database = readDatabase();
  const user = database.users.find(
    (item) => item.email === data.email && item.password === data.password
  );

  if (!user) {
    return response.status(401).json({ error: 'Email ou senha invalidos' });
  }

  return response.json({
    token: `demo-token-${user.id}`,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  });
});

app.get('/categories', (_request, response) => {
  const database = readDatabase();
  response.json(database.categories);
});

app.post('/categories', (request, response) => {
  const { data, error } = validate(categoryCreateSchema, request.body);
  if (error) return response.status(400).json(error);

  const database = readDatabase();
  const alreadyExists = database.categories.some((category) => category.name === data.name);
  if (alreadyExists) {
    return response.status(409).json({ error: 'Categoria ja cadastrada' });
  }

  const category = {
    id: createId('cat'),
    ...data,
    isDefault: false
  };

  database.categories.push(category);
  writeDatabase(database);

  return response.status(201).json(category);
});

app.put('/categories/:id', (request, response) => {
  const { data, error } = validate(categoryUpdateSchema, request.body);
  if (error) return response.status(400).json(error);

  const database = readDatabase();
  const index = database.categories.findIndex((category) => category.id === request.params.id);

  if (index === -1) {
    return response.status(404).json({ error: 'Categoria nao encontrada' });
  }

  database.categories[index] = {
    ...database.categories[index],
    ...data,
    id: database.categories[index].id,
    isDefault: database.categories[index].isDefault
  };
  writeDatabase(database);

  return response.json(database.categories[index]);
});

app.delete('/categories/:id', (request, response) => {
  const database = readDatabase();
  const category = database.categories.find((item) => item.id === request.params.id);

  if (!category) {
    return response.status(404).json({ error: 'Categoria nao encontrada' });
  }

  if (category.isDefault) {
    return response.status(400).json({ error: 'Categorias padrão não podem ser excluídas' });
  }

  const hasTransactions = database.transactions.some(
    (transaction) => transaction.categoryId === category.id
  );
  if (hasTransactions) {
    return response.status(400).json({ error: 'Categoria possui transacoes vinculadas' });
  }

  database.categories = database.categories.filter((item) => item.id !== request.params.id);
  writeDatabase(database);

  return response.status(204).send();
});

app.get('/transactions', (request, response) => {
  const filter = parseMonthYear(request.query);
  if (filter.error) return response.status(400).json({ error: filter.error });

  const database = readDatabase();
  const transactions = database.transactions
    .filter((transaction) => {
      const [year, month] = transaction.date.split('-').map(Number);
      return (!filter.year || year === filter.year) && (!filter.month || month === filter.month);
    })
    .map((transaction) => expandTransaction(transaction, database.categories))
    .sort((a, b) => b.date.localeCompare(a.date));

  response.json(transactions);
});

app.post('/transactions', (request, response) => {
  const { data, error } = validate(transactionCreateSchema, request.body);
  if (error) return response.status(400).json(error);

  const database = readDatabase();
  const category = database.categories.find((item) => item.id === data.categoryId);

  if (!category) {
    return response.status(400).json({ error: 'Categoria invalida' });
  }

  const transaction = {
    id: createId('txn'),
    ...data,
    createdAt: new Date().toISOString()
  };

  database.transactions.push(transaction);
  writeDatabase(database);

  return response.status(201).json(expandTransaction(transaction, database.categories));
});

app.put('/transactions/:id', (request, response) => {
  const { data, error } = validate(transactionUpdateSchema, request.body);
  if (error) return response.status(400).json(error);

  const database = readDatabase();
  const index = database.transactions.findIndex((transaction) => transaction.id === request.params.id);

  if (index === -1) {
    return response.status(404).json({ error: 'Transacao nao encontrada' });
  }

  if (data.categoryId) {
    const category = database.categories.find((item) => item.id === data.categoryId);
    if (!category) {
      return response.status(400).json({ error: 'Categoria invalida' });
    }
  }

  database.transactions[index] = {
    ...database.transactions[index],
    ...data,
    updatedAt: new Date().toISOString()
  };
  writeDatabase(database);

  return response.json(expandTransaction(database.transactions[index], database.categories));
});

app.delete('/transactions/:id', (request, response) => {
  const database = readDatabase();
  const exists = database.transactions.some((transaction) => transaction.id === request.params.id);

  if (!exists) {
    return response.status(404).json({ error: 'Transacao nao encontrada' });
  }

  database.transactions = database.transactions.filter(
    (transaction) => transaction.id !== request.params.id
  );
  writeDatabase(database);

  return response.status(204).send();
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`${appName} rodando em http://localhost:${port}`);
  });
}

module.exports = app;
