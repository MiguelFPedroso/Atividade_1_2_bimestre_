const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');

const dataDir = path.join(__dirname, '..', 'data');
const databasePath = path.join(dataDir, 'database.json');

const defaultCategories = [
  {
    id: 'cat-income',
    name: 'income',
    displayName: 'Receita',
    icon: 'cash',
    background: '#A7F3D0',
    isIncome: true,
    isDefault: true
  },
  {
    id: 'cat-food',
    name: 'food',
    displayName: 'Alimentacao',
    icon: 'restaurant',
    background: '#FDE68A',
    isIncome: false,
    isDefault: true
  },
  {
    id: 'cat-transport',
    name: 'transport',
    displayName: 'Transporte',
    icon: 'directions-car',
    background: '#BFDBFE',
    isIncome: false,
    isDefault: true
  },
  {
    id: 'cat-home',
    name: 'home',
    displayName: 'Casa',
    icon: 'home',
    background: '#DDD6FE',
    isIncome: false,
    isDefault: true
  },
  {
    id: 'cat-leisure',
    name: 'leisure',
    displayName: 'Lazer',
    icon: 'sports-esports',
    background: '#FBCFE8',
    isIncome: false,
    isDefault: true
  }
];

const defaultUsers = [
  {
    id: 'user-demo',
    name: 'Miguel',
    email: 'aluno@pdm.com',
    password: '123456'
  }
];

function ensureDatabase() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(databasePath)) {
    writeDatabase({
      categories: defaultCategories,
      transactions: [],
      users: defaultUsers
    });
  }
}

function readDatabase() {
  ensureDatabase();
  const content = fs.readFileSync(databasePath, 'utf-8');
  return JSON.parse(content);
}

function writeDatabase(database) {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  fs.writeFileSync(databasePath, `${JSON.stringify(database, null, 2)}\n`);
}

function resetDatabase() {
  writeDatabase({
    categories: defaultCategories,
    transactions: [],
    users: defaultUsers
  });
}

function createId(prefix) {
  return `${prefix}-${randomUUID()}`;
}

module.exports = {
  createId,
  defaultCategories,
  readDatabase,
  resetDatabase,
  writeDatabase
};
