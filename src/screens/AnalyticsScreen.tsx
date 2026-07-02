import { useMemo, useState, type ComponentProps } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View, type DimensionValue } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance, type PeriodRange } from '../constants/currency';
import { colors } from '../theme/colors';

type IconName = ComponentProps<typeof Ionicons>['name'];
type PeriodMode = 'today' | 'week' | 'month' | 'customMonth';
type HistoryTone = 'debt' | 'expense' | 'fixed' | 'gym' | 'income' | 'saving';

type HistoryItem = {
  amount?: number;
  date: string;
  icon: IconName;
  id: string;
  meta: string;
  prefix?: string;
  title: string;
  tone: HistoryTone;
};

const chartPalette = [colors.primary, colors.gold, colors.danger, colors.purple, colors.success];
const donutTickCount = 36;

const periodOptions: Array<{ icon: IconName; label: string; value: PeriodMode }> = [
  {
    icon: 'today-outline',
    label: "Aujourd'hui",
    value: 'today',
  },
  {
    icon: 'calendar-outline',
    label: 'Semaine',
    value: 'week',
  },
  {
    icon: 'stats-chart-outline',
    label: 'Mois',
    value: 'month',
  },
  {
    icon: 'options-outline',
    label: 'Mois choisi',
    value: 'customMonth',
  },
];

function toLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getTodayRange(): PeriodRange {
  const today = toLocalDateString(new Date());

  return {
    endDate: today,
    label: "Aujourd'hui",
    startDate: today,
  };
}

function getWeekRange(): PeriodRange {
  const now = new Date();
  const dayOffset = (now.getDay() + 6) % 7;
  const start = new Date(now);
  start.setDate(now.getDate() - dayOffset);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  return {
    endDate: toLocalDateString(end),
    label: 'Cette semaine',
    startDate: toLocalDateString(start),
  };
}

function getMonthRange(monthKey: string, label: string): PeriodRange {
  const [year, month] = monthKey.split('-').map(Number);

  return {
    endDate: toLocalDateString(new Date(year, month, 0)),
    label,
    startDate: `${monthKey}-01`,
  };
}

function shiftMonth(monthKey: string, offset: number) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1 + offset, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function isDateInRange(dateString: string | undefined, range: PeriodRange) {
  if (!dateString) {
    return false;
  }

  return dateString >= range.startDate && dateString <= range.endDate;
}

function getToneStyle(tone: HistoryTone) {
  switch (tone) {
    case 'income':
      return styles.successText;
    case 'expense':
    case 'debt':
      return styles.dangerText;
    case 'fixed':
    case 'saving':
      return styles.goldText;
    case 'gym':
    default:
      return styles.primaryText;
  }
}

function getToneIconStyle(tone: HistoryTone) {
  switch (tone) {
    case 'income':
      return styles.incomeIcon;
    case 'expense':
      return styles.expenseIcon;
    case 'debt':
      return styles.debtIcon;
    case 'fixed':
      return styles.fixedIcon;
    case 'saving':
      return styles.savingIcon;
    case 'gym':
    default:
      return styles.gymIcon;
  }
}

function getDonutTickColor(index: number, entries: Array<{ amount: number }>) {
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);

  if (total <= 0) {
    return colors.cardMuted;
  }

  const tickAmount = ((index + 0.5) / donutTickCount) * total;
  let runningTotal = 0;

  for (let entryIndex = 0; entryIndex < entries.length; entryIndex += 1) {
    runningTotal += entries[entryIndex].amount;

    if (tickAmount <= runningTotal) {
      return chartPalette[entryIndex % chartPalette.length];
    }
  }

  return colors.cardMuted;
}

export function AnalyticsScreen() {
  const { currentMonthKey, formatDateLabel, formatMoney, formatMonthLabel, getPeriodSummary } =
    useFinance();
  const [periodMode, setPeriodMode] = useState<PeriodMode>('today');
  const [selectedMonthKey, setSelectedMonthKey] = useState(currentMonthKey);
  const selectedRange = useMemo(() => {
    if (periodMode === 'today') {
      return getTodayRange();
    }

    if (periodMode === 'week') {
      return getWeekRange();
    }

    if (periodMode === 'month') {
      return getMonthRange(currentMonthKey, formatMonthLabel(currentMonthKey));
    }

    return getMonthRange(selectedMonthKey, formatMonthLabel(selectedMonthKey));
  }, [currentMonthKey, formatMonthLabel, periodMode, selectedMonthKey]);
  const periodSummary = useMemo(
    () => getPeriodSummary(selectedRange),
    [getPeriodSummary, selectedRange],
  );
  const spendingByCategory = periodSummary.spendingByCategory;
  const expenseTotal = spendingByCategory.reduce((total, item) => total + item.amount, 0);
  const hasSpending = spendingByCategory.length > 0;
  const hasPeriodActivity =
    periodSummary.transactionCount +
      periodSummary.savingsDepositCount +
      periodSummary.fixedExpenses.length +
      periodSummary.debtCount +
      periodSummary.gymEntryCount >
    0;
  const historyItems = useMemo<HistoryItem[]>(() => {
    const transactionItems = periodSummary.transactions.map<HistoryItem>((transaction) => {
      const isIncome = transaction.type === 'income';

      return {
        amount: transaction.amount,
        date: transaction.date,
        icon: isIncome ? 'arrow-down-circle-outline' : 'arrow-up-circle-outline',
        id: `transaction-${transaction.id}`,
        meta: `${transaction.note || 'Transaction'} - ${formatDateLabel(transaction.date)}`,
        prefix: isIncome ? '+' : '-',
        title: transaction.category,
        tone: isIncome ? 'income' : 'expense',
      };
    });
    const savingItems = periodSummary.savingsDeposits.map<HistoryItem>((deposit) => ({
      amount: deposit.amount,
      date: deposit.date,
      icon: 'wallet-outline',
      id: `saving-${deposit.id}`,
      meta: `${deposit.note || 'Dépôt'} - ${formatDateLabel(deposit.date)}`,
      title: 'Épargne',
      tone: 'saving',
    }));
    const fixedItems = periodSummary.fixedExpenses.map<HistoryItem>((expense) => {
      const paidInRange = isDateInRange(expense.paidAt, selectedRange);
      const date = paidInRange ? expense.paidAt ?? expense.dueDate : expense.dueDate;

      return {
        amount: expense.amount,
        date,
        icon: paidInRange ? 'checkmark-circle-outline' : 'time-outline',
        id: `fixed-${expense.id}`,
        meta: paidInRange
          ? `Payée - ${formatDateLabel(date)}`
          : `${expense.paid ? 'Payée hors période' : 'Impayée'} - Échéance ${formatDateLabel(
              expense.dueDate,
            )}`,
        prefix: paidInRange ? '-' : undefined,
        title: `Charge fixe - ${expense.name}`,
        tone: paidInRange ? 'expense' : 'fixed',
      };
    });
    const debtItems = periodSummary.debts.map<HistoryItem>((debt) => {
      const paidInRange = isDateInRange(debt.paidAt, selectedRange);
      const date = paidInRange ? debt.paidAt ?? debt.dueDate : debt.dueDate;

      return {
        amount: debt.amount,
        date,
        icon: paidInRange ? 'checkmark-done-outline' : 'alert-circle-outline',
        id: `debt-${debt.id}`,
        meta: paidInRange
          ? `Payée - ${formatDateLabel(date)}`
          : `${debt.status === 'paid' ? 'Payée hors période' : 'Impayée'} - Échéance ${formatDateLabel(
              debt.dueDate,
            )}`,
        prefix: paidInRange ? '-' : undefined,
        title: `Dette - ${debt.title}`,
        tone: paidInRange ? 'debt' : 'fixed',
      };
    });
    const gymItems = periodSummary.gymEntries.map<HistoryItem>((entry) => ({
      date: entry.date,
      icon: 'fitness-outline',
      id: `gym-${entry.id}`,
      meta: `P ${entry.protein}g / G ${entry.carbs}g / L ${entry.fat}g`,
      title: `Gym - ${formatDateLabel(entry.date)}`,
      tone: 'gym',
    }));

    return [...transactionItems, ...savingItems, ...fixedItems, ...debtItems, ...gymItems].sort(
      (first, second) => second.date.localeCompare(first.date),
    );
  }, [formatDateLabel, periodSummary, selectedRange]);

  return (
    <ScreenScaffold subtitle="Analysez vos données par période." title="Analyse">
      <View style={styles.periodCard}>
        <Text style={styles.periodTitle}>Période</Text>
        <View style={styles.periodGrid}>
          {periodOptions.map((option) => {
            const isActive = option.value === periodMode;

            return (
              <Pressable
                key={option.value}
                onPress={() => setPeriodMode(option.value)}
                style={[styles.periodButton, isActive && styles.periodButtonActive]}
              >
                <Ionicons
                  color={isActive ? colors.background : colors.secondaryText}
                  name={option.icon}
                  size={16}
                />
                <Text style={[styles.periodButtonText, isActive && styles.periodButtonTextActive]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {periodMode === 'customMonth' ? (
          <View style={styles.monthControls}>
            <Pressable
              onPress={() => setSelectedMonthKey((monthKey) => shiftMonth(monthKey, -1))}
              style={styles.monthButton}
            >
              <Ionicons color={colors.text} name="chevron-back" size={18} />
            </Pressable>
            <View style={styles.monthLabelPill}>
              <Text style={styles.monthLabelText}>{formatMonthLabel(selectedMonthKey)}</Text>
            </View>
            <Pressable
              onPress={() => setSelectedMonthKey((monthKey) => shiftMonth(monthKey, 1))}
              style={styles.monthButton}
            >
              <Ionicons color={colors.text} name="chevron-forward" size={18} />
            </Pressable>
          </View>
        ) : null}
      </View>

      <View style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryLabel}>Dépenses de la période</Text>
            <Text style={styles.summaryMeta}>
              {selectedRange.label} - {formatDateLabel(selectedRange.startDate)}
              {selectedRange.startDate !== selectedRange.endDate
                ? ` au ${formatDateLabel(selectedRange.endDate)}`
                : ''}
            </Text>
          </View>
          <View style={styles.summaryIcon}>
            <Ionicons color={colors.gold} name="analytics-outline" size={24} />
          </View>
        </View>
        <Text style={styles.summaryAmount}>{formatMoney(periodSummary.expensesTotal)}</Text>
      </View>

      <View style={styles.totalGrid}>
        <View style={styles.totalTile}>
          <Text style={styles.totalLabel}>Revenus</Text>
          <Text style={styles.successText}>{formatMoney(periodSummary.incomeTotal)}</Text>
        </View>
        <View style={styles.totalTile}>
          <Text style={styles.totalLabel}>Dépenses</Text>
          <Text style={styles.dangerText}>{formatMoney(periodSummary.expensesTotal)}</Text>
        </View>
        <View style={styles.totalTile}>
          <Text style={styles.totalLabel}>Solde</Text>
          <Text style={styles.primaryText}>{formatMoney(periodSummary.balance)}</Text>
        </View>
        <View style={styles.totalTile}>
          <Text style={styles.totalLabel}>Épargne</Text>
          <Text style={styles.goldText}>{formatMoney(periodSummary.savingsTotal)}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Répartition des dépenses</Text>
            <Text style={styles.cardMeta}>Transactions de dépense uniquement</Text>
          </View>
          <Ionicons color={colors.primary} name="pie-chart-outline" size={22} />
        </View>

        {hasSpending ? (
          <View style={styles.chartLayout}>
            <View style={styles.donut}>
              {Array.from({ length: donutTickCount }, (_, index) => (
                <View
                  key={index}
                  style={[
                    styles.donutTick,
                    {
                      backgroundColor: getDonutTickColor(index, spendingByCategory),
                      transform: [
                        {
                          rotate: `${(360 / donutTickCount) * index}deg`,
                        },
                        {
                          translateY: -58,
                        },
                      ],
                    },
                  ]}
                />
              ))}
              <View style={styles.donutInner}>
                <Text style={styles.donutValue}>{formatMoney(expenseTotal)}</Text>
                <Text style={styles.donutLabel}>Total</Text>
              </View>
            </View>

            <View style={styles.categoryList}>
              {spendingByCategory.map((item, index) => {
                const width = `${Math.max(item.percentage, 4)}%` as DimensionValue;
                const barColor = chartPalette[index % chartPalette.length];

                return (
                  <View key={item.category} style={styles.categoryRow}>
                    <View style={styles.categoryTopLine}>
                      <View style={styles.categoryLabelWrap}>
                        <View style={[styles.legendDot, { backgroundColor: barColor }]} />
                        <Text style={styles.categoryName}>{item.category}</Text>
                      </View>
                      <Text style={styles.categoryAmount}>
                        {formatMoney(item.amount)} - {item.percentage}%
                      </Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View style={[styles.categoryBar, { backgroundColor: barColor, width }]} />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons color={colors.purple} name="pie-chart-outline" size={28} />
            </View>
            <Text style={styles.emptyTitle}>Aucune dépense</Text>
            <Text style={styles.emptyCopy}>
              Les graphiques apparaîtront dès qu’une dépense existe dans cette période.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Historique de la période</Text>
            <Text style={styles.cardMeta}>
              Transactions, épargne, dettes, charges fixes et gym
            </Text>
          </View>
          <Ionicons color={colors.gold} name="time-outline" size={22} />
        </View>

        {hasPeriodActivity ? (
          <View style={styles.historyList}>
            {historyItems.map((item) => (
              <View key={item.id} style={styles.historyRow}>
                <View style={[styles.historyIcon, getToneIconStyle(item.tone)]}>
                  <Ionicons color={colors.text} name={item.icon} size={18} />
                </View>
                <View style={styles.historyDetails}>
                  <Text style={styles.historyTitle}>{item.title}</Text>
                  <Text style={styles.historyMeta}>{item.meta}</Text>
                </View>
                {typeof item.amount === 'number' ? (
                  <Text style={[styles.historyAmount, getToneStyle(item.tone)]}>
                    {item.prefix}
                    {formatMoney(item.amount)}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons color={colors.primary} name="file-tray-outline" size={28} />
            </View>
            <Text style={styles.emptyTitle}>Aucune activité</Text>
            <Text style={styles.emptyCopy}>Cette période ne contient encore aucune donnée.</Text>
          </View>
        )}
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  barTrack: {
    backgroundColor: colors.cardMuted,
    borderRadius: 8,
    height: 10,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 18,
  },
  cardMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  categoryAmount: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
  },
  categoryBar: {
    borderRadius: 8,
    height: '100%',
  },
  categoryLabelWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 8,
  },
  categoryList: {
    flex: 1,
    gap: 16,
  },
  categoryName: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '900',
  },
  categoryRow: {
    gap: 9,
  },
  categoryTopLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  chartLayout: {
    gap: 20,
  },
  dangerText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '900',
  },
  debtIcon: {
    backgroundColor: colors.dangerMuted,
  },
  donut: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 76,
    borderWidth: StyleSheet.hairlineWidth,
    height: 152,
    justifyContent: 'center',
    marginVertical: 4,
    overflow: 'hidden',
    width: 152,
  },
  donutInner: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 52,
    borderWidth: StyleSheet.hairlineWidth,
    height: 104,
    justifyContent: 'center',
    paddingHorizontal: 12,
    width: 104,
  },
  donutLabel: {
    color: colors.mutedText,
    fontSize: 11,
    fontWeight: '900',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  donutTick: {
    borderRadius: 4,
    height: 22,
    left: 73,
    position: 'absolute',
    top: 65,
    width: 6,
  },
  donutValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    textAlign: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 18,
    paddingVertical: 26,
  },
  emptyCopy: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    textAlign: 'center',
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 58,
    justifyContent: 'center',
    marginBottom: 14,
    width: 58,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
  },
  expenseIcon: {
    backgroundColor: colors.dangerMuted,
  },
  fixedIcon: {
    backgroundColor: colors.goldMuted,
  },
  goldText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '900',
  },
  gymIcon: {
    backgroundColor: colors.purpleMuted,
  },
  historyAmount: {
    flexShrink: 0,
    marginLeft: 8,
    textAlign: 'right',
  },
  historyDetails: {
    flex: 1,
    paddingRight: 8,
  },
  historyIcon: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 38,
    justifyContent: 'center',
    marginRight: 12,
    width: 38,
  },
  historyList: {
    gap: 13,
  },
  historyMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  historyRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  historyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  incomeIcon: {
    backgroundColor: colors.successMuted,
  },
  legendDot: {
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  monthButton: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  monthControls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  monthLabelPill: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    height: 40,
    justifyContent: 'center',
  },
  monthLabelText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  periodButton: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexBasis: '47%',
    flexDirection: 'row',
    flexGrow: 1,
    gap: 8,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: 10,
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  periodButtonText: {
    color: colors.secondaryText,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  periodButtonTextActive: {
    color: colors.background,
  },
  periodCard: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 16,
  },
  periodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  periodTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 12,
  },
  primaryText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  savingIcon: {
    backgroundColor: colors.goldMuted,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  successText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: '900',
  },
  summaryAmount: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '900',
    marginTop: 22,
  },
  summaryCard: {
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 20,
    marginBottom: 16,
    padding: 20,
    shadowColor: colors.shadow,
    shadowOffset: {
      height: 16,
      width: 0,
    },
    shadowOpacity: 0.42,
    shadowRadius: 28,
  },
  summaryIcon: {
    alignItems: 'center',
    backgroundColor: colors.goldMuted,
    borderRadius: 8,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  summaryLabel: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '800',
  },
  summaryMeta: {
    color: colors.mutedText,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },
  summaryTop: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  totalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  totalLabel: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 7,
  },
  totalTile: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 78,
    padding: 14,
  },
});
