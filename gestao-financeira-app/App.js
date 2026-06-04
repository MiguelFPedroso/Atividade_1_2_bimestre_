import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { api } from './src/services/api';

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

const monthOptions = [
  'Janeiro',
  'Fevereiro',
  'Marco',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro'
];

const initialTransaction = {
  description: '',
  value: '',
  date: new Date().toISOString().slice(0, 10),
  categoryId: ''
};

const initialCategory = {
  name: '',
  displayName: '',
  icon: 'category',
  background: '#C7D2FE',
  isIncome: false
};

export default function App() {
  const today = new Date();
  const [session, setSession] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: 'aluno@pdm.com', password: '123456' });
  const [activeTab, setActiveTab] = useState('transactions');
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [transactionModal, setTransactionModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [transactionForm, setTransactionForm] = useState(initialTransaction);
  const [categoryForm, setCategoryForm] = useState(initialCategory);

  async function loadData() {
    if (!session) return;
    setLoading(true);
    try {
      const [categoryData, transactionData] = await Promise.all([
        api.listCategories(),
        api.listTransactions({ month, year })
      ]);
      setCategories(categoryData);
      setTransactions(transactionData);
    } catch (error) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [session, month, year]);

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, transaction) => {
        const field = transaction.category?.isIncome ? 'income' : 'expense';
        acc[field] += Number(transaction.value);
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [transactions]);

  const chartData = useMemo(() => {
    const expenseMap = new Map();
    transactions
      .filter((transaction) => !transaction.category?.isIncome)
      .forEach((transaction) => {
        const key = transaction.category?.displayName || 'Sem categoria';
        const current = expenseMap.get(key) || {
          label: key,
          value: 0,
          color: transaction.category?.background || '#94A3B8'
        };
        current.value += Number(transaction.value);
        expenseMap.set(key, current);
      });
    return Array.from(expenseMap.values());
  }, [transactions]);

  async function handleLogin() {
    setLoading(true);
    try {
      const data = await api.login(loginForm);
      setSession(data);
    } catch (error) {
      Alert.alert('Acesso negado', error.message);
    } finally {
      setLoading(false);
    }
  }

  function openCreateTransaction() {
    setEditingTransaction(null);
    setTransactionForm({
      ...initialTransaction,
      categoryId: categories[0]?.id || ''
    });
    setTransactionModal(true);
  }

  function openEditTransaction(transaction) {
    setEditingTransaction(transaction);
    setTransactionForm({
      description: transaction.description,
      value: String(transaction.value).replace('.', ','),
      date: transaction.date,
      categoryId: transaction.categoryId
    });
    setTransactionModal(true);
  }

  async function saveTransaction() {
    const payload = {
      ...transactionForm,
      value: Number(String(transactionForm.value).replace(',', '.'))
    };

    try {
      if (editingTransaction) {
        await api.updateTransaction(editingTransaction.id, payload);
      } else {
        await api.createTransaction(payload);
      }
      setTransactionModal(false);
      await loadData();
    } catch (error) {
      Alert.alert('Nao foi possivel salvar', error.message);
    }
  }

  function confirmDeleteTransaction(transaction) {
    Alert.alert('Excluir transacao', `Deseja excluir "${transaction.description}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await api.deleteTransaction(transaction.id);
          await loadData();
        }
      }
    ]);
  }

  async function saveCategory() {
    try {
      await api.createCategory(categoryForm);
      setCategoryForm(initialCategory);
      setCategoryModal(false);
      await loadData();
    } catch (error) {
      Alert.alert('Nao foi possivel criar', error.message);
    }
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.loginScreen}
        >
          <View style={styles.loginPanel}>
            <View style={styles.logoCircle}>
              <MaterialIcons name="account-balance-wallet" size={34} color="#0F766E" />
            </View>
            <Text style={styles.loginTitle}>Gestao Financeira</Text>
            <Text style={styles.loginSubtitle}>Acesse para controlar receitas e despesas.</Text>
            <TextInput
              autoCapitalize="none"
              keyboardType="email-address"
              onChangeText={(email) => setLoginForm((current) => ({ ...current, email }))}
              placeholder="Email"
              style={styles.input}
              value={loginForm.email}
            />
            <TextInput
              onChangeText={(password) => setLoginForm((current) => ({ ...current, password }))}
              placeholder="Senha"
              secureTextEntry
              style={styles.input}
              value={loginForm.password}
            />
            <Pressable disabled={loading} onPress={handleLogin} style={styles.primaryButton}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <MaterialIcons name="login" size={20} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Entrar</Text>
                </>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bem-vindo, {session.user.name}</Text>
          <Text style={styles.period}>{monthOptions[month - 1]} de {year}</Text>
        </View>
        <Pressable onPress={() => setSession(null)} style={styles.iconButton}>
          <MaterialIcons name="logout" size={22} color="#334155" />
        </Pressable>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {monthOptions.map((label, index) => (
            <Pressable
              key={label}
              onPress={() => setMonth(index + 1)}
              style={[styles.filterChip, month === index + 1 && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, month === index + 1 && styles.filterTextActive]}>
                {label.slice(0, 3)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.yearControl}>
          <Pressable onPress={() => setYear((current) => current - 1)} style={styles.iconButtonSmall}>
            <MaterialIcons name="chevron-left" size={20} color="#334155" />
          </Pressable>
          <Text style={styles.yearText}>{year}</Text>
          <Pressable onPress={() => setYear((current) => current + 1)} style={styles.iconButtonSmall}>
            <MaterialIcons name="chevron-right" size={20} color="#334155" />
          </Pressable>
        </View>
      </View>

      <View style={styles.tabs}>
        <TabButton active={activeTab === 'transactions'} icon="receipt-long" label="Lista" onPress={() => setActiveTab('transactions')} />
        <TabButton active={activeTab === 'summary'} icon="pie-chart" label="Resumo" onPress={() => setActiveTab('summary')} />
        <TabButton active={activeTab === 'categories'} icon="category" label="Categorias" onPress={() => setActiveTab('categories')} />
      </View>

      {loading ? <ActivityIndicator style={styles.loader} color="#0F766E" /> : null}

      {activeTab === 'transactions' && (
        <View style={styles.content}>
          <Pressable onPress={openCreateTransaction} style={styles.primaryButton}>
            <MaterialIcons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Nova transacao</Text>
          </Pressable>
          <FlatList
            contentContainerStyle={styles.listContent}
            data={transactions}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma transacao neste periodo.</Text>}
            renderItem={({ item }) => (
              <Pressable
                onLongPress={() => openEditTransaction(item)}
                style={styles.transactionCard}
              >
                <View style={[styles.categoryIcon, { backgroundColor: item.category?.background || '#E2E8F0' }]}>
                  <MaterialIcons name={item.category?.icon || 'paid'} size={20} color="#0F172A" />
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionTitle}>{item.description}</Text>
                  <Text style={styles.transactionMeta}>{item.category?.displayName} • {item.date}</Text>
                </View>
                <Text style={[styles.transactionValue, item.category?.isIncome && styles.incomeText]}>
                  {item.category?.isIncome ? '+' : '-'} {currency.format(item.value)}
                </Text>
                <Pressable onPress={() => confirmDeleteTransaction(item)} style={styles.deleteButton}>
                  <MaterialIcons name="delete-outline" size={20} color="#BE123C" />
                </Pressable>
              </Pressable>
            )}
          />
        </View>
      )}

      {activeTab === 'summary' && (
        <ScrollView contentContainerStyle={styles.summaryContent}>
          <View style={styles.summaryGrid}>
            <SummaryItem label="Receitas" value={currency.format(totals.income)} tone="income" />
            <SummaryItem label="Despesas" value={currency.format(totals.expense)} tone="expense" />
            <SummaryItem label="Saldo" value={currency.format(totals.income - totals.expense)} tone="balance" />
          </View>
          <View style={styles.chartPanel}>
            <PieChart data={chartData} />
            <View style={styles.legend}>
              {chartData.map((item) => (
                <View key={item.label} style={styles.legendLine}>
                  <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                  <Text style={styles.legendText}>{item.label}</Text>
                  <Text style={styles.legendValue}>{currency.format(item.value)}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      {activeTab === 'categories' && (
        <View style={styles.content}>
          <Pressable onPress={() => setCategoryModal(true)} style={styles.primaryButton}>
            <MaterialIcons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.primaryButtonText}>Nova categoria</Text>
          </Pressable>
          <FlatList
            contentContainerStyle={styles.listContent}
            data={categories}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.categoryRow}>
                <View style={[styles.categoryIcon, { backgroundColor: item.background }]}>
                  <MaterialIcons name={item.icon} size={20} color="#0F172A" />
                </View>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionTitle}>{item.displayName}</Text>
                  <Text style={styles.transactionMeta}>{item.isIncome ? 'Receita' : 'Despesa'} - {item.isDefault ? 'padrao' : 'customizada'}</Text>
                </View>
              </View>
            )}
          />
        </View>
      )}

      <TransactionModal
        categories={categories}
        form={transactionForm}
        onChange={setTransactionForm}
        onClose={() => setTransactionModal(false)}
        onSave={saveTransaction}
        title={editingTransaction ? 'Editar transacao' : 'Nova transacao'}
        visible={transactionModal}
      />
      <CategoryModal
        form={categoryForm}
        onChange={setCategoryForm}
        onClose={() => setCategoryModal(false)}
        onSave={saveCategory}
        visible={categoryModal}
      />
    </SafeAreaView>
  );
}

function TabButton({ active, icon, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.tabButton, active && styles.tabButtonActive]}>
      <MaterialIcons name={icon} size={20} color={active ? '#FFFFFF' : '#475569'} />
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function SummaryItem({ label, value, tone }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, styles[`${tone}Text`]]}>{value}</Text>
    </View>
  );
}

function PieChart({ data }) {
  const total = data.reduce((acc, item) => acc + item.value, 0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  if (!total) {
    return (
      <View style={styles.emptyChart}>
        <MaterialIcons name="pie-chart" size={72} color="#94A3B8" />
        <Text style={styles.emptyText}>Sem despesas para o grafico.</Text>
      </View>
    );
  }

  return (
    <Svg width={190} height={190} viewBox="0 0 190 190">
      <Circle cx="95" cy="95" r={radius} fill="transparent" stroke="#E2E8F0" strokeWidth="28" />
      {data.map((item) => {
        const dash = (item.value / total) * circumference;
        const circle = (
          <Circle
            key={item.label}
            cx="95"
            cy="95"
            r={radius}
            fill="transparent"
            stroke={item.color}
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeDashoffset={-offset}
            strokeLinecap="round"
            strokeWidth="28"
            transform="rotate(-90 95 95)"
          />
        );
        offset += dash;
        return circle;
      })}
    </Svg>
  );
}

function TransactionModal({ categories, form, onChange, onClose, onSave, title, visible }) {
  return (
    <Modal animationType="slide" transparent visible={visible}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalPanel}>
          <Text style={styles.modalTitle}>{title}</Text>
          <TextInput
            onChangeText={(description) => onChange((current) => ({ ...current, description }))}
            placeholder="Descricao"
            style={styles.input}
            value={form.description}
          />
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={(value) => onChange((current) => ({ ...current, value }))}
            placeholder="Valor"
            style={styles.input}
            value={form.value}
          />
          <TextInput
            onChangeText={(date) => onChange((current) => ({ ...current, date }))}
            placeholder="AAAA-MM-DD"
            style={styles.input}
            value={form.date}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPicker}>
            {categories.map((category) => (
              <Pressable
                key={category.id}
                onPress={() => onChange((current) => ({ ...current, categoryId: category.id }))}
                style={[
                  styles.categoryChip,
                  form.categoryId === category.id && styles.categoryChipActive
                ]}
              >
                <Text style={styles.categoryChipText}>{category.displayName}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View style={styles.modalActions}>
            <Pressable onPress={onClose} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Cancelar</Text>
            </Pressable>
            <Pressable onPress={onSave} style={styles.primaryButton}>
              <MaterialIcons name="save" size={20} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Salvar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function CategoryModal({ form, onChange, onClose, onSave, visible }) {
  return (
    <Modal animationType="slide" transparent visible={visible}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalPanel}>
          <Text style={styles.modalTitle}>Nova categoria</Text>
          <TextInput
            autoCapitalize="none"
            onChangeText={(name) => onChange((current) => ({ ...current, name }))}
            placeholder="Nome interno. Ex: health"
            style={styles.input}
            value={form.name}
          />
          <TextInput
            onChangeText={(displayName) => onChange((current) => ({ ...current, displayName }))}
            placeholder="Nome exibido"
            style={styles.input}
            value={form.displayName}
          />
          <TextInput
            onChangeText={(icon) => onChange((current) => ({ ...current, icon }))}
            placeholder="Icone MaterialIcons"
            style={styles.input}
            value={form.icon}
          />
          <TextInput
            autoCapitalize="characters"
            onChangeText={(background) => onChange((current) => ({ ...current, background }))}
            placeholder="#C7D2FE"
            style={styles.input}
            value={form.background}
          />
          <Pressable
            onPress={() => onChange((current) => ({ ...current, isIncome: !current.isIncome }))}
            style={styles.toggleRow}
          >
            <MaterialIcons
              name={form.isIncome ? 'check-box' : 'check-box-outline-blank'}
              size={22}
              color="#0F766E"
            />
            <Text style={styles.toggleText}>Categoria de receita</Text>
          </Pressable>
          <View style={styles.modalActions}>
            <Pressable onPress={onClose} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Cancelar</Text>
            </Pressable>
            <Pressable onPress={onSave} style={styles.primaryButton}>
              <MaterialIcons name="save" size={20} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Salvar</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC'
  },
  loginScreen: {
    flex: 1,
    justifyContent: 'center',
    padding: 20
  },
  loginPanel: {
    gap: 14
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#CCFBF1'
  },
  loginTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0F172A'
  },
  loginSubtitle: {
    fontSize: 15,
    color: '#475569',
    marginBottom: 12
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    color: '#0F172A'
  },
  primaryButton: {
    minHeight: 46,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#0F766E'
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700'
  },
  header: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0F172A'
  },
  period: {
    color: '#64748B',
    marginTop: 3
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#E2E8F0'
  },
  filters: {
    gap: 12,
    paddingHorizontal: 20
  },
  filterChip: {
    paddingHorizontal: 14,
    height: 36,
    justifyContent: 'center',
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#E2E8F0'
  },
  filterChipActive: {
    backgroundColor: '#134E4A'
  },
  filterText: {
    color: '#334155',
    fontWeight: '700'
  },
  filterTextActive: {
    color: '#FFFFFF'
  },
  yearControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12
  },
  iconButtonSmall: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#E2E8F0'
  },
  yearText: {
    minWidth: 64,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A'
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    padding: 20
  },
  tabButton: {
    flex: 1,
    height: 42,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#E2E8F0'
  },
  tabButtonActive: {
    backgroundColor: '#0F766E'
  },
  tabText: {
    color: '#475569',
    fontWeight: '800'
  },
  tabTextActive: {
    color: '#FFFFFF'
  },
  loader: {
    marginTop: 12
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 14
  },
  listContent: {
    gap: 10,
    paddingBottom: 30
  },
  transactionCard: {
    minHeight: 74,
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  transactionInfo: {
    flex: 1
  },
  transactionTitle: {
    color: '#0F172A',
    fontWeight: '800',
    fontSize: 15
  },
  transactionMeta: {
    color: '#64748B',
    marginTop: 2
  },
  transactionValue: {
    color: '#BE123C',
    fontWeight: '900'
  },
  incomeText: {
    color: '#047857'
  },
  expenseText: {
    color: '#BE123C'
  },
  balanceText: {
    color: '#0F766E'
  },
  deleteButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center'
  },
  emptyText: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 24
  },
  summaryContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 16
  },
  summaryGrid: {
    gap: 10
  },
  summaryItem: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  summaryLabel: {
    color: '#64748B',
    fontWeight: '700'
  },
  summaryValue: {
    marginTop: 4,
    fontSize: 22,
    fontWeight: '900'
  },
  chartPanel: {
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  emptyChart: {
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center'
  },
  legend: {
    alignSelf: 'stretch',
    gap: 8
  },
  legendLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6
  },
  legendText: {
    flex: 1,
    color: '#334155',
    fontWeight: '700'
  },
  legendValue: {
    color: '#0F172A',
    fontWeight: '800'
  },
  categoryRow: {
    minHeight: 66,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end'
  },
  modalPanel: {
    padding: 20,
    gap: 12,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: '#F8FAFC'
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A'
  },
  categoryPicker: {
    maxHeight: 44
  },
  categoryChip: {
    height: 38,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    marginRight: 8
  },
  categoryChipActive: {
    backgroundColor: '#99F6E4'
  },
  categoryChipText: {
    color: '#134E4A',
    fontWeight: '800'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10
  },
  secondaryButton: {
    minHeight: 46,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E2E8F0'
  },
  secondaryButtonText: {
    color: '#334155',
    fontWeight: '800'
  },
  toggleRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  toggleText: {
    color: '#334155',
    fontWeight: '700'
  }
});
