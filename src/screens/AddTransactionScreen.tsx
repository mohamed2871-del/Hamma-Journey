import { useEffect, useState } from 'react';

import { Ionicons } from '@expo/vector-icons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScaffold } from '../components/ScreenScaffold';
import { useFinance, type TransactionType } from '../constants/currency';
import type { RootTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';

const typeOptions: Array<{
  icon: 'arrow-down-circle-outline' | 'arrow-up-circle-outline';
  label: string;
  type: TransactionType;
}> = [
  {
    icon: 'arrow-up-circle-outline',
    label: 'Dépense',
    type: 'expense',
  },
  {
    icon: 'arrow-down-circle-outline',
    label: 'Revenu',
    type: 'income',
  },
];

export function AddTransactionScreen() {
  const navigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const { addTransaction, expenseCategories, formatMoney, incomeCategories, today } = useFinance();
  const [type, setType] = useState<TransactionType>('expense');
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(today);

  useEffect(() => {
    setCategory(type === 'income' ? incomeCategories[0] : expenseCategories[0]);
  }, [expenseCategories, incomeCategories, type]);

  function saveTransaction() {
    const parsedAmount = Number(amount.replace(',', '.'));
    const cleanDate = date.trim();
    const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(cleanDate);

    if (!parsedAmount || parsedAmount <= 0) {
      Alert.alert('Montant requis', 'Saisissez un montant positif en DT.');
      return;
    }

    if (!isValidDate) {
      Alert.alert('Date invalide', 'Utilisez le format AAAA-MM-JJ.');
      return;
    }

    addTransaction({
      amount: parsedAmount,
      category,
      date: cleanDate,
      note: note.trim() || category,
      type,
    });
    setAmount('');
    setNote('');
    setDate(today);
    Alert.alert('Transaction enregistrée', `${formatMoney(parsedAmount)} a été ajouté.`);
    navigation.navigate('Dashboard');
  }

  return (
    <ScreenScaffold subtitle="Ajoutez un revenu ou une dépense réelle." title="Ajouter">
      <View style={styles.heroCard}>
        <View style={styles.heroLine} />
        <Text style={styles.heroLabel}>Nouvelle transaction</Text>
        <Text style={styles.heroTitle}>{type === 'income' ? 'Argent entrant' : 'Argent sortant'}</Text>
        <Text style={styles.heroCopy}>
          Les données sont sauvegardées sur votre téléphone avec AsyncStorage.
        </Text>
      </View>

      <View style={styles.formCard}>
        <View style={styles.segmented}>
          {typeOptions.map((option) => {
            const isActive = option.type === type;

            return (
              <Pressable
                key={option.type}
                onPress={() => setType(option.type)}
                style={[styles.segment, isActive && styles.segmentActive]}
              >
                <Ionicons
                  color={isActive ? colors.background : colors.secondaryText}
                  name={option.icon}
                  size={20}
                />
                <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Montant</Text>
        <View style={styles.amountInputWrap}>
          <Text style={styles.currencyMark}>DT</Text>
          <TextInput
            keyboardType="decimal-pad"
            onChangeText={setAmount}
            placeholder="0"
            placeholderTextColor={colors.mutedText}
            style={styles.amountInput}
            value={amount}
          />
        </View>

        <Text style={styles.label}>Catégorie</Text>
        <View style={styles.categoryGrid}>
          {categories.map((item) => {
            const isSelected = item === category;

            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
                style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryText, isSelected && styles.categoryTextActive]}>
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Note</Text>
        <TextInput
          onChangeText={setNote}
          placeholder="Ex: courses, salaire, taxi..."
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={note}
        />

        <Text style={styles.label}>Date</Text>
        <TextInput
          autoCapitalize="none"
          maxLength={10}
          onChangeText={setDate}
          placeholder="AAAA-MM-JJ"
          placeholderTextColor={colors.mutedText}
          style={styles.textInput}
          value={date}
        />

        <Pressable
          onPress={saveTransaction}
          style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.background} name="checkmark-circle" size={20} />
          <Text style={styles.saveButtonText}>Enregistrer</Text>
        </Pressable>
      </View>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
    overflow: 'hidden',
    padding: 18,
  },
  heroLine: {
    backgroundColor: colors.primary,
    height: 3,
    left: 18,
    position: 'absolute',
    right: 18,
    top: 0,
  },
  heroLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  heroCopy: {
    color: colors.secondaryText,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  formCard: {
    backgroundColor: colors.glassStrong,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    elevation: 20,
    padding: 18,
    shadowColor: colors.shadow,
    shadowOffset: {
      height: 16,
      width: 0,
    },
    shadowOpacity: 0.42,
    shadowRadius: 28,
  },
  segmented: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 22,
    padding: 6,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    flexDirection: 'row',
    gap: 9,
    justifyContent: 'center',
    minHeight: 54,
  },
  segmentActive: {
    backgroundColor: colors.primary,
  },
  segmentText: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '900',
  },
  segmentTextActive: {
    color: colors.background,
  },
  label: {
    color: colors.secondaryText,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 10,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  amountInputWrap: {
    alignItems: 'center',
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  currencyMark: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: '900',
    marginRight: 10,
  },
  amountInput: {
    color: colors.text,
    flex: 1,
    fontSize: 34,
    fontWeight: '900',
    minHeight: 68,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    backgroundColor: colors.cardMuted,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  categoryChipActive: {
    backgroundColor: colors.primaryMuted,
    borderColor: colors.primary,
  },
  categoryText: {
    color: colors.secondaryText,
    fontSize: 14,
    fontWeight: '800',
  },
  categoryTextActive: {
    color: colors.text,
  },
  textInput: {
    backgroundColor: colors.input,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    minHeight: 56,
    paddingHorizontal: 14,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 58,
  },
  pressed: {
    opacity: 0.78,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '900',
  },
});
