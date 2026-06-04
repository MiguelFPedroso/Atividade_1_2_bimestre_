const app = require('../src/server');
const { resetDatabase } = require('../src/database');

const port = 3001;
const baseUrl = `http://localhost:${port}`;

function request(path, options = {}) {
  return fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
}

async function main() {
  resetDatabase();
  const server = app.listen(port);

  try {
    const health = await request('/');
    console.log('GET /', health.status, await health.json());

    const categories = await request('/categories');
    const categoryList = await categories.json();
    console.log('GET /categories', categories.status, categoryList.length);

    const income = categoryList.find((category) => category.name === 'income');

    const createdCategory = await request('/categories', {
      method: 'POST',
      body: JSON.stringify({
        name: 'health',
        displayName: 'Saude',
        icon: 'favorite',
        background: '#FFB6B6',
        isIncome: false
      })
    });
    const customCategory = await createdCategory.json();
    console.log('POST /categories', createdCategory.status);

    const updatedCategory = await request(`/categories/${customCategory.id}`, {
      method: 'PUT',
      body: JSON.stringify({ displayName: 'Saude e Bem-estar' })
    });
    console.log('PUT /categories/:id', updatedCategory.status);

    const deletedCategory = await request(`/categories/${customCategory.id}`, {
      method: 'DELETE'
    });
    console.log('DELETE /categories/:id', deletedCategory.status);

    const blockedDefaultCategory = await request('/categories/cat-income', {
      method: 'DELETE'
    });
    console.log(
      'DELETE /categories/cat-income',
      blockedDefaultCategory.status,
      await blockedDefaultCategory.json()
    );

    const createdTransaction = await request('/transactions', {
      method: 'POST',
      body: JSON.stringify({
        description: 'Salario de outubro',
        value: 3500.5,
        date: '2026-04-29',
        categoryId: income.id
      })
    });
    const transaction = await createdTransaction.json();
    console.log('POST /transactions', createdTransaction.status);

    const transactions = await request('/transactions');
    const transactionList = await transactions.json();
    console.log('GET /transactions', transactions.status, transactionList.length);

    const deletedTransaction = await request(`/transactions/${transaction.id}`, {
      method: 'DELETE'
    });
    console.log('DELETE /transactions/:id', deletedTransaction.status);

    const invalidTransaction = await request('/transactions', {
      method: 'POST',
      body: JSON.stringify({ description: '' })
    });
    console.log('POST /transactions invalid', invalidTransaction.status, await invalidTransaction.json());
  } finally {
    server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
