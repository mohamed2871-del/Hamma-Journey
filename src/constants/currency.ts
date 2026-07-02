import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import AsyncStorage from '../storage/safeAsyncStorage';

export const BASE_CURRENCY = 'TND';
export const CURRENCY_NAME = 'Dinar tunisien';
export const CURRENCY_SYMBOL = 'DT';

export type TransactionType = 'income' | 'expense';

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  note: string;
  date: string;
  createdAt: string;
};

export type NewTransaction = Omit<Transaction, 'createdAt' | 'id'>;

export type SavingsGoal = {
  id: string;
  name: string;
  targetAmount: number;
  createdAt: string;
  updatedAt: string;
};

export type NewSavingsGoal = {
  name: string;
  targetAmount: number;
};

export type SavingsDeposit = {
  id: string;
  goalId: string;
  amount: number;
  note: string;
  date: string;
  createdAt: string;
};

export type NewSavingsDeposit = Omit<SavingsDeposit, 'createdAt' | 'id'>;

export type FixedExpenseCategory =
  | 'debt'
  | 'internet'
  | 'other'
  | 'phone'
  | 'rent'
  | 'subscriptions'
  | 'transport';

export type MonthlyFixedExpense = {
  id: string;
  monthKey: string;
  name: string;
  category: FixedExpenseCategory;
  amount: number;
  dueDate: string;
  paid: boolean;
  paidAt?: string;
  createdAt: string;
};

export type NewMonthlyFixedExpense = Omit<
  MonthlyFixedExpense,
  'createdAt' | 'id' | 'paid' | 'paidAt'
>;

export type DebtStatus = 'paid' | 'unpaid';

export type Debt = {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  notes: string;
  status: DebtStatus;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type NewDebt = Omit<Debt, 'createdAt' | 'id' | 'paidAt' | 'status' | 'updatedAt'>;

export type GymEntry = {
  id: string;
  date: string;
  protein: number;
  carbs: number;
  fat: number;
  createdAt: string;
  updatedAt: string;
};

export type NewGymEntry = Omit<GymEntry, 'createdAt' | 'id' | 'updatedAt'>;

export type GymMonthlyGoal = {
  id: string;
  monthKey: string;
  proteinTarget: number;
  carbsTarget: number;
  fatTarget: number;
  createdAt: string;
  updatedAt: string;
};

export type NewGymMonthlyGoal = Omit<GymMonthlyGoal, 'createdAt' | 'id' | 'updatedAt'>;

export type GymWeightEntry = {
  id: string;
  date: string;
  weight: number;
  createdAt: string;
  updatedAt: string;
};

export type NewGymWeightEntry = Omit<GymWeightEntry, 'createdAt' | 'id' | 'updatedAt'>;

export type PrayerName = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';

export type PrayerDay = {
  id: string;
  date: string;
  prayers: Record<PrayerName, boolean>;
  createdAt: string;
  updatedAt: string;
};

export type MonthlyHistoryEntry = {
  monthKey: string;
  label: string;
  incomeTotal: number;
  expensesTotal: number;
  savingsTotal: number;
  debtsPaidTotal: number;
  debtsUnpaidTotal: number;
  debtCount: number;
  fixedExpensesTotal: number;
  fixedExpensesPaid: number;
  fixedExpensesRemaining: number;
  gymEntryCount: number;
  gymWeightEntryCount: number;
  prayerDayCount: number;
  balance: number;
  transactionCount: number;
  savingsDepositCount: number;
  updatedAt: string;
};

type FinanceStore = {
  debts: Debt[];
  fixedExpenses: MonthlyFixedExpense[];
  fixedExpenseMonths: string[];
  gymEntries: GymEntry[];
  gymMonthlyGoals: GymMonthlyGoal[];
  gymWeightEntries: GymWeightEntry[];
  monthlyHistory: MonthlyHistoryEntry[];
  prayerDays: PrayerDay[];
  savingsDeposits: SavingsDeposit[];
  savingsGoals: SavingsGoal[];
  transactions: Transaction[];
  version: 3;
};

type CategorySpend = {
  category: string;
  amount: number;
  percentage: number;
};

export type PeriodRange = {
  endDate: string;
  label: string;
  startDate: string;
};

export type PeriodSummary = MonthlyHistoryEntry & {
  debts: Debt[];
  endDate: string;
  fixedExpenses: MonthlyFixedExpense[];
  gymEntries: GymEntry[];
  gymWeightEntries: GymWeightEntry[];
  prayerDays: PrayerDay[];
  savingsDeposits: SavingsDeposit[];
  spendingByCategory: CategorySpend[];
  startDate: string;
  transactions: Transaction[];
};

type WeeklySpend = {
  amount: number;
  date: string;
  label: string;
};

export type MonthSummary = MonthlyHistoryEntry & {
  debts: Debt[];
  fixedExpenses: MonthlyFixedExpense[];
  gymEntries: GymEntry[];
  gymGoal?: GymMonthlyGoal;
  gymWeightEntries: GymWeightEntry[];
  prayerDays: PrayerDay[];
  savingsDeposits: SavingsDeposit[];
  transactions: Transaction[];
};

type FinanceContextValue = {
  addDebt: (debt: NewDebt) => void;
  addFixedExpense: (expense: NewMonthlyFixedExpense) => void;
  addGymEntry: (entry: NewGymEntry) => void;
  addGymWeightEntry: (entry: NewGymWeightEntry) => void;
  addSavingsDeposit: (deposit: NewSavingsDeposit) => void;
  addTransaction: (transaction: NewTransaction) => void;
  availableMonthKeys: string[];
  balance: number;
  clearLocalData: () => void;
  createFixedExpenseMonth: (monthKey: string) => void;
  createPrayerDay: (date: string) => void;
  createSavingsGoal: (goal: NewSavingsGoal) => void;
  currentMonthKey: string;
  debts: Debt[];
  expenseCategories: string[];
  fixedExpenseCategories: FixedExpenseCategory[];
  fixedExpenses: MonthlyFixedExpense[];
  fixedExpenseMonths: string[];
  formatDateLabel: (date: string) => string;
  formatMoney: (amount: number) => string;
  formatMonthLabel: (monthKey: string) => string;
  getFixedExpensesForMonth: (monthKey: string) => MonthlyFixedExpense[];
  getGymEntryForDate: (date: string) => GymEntry | undefined;
  getGymEntriesForMonth: (monthKey: string) => GymEntry[];
  getGymGoalForMonth: (monthKey: string) => GymMonthlyGoal | undefined;
  getGymWeightEntriesForMonth: (monthKey: string) => GymWeightEntry[];
  getMonthSummary: (monthKey: string) => MonthSummary;
  getPeriodSummary: (range: PeriodRange) => PeriodSummary;
  getPrayerDayForDate: (date: string) => PrayerDay | undefined;
  getPrayerDaysForMonth: (monthKey: string) => PrayerDay[];
  getSavingsDepositsForGoal: (goalId: string) => SavingsDeposit[];
  goalAmount: number;
  goalProgress: number;
  gymEntries: GymEntry[];
  gymMonthlyGoals: GymMonthlyGoal[];
  gymWeightEntries: GymWeightEntry[];
  incomeCategories: string[];
  isHydrated: boolean;
  monthExpenses: number;
  monthIncome: number;
  monthlyHistory: MonthlyHistoryEntry[];
  prayerDays: PrayerDay[];
  prayerNames: PrayerName[];
  recentTransactions: Transaction[];
  savedAmount: number;
  savingsDeposits: SavingsDeposit[];
  savingsGoals: SavingsGoal[];
  setGoalAmount: (amount: number) => void;
  spendingByCategory: CategorySpend[];
  today: string;
  todayExpenses: number;
  todayIncome: number;
  totalUnpaidDebts: number;
  toggleDebtPaid: (debtId: string) => void;
  toggleFixedExpensePaid: (expenseId: string) => void;
  togglePrayer: (date: string, prayer: PrayerName) => void;
  transactions: Transaction[];
  deleteGymEntry: (entryId: string) => void;
  deleteGymWeightEntry: (entryId: string) => void;
  upsertGymEntry: (entry: NewGymEntry) => void;
  upsertGymMonthlyGoal: (goal: NewGymMonthlyGoal) => void;
  updateGymEntry: (entryId: string, entry: NewGymEntry) => void;
  updateSavingsGoalTarget: (goalId: string, targetAmount: number) => void;
  weeklySpending: WeeklySpend[];
};

const STORAGE_KEY = '@hamma-money/finance-store-v1';
const STORE_VERSION = 3;

const INCOME_CATEGORIES = ['Salaire', 'Freelance', 'Cadeau', 'Investissement'];
const EXPENSE_CATEGORIES = [
  'Alimentation',
  'Transport',
  'Factures',
  'Achats',
  'Santé',
  'Maison',
  'Cigarettes',
  'Café',
  'Sortie',
  'Snacks',
];
const FIXED_EXPENSE_CATEGORIES: FixedExpenseCategory[] = [
  'rent',
  'internet',
  'phone',
  'transport',
  'debt',
  'subscriptions',
  'other',
];
const PRAYER_NAMES: PrayerName[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const EMPTY_STORE: FinanceStore = {
  debts: [],
  fixedExpenses: [],
  fixedExpenseMonths: [],
  gymEntries: [],
  gymMonthlyGoals: [],
  gymWeightEntries: [],
  monthlyHistory: [],
  prayerDays: [],
  savingsDeposits: [],
  savingsGoals: [],
  transactions: [],
  version: STORE_VERSION,
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyPrayers(): Record<PrayerName, boolean> {
  return PRAYER_NAMES.reduce(
    (prayers, prayer) => ({
      ...prayers,
      [prayer]: false,
    }),
    {} as Record<PrayerName, boolean>,
  );
}

function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getMonthKey(dateString: string) {
  return dateString.slice(0, 7);
}

function getCurrentMonthKey() {
  return getMonthKey(toDateString(new Date()));
}

function dateFromToday(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return toDateString(date);
}

function sumTransactions(transactions: Transaction[], type?: TransactionType) {
  return transactions
    .filter((transaction) => (type ? transaction.type === type : true))
    .reduce((total, transaction) => total + transaction.amount, 0);
}

function sumSavingsDeposits(deposits: SavingsDeposit[]) {
  return deposits.reduce((total, deposit) => total + deposit.amount, 0);
}

function sumFixedExpenses(expenses: MonthlyFixedExpense[], paidOnly = false) {
  return expenses
    .filter((expense) => (paidOnly ? expense.paid : true))
    .reduce((total, expense) => total + expense.amount, 0);
}

function sumDebts(debts: Debt[], status?: DebtStatus) {
  return debts
    .filter((debt) => (status ? debt.status === status : true))
    .reduce((total, debt) => total + debt.amount, 0);
}

function isDateInRange(dateString: string | undefined, range: PeriodRange) {
  if (!dateString) {
    return false;
  }

  return dateString >= range.startDate && dateString <= range.endDate;
}

function isFixedExpensePaidInRange(expense: MonthlyFixedExpense, range: PeriodRange) {
  return expense.paid && isDateInRange(expense.paidAt, range);
}

function isDebtPaidInRange(debt: Debt, range: PeriodRange) {
  return debt.status === 'paid' && isDateInRange(debt.paidAt, range);
}

function getMonthRange(monthKey: string): PeriodRange {
  const [year, month] = monthKey.split('-').map(Number);
  const startDate = `${monthKey}-01`;
  const endDate = toDateString(new Date(year, month, 0));

  return {
    endDate,
    label: formatMonthLabel(monthKey),
    startDate,
  };
}

function getTodayRange() {
  const today = toDateString(new Date());

  return {
    endDate: today,
    label: "Aujourd'hui",
    startDate: today,
  };
}

function getCurrentWeekRange() {
  const now = new Date();
  const dayOffset = (now.getDay() + 6) % 7;
  const start = new Date(now);
  start.setDate(now.getDate() - dayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    endDate: toDateString(end),
    label: 'Cette semaine',
    startDate: toDateString(start),
  };
}

function sortByDateDesc<T extends { date?: string; dueDate?: string; createdAt?: string }>(
  first: T,
  second: T,
) {
  const firstDate = first.date ?? first.dueDate ?? first.createdAt ?? '';
  const secondDate = second.date ?? second.dueDate ?? second.createdAt ?? '';

  return secondDate.localeCompare(firstDate);
}

export function formatDateLabel(dateString: string) {
  const date = new Date(`${dateString}T12:00:00`);
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatMonthLabel(monthKey: string) {
  const date = new Date(`${monthKey}-01T12:00:00`);
  const label = date.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatMoney(amount: number) {
  const formattedAmount = Math.abs(amount).toLocaleString('fr-FR', {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });

  return `${amount < 0 ? '-' : ''}${formattedAmount} ${CURRENCY_SYMBOL}`;
}

function buildCategorySpend(entries: Array<{ amount: number; category: string }>) {
  const totals = entries.reduce<Record<string, number>>(
    (categoryTotals, entry) => ({
      ...categoryTotals,
      [entry.category]: (categoryTotals[entry.category] ?? 0) + entry.amount,
    }),
    {},
  );
  const total = Object.values(totals).reduce((sum, amount) => sum + amount, 0);

  return Object.entries(totals)
    .map(([category, amount]) => ({
      amount,
      category,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
    }))
    .sort((first, second) => second.amount - first.amount);
}

function buildPeriodSummary(store: FinanceStore, range: PeriodRange): PeriodSummary {
  const transactions = store.transactions.filter((transaction) =>
    isDateInRange(transaction.date, range),
  );
  const savingsDeposits = store.savingsDeposits.filter((deposit) =>
    isDateInRange(deposit.date, range),
  );
  const fixedExpenses = store.fixedExpenses.filter(
    (expense) =>
      isDateInRange(expense.dueDate, range) || isFixedExpensePaidInRange(expense, range),
  );
  const paidFixedExpenses = store.fixedExpenses.filter(
    (expense) => isFixedExpensePaidInRange(expense, range),
  );
  const debts = store.debts.filter(
    (debt) => isDateInRange(debt.dueDate, range) || isDebtPaidInRange(debt, range),
  );
  const paidDebts = store.debts.filter((debt) => isDebtPaidInRange(debt, range));
  const gymEntries = store.gymEntries.filter((entry) => isDateInRange(entry.date, range));
  const gymWeightEntries = store.gymWeightEntries.filter((entry) =>
    isDateInRange(entry.date, range),
  );
  const prayerDays = store.prayerDays.filter((day) => isDateInRange(day.date, range));
  const incomeTotal = sumTransactions(transactions, 'income');
  const transactionExpenseEntries = transactions
    .filter((transaction) => transaction.type === 'expense')
    .map((transaction) => ({
      amount: transaction.amount,
      category: transaction.category,
    }));
  const expenseEntries = transactionExpenseEntries;
  const expensesTotal = expenseEntries.reduce((total, entry) => total + entry.amount, 0);
  const fixedExpensesTotal = sumFixedExpenses(fixedExpenses);
  const fixedExpensesPaid = sumFixedExpenses(paidFixedExpenses);
  const savingsTotal = sumSavingsDeposits(savingsDeposits);
  const debtsPaidTotal = sumDebts(paidDebts);
  const debtsUnpaidTotal = sumDebts(debts.filter((debt) => debt.status === 'unpaid'));

  return {
    balance: incomeTotal - expensesTotal,
    debtCount: debts.length,
    debts: [...debts].sort(sortByDateDesc),
    debtsPaidTotal,
    debtsUnpaidTotal,
    endDate: range.endDate,
    expensesTotal,
    fixedExpenses: [...fixedExpenses].sort(sortByDateDesc),
    fixedExpensesPaid,
    fixedExpensesRemaining: fixedExpensesTotal - fixedExpensesPaid,
    fixedExpensesTotal,
    gymEntries: [...gymEntries].sort(sortByDateDesc),
    gymEntryCount: gymEntries.length,
    gymWeightEntries: [...gymWeightEntries].sort(sortByDateDesc),
    gymWeightEntryCount: gymWeightEntries.length,
    incomeTotal,
    label: range.label,
    monthKey: getMonthKey(range.startDate),
    prayerDayCount: prayerDays.length,
    prayerDays: [...prayerDays].sort(sortByDateDesc),
    savingsDepositCount: savingsDeposits.length,
    savingsDeposits: [...savingsDeposits].sort(sortByDateDesc),
    savingsTotal,
    spendingByCategory: buildCategorySpend(expenseEntries),
    startDate: range.startDate,
    transactionCount: transactions.length,
    transactions: [...transactions].sort(sortByDateDesc),
    updatedAt: new Date().toISOString(),
  };
}

function buildMonthSummary(store: FinanceStore, monthKey: string): MonthSummary {
  const range = getMonthRange(monthKey);
  const periodSummary = buildPeriodSummary(store, range);
  const fixedExpenses = store.fixedExpenses.filter(
    (expense) =>
      expense.monthKey === monthKey ||
      expense.dueDate.startsWith(monthKey),
  );
  const debts = store.debts.filter(
    (debt) =>
      debt.dueDate.startsWith(monthKey) ||
      (debt.status === 'paid' && debt.paidAt?.startsWith(monthKey)),
  );
  const gymGoal = store.gymMonthlyGoals.find((goal) => goal.monthKey === monthKey);
  const paidFixedExpenses = fixedExpenses.filter((expense) => expense.paid);
  const fixedExpensesTotal = sumFixedExpenses(fixedExpenses);
  const fixedExpensesPaid = sumFixedExpenses(paidFixedExpenses);
  const paidDebts = store.debts.filter(
    (debt) => debt.status === 'paid' && debt.paidAt?.startsWith(monthKey),
  );
  const debtsUnpaidTotal = sumDebts(debts, 'unpaid');
  const gymWeightEntries = store.gymWeightEntries
    .filter((entry) => entry.date.startsWith(monthKey))
    .sort(sortByDateDesc);
  const prayerDays = store.prayerDays
    .filter((day) => day.date.startsWith(monthKey))
    .sort(sortByDateDesc);

  return {
    balance: periodSummary.balance,
    debtCount: debts.length,
    debts: [...debts].sort(sortByDateDesc),
    debtsPaidTotal: sumDebts(paidDebts),
    debtsUnpaidTotal,
    expensesTotal: periodSummary.expensesTotal,
    fixedExpenses,
    fixedExpensesPaid,
    fixedExpensesRemaining: fixedExpensesTotal - fixedExpensesPaid,
    fixedExpensesTotal,
    gymEntries: periodSummary.gymEntries,
    gymEntryCount: periodSummary.gymEntryCount,
    gymGoal,
    gymWeightEntries,
    gymWeightEntryCount: gymWeightEntries.length,
    incomeTotal: periodSummary.incomeTotal,
    label: formatMonthLabel(monthKey),
    monthKey,
    prayerDayCount: prayerDays.length,
    prayerDays,
    savingsDepositCount: periodSummary.savingsDepositCount,
    savingsDeposits: periodSummary.savingsDeposits,
    savingsTotal: periodSummary.savingsTotal,
    transactionCount: periodSummary.transactionCount,
    transactions: periodSummary.transactions,
    updatedAt: new Date().toISOString(),
  };
}

function collectMonthKeys(store: FinanceStore) {
  const monthKeys = new Set<string>([getCurrentMonthKey()]);

  store.transactions.forEach((transaction) => monthKeys.add(getMonthKey(transaction.date)));
  store.savingsDeposits.forEach((deposit) => monthKeys.add(getMonthKey(deposit.date)));
  store.debts.forEach((debt) => {
    monthKeys.add(getMonthKey(debt.dueDate));

    if (debt.paidAt) {
      monthKeys.add(getMonthKey(debt.paidAt));
    }
  });
  store.fixedExpenses.forEach((expense) => {
    monthKeys.add(expense.monthKey);
    monthKeys.add(getMonthKey(expense.dueDate));

    if (expense.paidAt) {
      monthKeys.add(getMonthKey(expense.paidAt));
    }
  });
  store.fixedExpenseMonths.forEach((monthKey) => monthKeys.add(monthKey));
  store.gymEntries.forEach((entry) => monthKeys.add(getMonthKey(entry.date)));
  store.gymMonthlyGoals.forEach((goal) => monthKeys.add(goal.monthKey));
  store.gymWeightEntries.forEach((entry) => monthKeys.add(getMonthKey(entry.date)));
  store.prayerDays.forEach((day) => monthKeys.add(getMonthKey(day.date)));

  return [...monthKeys].sort((first, second) => second.localeCompare(first));
}

function buildMonthlyHistory(store: FinanceStore): MonthlyHistoryEntry[] {
  return collectMonthKeys(store).map((monthKey) => {
    const summary = buildMonthSummary(store, monthKey);
    const {
      fixedExpenses,
      debts,
      gymEntries,
      gymGoal,
      gymWeightEntries,
      prayerDays,
      savingsDeposits,
      transactions,
      ...historyEntry
    } = summary;

    return historyEntry;
  });
}

function withMonthlyHistory(store: FinanceStore): FinanceStore {
  return {
    ...store,
    monthlyHistory: buildMonthlyHistory(store),
  };
}

function normalizeStore(value: unknown): FinanceStore {
  if (!value || typeof value !== 'object') {
    return EMPTY_STORE;
  }

  const partialStore = value as Partial<FinanceStore>;

  return withMonthlyHistory({
    debts: Array.isArray(partialStore.debts) ? partialStore.debts : [],
    fixedExpenses: Array.isArray(partialStore.fixedExpenses) ? partialStore.fixedExpenses : [],
    fixedExpenseMonths: Array.isArray(partialStore.fixedExpenseMonths)
      ? partialStore.fixedExpenseMonths
      : [],
    gymEntries: Array.isArray(partialStore.gymEntries) ? partialStore.gymEntries : [],
    gymMonthlyGoals: Array.isArray(partialStore.gymMonthlyGoals)
      ? partialStore.gymMonthlyGoals
      : [],
    gymWeightEntries: Array.isArray(partialStore.gymWeightEntries)
      ? partialStore.gymWeightEntries
      : [],
    monthlyHistory: Array.isArray(partialStore.monthlyHistory) ? partialStore.monthlyHistory : [],
    prayerDays: Array.isArray(partialStore.prayerDays) ? partialStore.prayerDays : [],
    savingsDeposits: Array.isArray(partialStore.savingsDeposits)
      ? partialStore.savingsDeposits
      : [],
    savingsGoals: Array.isArray(partialStore.savingsGoals) ? partialStore.savingsGoals : [],
    transactions: Array.isArray(partialStore.transactions) ? partialStore.transactions : [],
    version: STORE_VERSION,
  });
}

async function persistStore(store: FinanceStore) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<FinanceStore>(EMPTY_STORE);
  const [isHydrated, setIsHydrated] = useState(false);
  const storeRef = useRef<FinanceStore>(EMPTY_STORE);
  const hasHydratedRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateStore() {
      try {
        const storedValue = await AsyncStorage.getItem(STORAGE_KEY);

        if (!isMounted) {
          return;
        }

        const hydratedStore = storedValue ? normalizeStore(JSON.parse(storedValue)) : EMPTY_STORE;
        storeRef.current = hydratedStore;
        hasHydratedRef.current = true;
        setStore(hydratedStore);
      } catch {
        if (isMounted) {
          storeRef.current = EMPTY_STORE;
          hasHydratedRef.current = true;
          setStore(EMPTY_STORE);
        }
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    }

    void hydrateStore();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateStore = useCallback((updater: (currentStore: FinanceStore) => FinanceStore) => {
    setStore((currentStore) => {
      const baseStore = hasHydratedRef.current ? currentStore : storeRef.current;
      const nextStore = withMonthlyHistory(updater(baseStore));
      storeRef.current = nextStore;

      if (hasHydratedRef.current) {
        void persistStore(nextStore);
      }

      return nextStore;
    });
  }, []);

  const addTransaction = useCallback(
    (transaction: NewTransaction) => {
      updateStore((currentStore) => ({
        ...currentStore,
        transactions: [
          {
            ...transaction,
            createdAt: new Date().toISOString(),
            id: createId('transaction'),
          },
          ...currentStore.transactions,
        ],
      }));
    },
    [updateStore],
  );

  const createSavingsGoal = useCallback(
    (goal: NewSavingsGoal) => {
      updateStore((currentStore) => ({
        ...currentStore,
        savingsGoals: [
          {
            ...goal,
            createdAt: new Date().toISOString(),
            id: createId('goal'),
            updatedAt: new Date().toISOString(),
          },
          ...currentStore.savingsGoals,
        ],
      }));
    },
    [updateStore],
  );

  const updateSavingsGoalTarget = useCallback(
    (goalId: string, targetAmount: number) => {
      updateStore((currentStore) => ({
        ...currentStore,
        savingsGoals: currentStore.savingsGoals.map((goal) =>
          goal.id === goalId
            ? {
                ...goal,
                targetAmount,
                updatedAt: new Date().toISOString(),
              }
            : goal,
        ),
      }));
    },
    [updateStore],
  );

  const setGoalAmount = useCallback(
    (amount: number) => {
      updateStore((currentStore) => {
        const [primaryGoal, ...otherGoals] = currentStore.savingsGoals;

        if (!primaryGoal) {
          if (amount <= 0) {
            return currentStore;
          }

          return {
            ...currentStore,
            savingsGoals: [
              {
                createdAt: new Date().toISOString(),
                id: createId('goal'),
                name: 'Objectif principal',
                targetAmount: amount,
                updatedAt: new Date().toISOString(),
              },
            ],
          };
        }

        return {
          ...currentStore,
          savingsGoals: [
            {
              ...primaryGoal,
              targetAmount: amount,
              updatedAt: new Date().toISOString(),
            },
            ...otherGoals,
          ],
        };
      });
    },
    [updateStore],
  );

  const addSavingsDeposit = useCallback(
    (deposit: NewSavingsDeposit) => {
      updateStore((currentStore) => ({
        ...currentStore,
        savingsDeposits: [
          {
            ...deposit,
            createdAt: new Date().toISOString(),
            id: createId('deposit'),
          },
          ...currentStore.savingsDeposits,
        ],
      }));
    },
    [updateStore],
  );

  const createFixedExpenseMonth = useCallback(
    (monthKey: string) => {
      updateStore((currentStore) => ({
        ...currentStore,
        fixedExpenseMonths: currentStore.fixedExpenseMonths.includes(monthKey)
          ? currentStore.fixedExpenseMonths
          : [monthKey, ...currentStore.fixedExpenseMonths],
      }));
    },
    [updateStore],
  );

  const addFixedExpense = useCallback(
    (expense: NewMonthlyFixedExpense) => {
      updateStore((currentStore) => ({
        ...currentStore,
        fixedExpenses: [
          {
            ...expense,
            createdAt: new Date().toISOString(),
            id: createId('fixed'),
            paid: false,
          },
          ...currentStore.fixedExpenses,
        ],
        fixedExpenseMonths: currentStore.fixedExpenseMonths.includes(expense.monthKey)
          ? currentStore.fixedExpenseMonths
          : [expense.monthKey, ...currentStore.fixedExpenseMonths],
      }));
    },
    [updateStore],
  );

  const toggleFixedExpensePaid = useCallback(
    (expenseId: string) => {
      updateStore((currentStore) => ({
        ...currentStore,
        fixedExpenses: currentStore.fixedExpenses.map((expense) =>
          expense.id === expenseId
            ? {
                ...expense,
                paid: !expense.paid,
                paidAt: expense.paid ? undefined : toDateString(new Date()),
              }
            : expense,
        ),
      }));
    },
    [updateStore],
  );

  const addDebt = useCallback(
    (debt: NewDebt) => {
      updateStore((currentStore) => ({
        ...currentStore,
        debts: [
          {
            ...debt,
            createdAt: new Date().toISOString(),
            id: createId('debt'),
            status: 'unpaid',
            updatedAt: new Date().toISOString(),
          },
          ...currentStore.debts,
        ],
      }));
    },
    [updateStore],
  );

  const toggleDebtPaid = useCallback(
    (debtId: string) => {
      updateStore((currentStore) => ({
        ...currentStore,
        debts: currentStore.debts.map((debt) =>
          debt.id === debtId
            ? {
                ...debt,
                paidAt: debt.status === 'paid' ? undefined : toDateString(new Date()),
                status: debt.status === 'paid' ? 'unpaid' : 'paid',
                updatedAt: new Date().toISOString(),
              }
            : debt,
        ),
      }));
    },
    [updateStore],
  );

  const addGymEntry = useCallback(
    (entry: NewGymEntry) => {
      updateStore((currentStore) => {
        const existingEntry = currentStore.gymEntries.find(
          (currentEntry) => currentEntry.date === entry.date,
        );

        return {
          ...currentStore,
          gymEntries: existingEntry
            ? currentStore.gymEntries.map((currentEntry) =>
                currentEntry.id === existingEntry.id
                  ? {
                      ...currentEntry,
                      ...entry,
                      updatedAt: new Date().toISOString(),
                    }
                  : currentEntry,
              )
            : [
                {
                  ...entry,
                  createdAt: new Date().toISOString(),
                  id: createId('gym'),
                  updatedAt: new Date().toISOString(),
                },
                ...currentStore.gymEntries,
              ],
        };
      });
    },
    [updateStore],
  );

  const updateGymEntry = useCallback(
    (entryId: string, entry: NewGymEntry) => {
      updateStore((currentStore) => {
        const existingEntryForDate = currentStore.gymEntries.find(
          (currentEntry) => currentEntry.date === entry.date && currentEntry.id !== entryId,
        );

        if (existingEntryForDate) {
          return {
            ...currentStore,
            gymEntries: currentStore.gymEntries
              .filter((currentEntry) => currentEntry.id !== entryId)
              .map((currentEntry) =>
                currentEntry.id === existingEntryForDate.id
                  ? {
                      ...currentEntry,
                      ...entry,
                      updatedAt: new Date().toISOString(),
                    }
                  : currentEntry,
              ),
          };
        }

        return {
          ...currentStore,
          gymEntries: currentStore.gymEntries.map((currentEntry) =>
            currentEntry.id === entryId
              ? {
                  ...currentEntry,
                  ...entry,
                  updatedAt: new Date().toISOString(),
                }
              : currentEntry,
          ),
        };
      });
    },
    [updateStore],
  );

  const deleteGymEntry = useCallback(
    (entryId: string) => {
      updateStore((currentStore) => ({
        ...currentStore,
        gymEntries: currentStore.gymEntries.filter((entry) => entry.id !== entryId),
      }));
    },
    [updateStore],
  );

  const addGymWeightEntry = useCallback(
    (entry: NewGymWeightEntry) => {
      updateStore((currentStore) => {
        const existingEntry = currentStore.gymWeightEntries.find(
          (currentEntry) => currentEntry.date === entry.date,
        );

        return {
          ...currentStore,
          gymWeightEntries: existingEntry
            ? currentStore.gymWeightEntries.map((currentEntry) =>
                currentEntry.id === existingEntry.id
                  ? {
                      ...currentEntry,
                      ...entry,
                      updatedAt: new Date().toISOString(),
                    }
                  : currentEntry,
              )
            : [
                {
                  ...entry,
                  createdAt: new Date().toISOString(),
                  id: createId('weight'),
                  updatedAt: new Date().toISOString(),
                },
                ...currentStore.gymWeightEntries,
              ],
        };
      });
    },
    [updateStore],
  );

  const deleteGymWeightEntry = useCallback(
    (entryId: string) => {
      updateStore((currentStore) => ({
        ...currentStore,
        gymWeightEntries: currentStore.gymWeightEntries.filter((entry) => entry.id !== entryId),
      }));
    },
    [updateStore],
  );

  const upsertGymMonthlyGoal = useCallback(
    (goal: NewGymMonthlyGoal) => {
      updateStore((currentStore) => {
        const existingGoal = currentStore.gymMonthlyGoals.find(
          (currentGoal) => currentGoal.monthKey === goal.monthKey,
        );

        return {
          ...currentStore,
          gymMonthlyGoals: existingGoal
            ? currentStore.gymMonthlyGoals.map((currentGoal) =>
                currentGoal.id === existingGoal.id
                  ? {
                      ...currentGoal,
                      ...goal,
                      updatedAt: new Date().toISOString(),
                    }
                  : currentGoal,
              )
            : [
                {
                  ...goal,
                  createdAt: new Date().toISOString(),
                  id: createId('gym-goal'),
                  updatedAt: new Date().toISOString(),
                },
                ...currentStore.gymMonthlyGoals,
              ],
        };
      });
    },
    [updateStore],
  );

  const createPrayerDay = useCallback(
    (date: string) => {
      updateStore((currentStore) => {
        const existingDay = currentStore.prayerDays.find((day) => day.date === date);

        if (existingDay) {
          return currentStore;
        }

        return {
          ...currentStore,
          prayerDays: [
            {
              createdAt: new Date().toISOString(),
              date,
              id: createId('prayer'),
              prayers: createEmptyPrayers(),
              updatedAt: new Date().toISOString(),
            },
            ...currentStore.prayerDays,
          ],
        };
      });
    },
    [updateStore],
  );

  const togglePrayer = useCallback(
    (date: string, prayer: PrayerName) => {
      updateStore((currentStore) => {
        const existingDay = currentStore.prayerDays.find((day) => day.date === date);

        if (!existingDay) {
          return {
            ...currentStore,
            prayerDays: [
              {
                createdAt: new Date().toISOString(),
                date,
                id: createId('prayer'),
                prayers: {
                  ...createEmptyPrayers(),
                  [prayer]: true,
                },
                updatedAt: new Date().toISOString(),
              },
              ...currentStore.prayerDays,
            ],
          };
        }

        return {
          ...currentStore,
          prayerDays: currentStore.prayerDays.map((day) =>
            day.id === existingDay.id
              ? {
                  ...day,
                  prayers: {
                    ...createEmptyPrayers(),
                    ...day.prayers,
                    [prayer]: !day.prayers[prayer],
                  },
                  updatedAt: new Date().toISOString(),
                }
              : day,
          ),
        };
      });
    },
    [updateStore],
  );

  const clearLocalData = useCallback(() => {
    storeRef.current = EMPTY_STORE;
    setStore(EMPTY_STORE);
    void persistStore(EMPTY_STORE);
  }, []);

  const value = useMemo<FinanceContextValue>(() => {
    const today = toDateString(new Date());
    const currentMonthKey = getCurrentMonthKey();
    const todayTransactions = store.transactions.filter((transaction) => transaction.date === today);
    const todayTransactionIncome = sumTransactions(todayTransactions, 'income');
    const todayTransactionExpenses = sumTransactions(todayTransactions, 'expense');
    const currentMonthSummary = buildPeriodSummary(store, getMonthRange(currentMonthKey));
    const totalIncome = sumTransactions(store.transactions, 'income');
    const totalTransactionExpenses = sumTransactions(store.transactions, 'expense');
    const totalPaidFixedExpenses = sumFixedExpenses(
      store.fixedExpenses.filter((expense) => expense.paid && expense.paidAt),
    );
    const totalPaidDebts = sumDebts(
      store.debts.filter((debt) => debt.status === 'paid' && debt.paidAt),
    );
    const totalSavings = sumSavingsDeposits(store.savingsDeposits);
    const totalUnpaidDebts = sumDebts(store.debts, 'unpaid');
    const monthSummary = buildMonthSummary(store, currentMonthKey);
    const totalSavingsTarget = store.savingsGoals.reduce(
      (total, goal) => total + goal.targetAmount,
      0,
    );
    const weeklySpending = Array.from({ length: 7 }, (_, index) => {
      const date = dateFromToday(index - 6);
      const daySummary = buildPeriodSummary(store, {
        endDate: date,
        label: formatDateLabel(date),
        startDate: date,
      });
      const label = new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
        weekday: 'short',
      });

      return {
        amount: daySummary.expensesTotal,
        date,
        label,
      };
    });
    const recentTransactions = [...store.transactions].sort(sortByDateDesc);
    const availableMonthKeys = collectMonthKeys(store);
    const getMonthSummary = (monthKey: string) => buildMonthSummary(store, monthKey);
    const getPeriodSummary = (range: PeriodRange) => buildPeriodSummary(store, range);
    const getFixedExpensesForMonth = (monthKey: string) =>
      store.fixedExpenses
        .filter((expense) => expense.monthKey === monthKey)
        .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
    const getGymEntryForDate = (date: string) =>
      store.gymEntries.find((entry) => entry.date === date);
    const getGymEntriesForMonth = (monthKey: string) =>
      store.gymEntries
        .filter((entry) => entry.date.startsWith(monthKey))
        .sort(sortByDateDesc);
    const getGymGoalForMonth = (monthKey: string) =>
      store.gymMonthlyGoals.find((goal) => goal.monthKey === monthKey);
    const getGymWeightEntriesForMonth = (monthKey: string) =>
      store.gymWeightEntries
        .filter((entry) => entry.date.startsWith(monthKey))
        .sort(sortByDateDesc);
    const getPrayerDayForDate = (date: string) =>
      store.prayerDays.find((day) => day.date === date);
    const getPrayerDaysForMonth = (monthKey: string) =>
      store.prayerDays
        .filter((day) => day.date.startsWith(monthKey))
        .sort(sortByDateDesc);
    const getSavingsDepositsForGoal = (goalId: string) =>
      store.savingsDeposits
        .filter((deposit) => deposit.goalId === goalId)
        .sort(sortByDateDesc);

    return {
      addDebt,
      addFixedExpense,
      addGymEntry,
      addGymWeightEntry,
      addSavingsDeposit,
      addTransaction,
      availableMonthKeys,
      balance: totalIncome - totalTransactionExpenses - totalPaidFixedExpenses - totalPaidDebts,
      clearLocalData,
      createFixedExpenseMonth,
      createPrayerDay,
      createSavingsGoal,
      currentMonthKey,
      debts: store.debts,
      expenseCategories: EXPENSE_CATEGORIES,
      fixedExpenseCategories: FIXED_EXPENSE_CATEGORIES,
      fixedExpenses: store.fixedExpenses,
      fixedExpenseMonths: store.fixedExpenseMonths,
      formatDateLabel,
      formatMoney,
      formatMonthLabel,
      getFixedExpensesForMonth,
      getGymEntryForDate,
      getGymEntriesForMonth,
      getGymGoalForMonth,
      getGymWeightEntriesForMonth,
      getMonthSummary,
      getPeriodSummary,
      getPrayerDayForDate,
      getPrayerDaysForMonth,
      getSavingsDepositsForGoal,
      goalAmount: totalSavingsTarget,
      goalProgress: totalSavingsTarget > 0 ? Math.min(totalSavings / totalSavingsTarget, 1) : 0,
      gymEntries: store.gymEntries,
      gymMonthlyGoals: store.gymMonthlyGoals,
      gymWeightEntries: store.gymWeightEntries,
      incomeCategories: INCOME_CATEGORIES,
      isHydrated,
      monthExpenses: currentMonthSummary.expensesTotal,
      monthIncome: currentMonthSummary.incomeTotal,
      monthlyHistory: store.monthlyHistory,
      prayerDays: store.prayerDays,
      prayerNames: PRAYER_NAMES,
      recentTransactions,
      savedAmount: totalSavings,
      savingsDeposits: store.savingsDeposits,
      savingsGoals: store.savingsGoals,
      setGoalAmount,
      spendingByCategory: currentMonthSummary.spendingByCategory,
      today,
      todayExpenses: todayTransactionExpenses,
      todayIncome: todayTransactionIncome,
      totalUnpaidDebts,
      toggleDebtPaid,
      toggleFixedExpensePaid,
      togglePrayer,
      transactions: store.transactions,
      deleteGymEntry,
      deleteGymWeightEntry,
      upsertGymEntry: addGymEntry,
      upsertGymMonthlyGoal,
      updateGymEntry,
      updateSavingsGoalTarget,
      weeklySpending,
    };
  }, [
    addDebt,
    addFixedExpense,
    addGymEntry,
    addGymWeightEntry,
    addSavingsDeposit,
    addTransaction,
    clearLocalData,
    createFixedExpenseMonth,
    createPrayerDay,
    createSavingsGoal,
    deleteGymEntry,
    deleteGymWeightEntry,
    isHydrated,
    setGoalAmount,
    store,
    toggleDebtPaid,
    toggleFixedExpensePaid,
    togglePrayer,
    updateGymEntry,
    upsertGymMonthlyGoal,
    updateSavingsGoalTarget,
  ]);

  return createElement(FinanceContext.Provider, { value }, children);
}

export function useFinance() {
  const finance = useContext(FinanceContext);

  if (!finance) {
    throw new Error('useFinance must be used inside FinanceProvider');
  }

  return finance;
}
