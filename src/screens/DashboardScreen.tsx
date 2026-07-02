import type { ComponentProps } from 'react';

import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View, type DimensionValue } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance, type MonthlyFixedExpense, type Transaction } from '../constants/currency';
import { colors } from '../theme/colors';

type IconName = ComponentProps<typeof Ionicons>['name'];
type FixedExpenseStatus = 'overdue' | 'upcoming';

function toLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function addDays(dateString: string, days: number) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);

  return toLocalDateString(date);
}

function getTransactionIcon(transaction: Transaction): IconName {
  if (transaction.type === 'income') {
    return 'arrow-down-circle-outline';
  }

  const icons: Record<string, IconName> = {
    Alimentation: 'restaurant-outline',
    Achats: 'bag-handle-outline',
    Factures: 'receipt-outline',
    Maison: 'home-outline',
    Sante: 'heart-outline',
    Santé: 'heart-outline',
    Transport: 'car-outline',
  };

  return icons[transaction.category] ?? 'card-outline';
}

function getPercent(value: number, target: number) {
  if (!target || target <= 0) {
    return 0;
  }

  return Math.min(Math.round((value / target) * 100), 100);
}

function MetricCard({
  icon,
  label,
  tone,
  value,
}: {
  icon: IconName;
  label: string;
  tone: 'danger' | 'gold' | 'purple' | 'success';
  value: string;
}) {
  const toneStyle = {
    danger: styles.dangerText,
    gold: styles.goldText,
    purple: styles.purpleText,
    success: styles.successText,
  }[tone];
  const glowStyle = {
    danger: styles.dangerGlow,
    gold: styles.goldGlow,
    purple: styles.purpleGlow,
    success: styles.successGlow,
  }[tone];

  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, glowStyle]}>
        <Ionicons color={toneStyle.color} name={icon} size={18} />
      </View>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, toneStyle]}>{value}</Text>
    </View>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <Ionicons color={colors.primary} name="sparkles-outline" size={26} />
      </View>
      <Text style={styles.emptyTitle}>{text}</Text>
    </View>
  );
}

function ProgressSummaryCard({
  icon,
  label,
  percent,
  text,
  tone,
}: {
  icon: IconName;
  label: string;
  percent: number;
  text: string;
  tone: 'gold' | 'primary' | 'success';
}) {
  const width = `${Math.min(percent, 100)}%` as DimensionValue;
  const iconStyle = {
    gold: styles.goldGlow,
    primary: styles.primaryGlow,
    success: styles.successGlow,
  }[tone];
  const textStyle = {
    gold: styles.goldText,
    primary: styles.primaryText,
    success: styles.successText,
  }[tone];

  return (
    <View style={styles.progressSummaryCard}>
      <View style={styles.progressSummaryTop}>
        <View style={[styles.metricIcon, iconStyle]}>
          <Ionicons color={textStyle.color} name={icon} size={18} />
        </View>
        <Text style={[styles.progressSummaryPercent, textStyle]}>{percent}%</Text>
      </View>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width }]} />
      </View>
      <Text style={styles.progressSummaryText}>{text}</Text>
    </View>
  );
}

function FixedExpenseRow({
  expense,
  formatDateLabel,
  formatMoney,
  onTogglePaid,
  status,
}: {
  expense: MonthlyFixedExpense;
  formatDateLabel: (date: string) => string;
  formatMoney: (amount: number) => string;
  onTogglePaid: (expenseId: string) => void;
  status: FixedExpenseStatus;
}) {
  const isOverdue = status === 'overdue';

  return (
    <View style={styles.fixedRow}>
      <Pressable
        onPress={() => onTogglePaid(expense.id)}
        style={({ pressed }) => [styles.checkBox, pressed && styles.pressed]}
      >
        <Ionicons color={colors.secondaryText} name="square-outline" size={20} />
      </Pressable>
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionTitle}>{expense.name}</Text>
        <Text style={styles.transactionMeta}>Échéance : {formatDateLabel(expense.dueDate)}</Text>
        <Text style={[styles.fixedStatus, isOverdue && styles.fixedStatusOverdue]}>
          {isOverdue ? 'En retard' : 'À venir'}
        </Text>
      </View>
      <Text style={styles.goldText}>{formatMoney(expense.amount)}</Text>
    </View>
  );
}

export function DashboardScreen() {
  const {
    fixedExpenses,
    formatDateLabel,
    formatMoney,
    getGymEntryForDate,
    getGymGoalForMonth,
    getPrayerDayForDate,
    goalAmount,
    goalProgress,
    monthExpenses,
    monthIncome,
    recentTransactions,
    savedAmount,
    today,
    todayExpenses,
    todayIncome,
    totalUnpaidDebts,
    toggleFixedExpensePaid,
    prayerNames,
  } = useFinance();
  const dailyBalance = todayIncome - todayExpenses;
  const progressWidth = `${goalProgress * 100}%` as DimensionValue;
  const upcomingWindowEnd = addDays(today, 10);
  const unpaidFixedExpenses = fixedExpenses
    .filter(
      (expense) =>
        !expense.paid && (expense.dueDate < today || expense.dueDate <= upcomingWindowEnd),
    )
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
  const nextFixedExpense = unpaidFixedExpenses[0];
  const todayGymGoal = getGymGoalForMonth(today.slice(0, 7));
  const todayGymEntry = getGymEntryForDate(today);
  const gymProgress =
    todayGymGoal && todayGymEntry
      ? Math.round(
          (getPercent(todayGymEntry.protein, todayGymGoal.proteinTarget) +
            getPercent(todayGymEntry.carbs, todayGymGoal.carbsTarget) +
            getPercent(todayGymEntry.fat, todayGymGoal.fatTarget)) /
            3,
        )
      : 0;
  const prayerDay = getPrayerDayForDate(today);
  const prayerProgress = prayerDay
    ? Math.round(
        (prayerNames.filter((prayer) => prayerDay.prayers[prayer]).length / prayerNames.length) *
          100,
      )
    : 0;

  return (
    <ScreenScaffold title="Accueil">
      <View style={styles.heroCard}>
        <View style={styles.cardShine} />
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>Solde du jour</Text>
            <Text style={styles.heroMeta}>Revenus du jour - dépenses du jour</Text>
          </View>
          <View style={styles.heroBadge}>
            <Ionicons color={colors.primary} name="lock-closed-outline" size={17} />
            <Text style={styles.heroBadgeText}>Privé</Text>
          </View>
        </View>
        <Text style={styles.balanceValue}>{formatMoney(dailyBalance)}</Text>
        <View style={styles.heroFooter}>
          <Text style={styles.heroFooterText}>Dinar tunisien</Text>
          <Text style={styles.heroFooterText}>TND / DT</Text>
        </View>
      </View>

      <View style={styles.metricGrid}>
        <MetricCard
          icon="arrow-down-outline"
          label="Revenus du jour"
          tone="success"
          value={formatMoney(todayIncome)}
        />
        <MetricCard
          icon="arrow-up-outline"
          label="Dépenses du jour"
          tone="danger"
          value={formatMoney(todayExpenses)}
        />
        <MetricCard
          icon="calendar-outline"
          label="Revenus du mois"
          tone="purple"
          value={formatMoney(monthIncome)}
        />
        <MetricCard
          icon="flash-outline"
          label="Dépenses du mois"
          tone="gold"
          value={formatMoney(monthExpenses)}
        />
      </View>

      <View style={styles.focusGrid}>
        <ProgressSummaryCard
          icon="fitness-outline"
          label="Gym du jour"
          percent={gymProgress}
          text={todayGymEntry ? 'Nutrition ajoutee aujourd hui.' : 'Aucune saisie aujourd hui.'}
          tone="success"
        />
        <ProgressSummaryCard
          icon="moon-outline"
          label="Prières du jour"
          percent={prayerProgress}
          text={prayerDay ? 'Suivi des 5 prières.' : 'Aucune journée ajoutée.'}
          tone="gold"
        />
      </View>

      <View style={styles.glassCard}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardEyebrow}>Épargne</Text>
            <Text style={styles.cardTitle}>{Math.round(goalProgress * 100)}% atteint</Text>
          </View>
          <Text style={styles.goalAmount}>{goalAmount > 0 ? formatMoney(goalAmount) : 'Aucun objectif'}</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <Text style={styles.progressCopy}>
          {goalAmount > 0
            ? `${formatMoney(savedAmount)} épargnés sur vos objectifs.`
            : 'Créez un objectif dans Épargne pour suivre votre progression.'}
        </Text>
      </View>

      <View style={styles.debtCard}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardEyebrow}>Dettes</Text>
            <Text style={styles.cardTitle}>Total des dettes impayées</Text>
          </View>
          <View style={styles.debtIcon}>
            <Ionicons color={colors.danger} name="alert-circle-outline" size={22} />
          </View>
        </View>
        <Text style={styles.debtAmount}>{formatMoney(totalUnpaidDebts)}</Text>
        <Text style={styles.progressCopy}>
          Seules les dettes non payées sont incluses dans ce total.
        </Text>
      </View>

      <View style={styles.glassCard}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.cardTitle}>Dépenses fixes à venir</Text>
            <Text style={styles.cardEyebrow}>10 prochains jours et retards</Text>
          </View>
          <Text style={styles.cardEyebrow}>{unpaidFixedExpenses.length} impayées</Text>
        </View>
        {nextFixedExpense ? (
          <View style={styles.nextFixedBox}>
            <Text style={styles.cardEyebrow}>Prochaine dépense fixe</Text>
            <Text style={styles.nextFixedTitle}>{nextFixedExpense.name}</Text>
            <Text style={styles.transactionMeta}>
              {formatDateLabel(nextFixedExpense.dueDate)} - {formatMoney(nextFixedExpense.amount)}
            </Text>
          </View>
        ) : null}
        {unpaidFixedExpenses.length > 0 ? (
          <View style={styles.transactionList}>
            {unpaidFixedExpenses.map((expense) => (
              <FixedExpenseRow
                key={expense.id}
                expense={expense}
                formatDateLabel={formatDateLabel}
                formatMoney={formatMoney}
                onTogglePaid={toggleFixedExpensePaid}
                status={expense.dueDate < today ? 'overdue' : 'upcoming'}
              />
            ))}
          </View>
        ) : (
          <EmptyState text="Aucune dépense fixe à venir." />
        )}
      </View>

      <View style={styles.glassCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.cardTitle}>Transactions recentes</Text>
          <Text style={styles.cardEyebrow}>{recentTransactions.length} total</Text>
        </View>

        {recentTransactions.length > 0 ? (
          <View style={styles.transactionList}>
            {recentTransactions.slice(0, 6).map((transaction) => {
              const isIncome = transaction.type === 'income';

              return (
                <View key={transaction.id} style={styles.transactionRow}>
                  <View
                    style={[
                      styles.transactionIcon,
                      isIncome ? styles.incomeIcon : styles.expenseIcon,
                    ]}
                  >
                    <Ionicons
                      color={isIncome ? colors.success : colors.danger}
                      name={getTransactionIcon(transaction)}
                      size={20}
                    />
                  </View>
                  <View style={styles.transactionDetails}>
                    <Text style={styles.transactionTitle}>{transaction.note}</Text>
                    <Text style={styles.transactionMeta}>
                      {transaction.category} - {formatDateLabel(transaction.date)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.transactionAmount,
                      isIncome ? styles.successText : styles.dangerText,
                    ]}
                  >
                    {isIncome ? '+' : '-'}
                    {formatMoney(transaction.amount)}
                  </Text>
                </View>
              );
            })}
          </View>
        ) : (
          <EmptyState text="Aucune transaction pour le moment." />
        )}
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 28,
    marginBottom: 16,
    overflow: 'hidden',
    padding: 22,
    shadowColor: colors.shadow,
    shadowOffset: {
      height: 18,
      width: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 32,
  },
  cardShine: {
    backgroundColor: colors.primaryGlow,
    height: 70,
    left: 0,
    opacity: 0.55,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  heroTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  heroLabel: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '800',
  },
  heroMeta: {
    color: colors.mutedText,
    fontSize: 13,
    marginTop: 4,
  },
  heroBadge: {
    alignItems: 'center',
    backgroundColor: colors.primaryMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  heroBadgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
  },
  balanceValue: {
    color: colors.text,
    fontSize: 43,
    fontWeight: '900',
    lineHeight: 50,
    marginTop: 24,
  },
  heroFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  heroFooterText: {
    color: colors.secondaryText,
    fontSize: 13,
    fontWeight: '800',
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  focusGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexBasis: '47%',
    flexGrow: 1,
    padding: 15,
  },
  metricIcon: {
    alignItems: 'center',
    borderRadius: 8,
    height: 34,
    justifyContent: 'center',
    marginBottom: 13,
    width: 34,
  },
  metricLabel: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 7,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  progressSummaryCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    padding: 15,
  },
  progressSummaryTop: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  progressSummaryPercent: {
    fontSize: 18,
    fontWeight: '900',
  },
  progressSummaryText: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 18,
    marginTop: 10,
  },
  glassCard: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 18,
  },
  debtCard: {
    backgroundColor: colors.dangerMuted,
    borderColor: colors.danger,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    padding: 18,
  },
  debtIcon: {
    alignItems: 'center',
    backgroundColor: colors.dangerGlow,
    borderRadius: 8,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  debtAmount: {
    color: colors.danger,
    fontSize: 30,
    fontWeight: '900',
  },
  sectionHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardEyebrow: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '800',
  },
  cardTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
  },
  goalAmount: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '900',
  },
  progressTrack: {
    backgroundColor: colors.cardMuted,
    borderRadius: 8,
    height: 10,
    overflow: 'hidden',
  },
  progressFill: {
    backgroundColor: colors.success,
    borderRadius: 8,
    height: '100%',
  },
  progressCopy: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  nextFixedBox: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 14,
    padding: 12,
  },
  nextFixedTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 6,
  },
  transactionList: {
    gap: 14,
  },
  transactionRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  fixedRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  checkBox: {
    alignItems: 'center',
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: 'center',
    marginRight: 12,
    width: 44,
  },
  pressed: {
    opacity: 0.72,
  },
  transactionIcon: {
    alignItems: 'center',
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    marginRight: 12,
    width: 44,
  },
  fixedIcon: {
    alignItems: 'center',
    backgroundColor: colors.goldMuted,
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    marginRight: 12,
    width: 44,
  },
  incomeIcon: {
    backgroundColor: colors.successMuted,
  },
  expenseIcon: {
    backgroundColor: colors.dangerMuted,
  },
  transactionDetails: {
    flex: 1,
    paddingRight: 8,
  },
  transactionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  transactionMeta: {
    color: colors.secondaryText,
    fontSize: 12,
    marginTop: 3,
  },
  fixedStatus: {
    alignSelf: 'flex-start',
    backgroundColor: colors.goldMuted,
    borderRadius: 8,
    color: colors.gold,
    fontSize: 11,
    fontWeight: '900',
    marginTop: 7,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  fixedStatusOverdue: {
    backgroundColor: colors.dangerMuted,
    color: colors.danger,
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: '900',
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 20,
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: colors.primaryMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 54,
    justifyContent: 'center',
    marginBottom: 12,
    width: 54,
  },
  emptyTitle: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
    textAlign: 'center',
  },
  successGlow: {
    backgroundColor: colors.successMuted,
  },
  primaryGlow: {
    backgroundColor: colors.primaryMuted,
  },
  dangerGlow: {
    backgroundColor: colors.dangerMuted,
  },
  goldGlow: {
    backgroundColor: colors.goldMuted,
  },
  purpleGlow: {
    backgroundColor: colors.purpleMuted,
  },
  successText: {
    color: colors.success,
  },
  primaryText: {
    color: colors.primary,
  },
  dangerText: {
    color: colors.danger,
  },
  goldText: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '900',
  },
  purpleText: {
    color: colors.purple,
  },
});
