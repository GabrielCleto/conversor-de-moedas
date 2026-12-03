import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CurrencyButton } from './src/components/CurrencyButton';
import { ResultCard } from './src/components/ResultCard';
import {
  currencies,
  FALLBACK_PER_USD,
  getCurrencyByCode,
} from './src/constants/currencies';
import { fetchExchangeRates } from './src/services/exchangeApi';
import { colors, FONT_FAMILY } from './src/styles/colors';
import { parseAmountInput } from './src/utils/formatCurrency';

export default function App() {
  const [fontsLoaded] = useFonts({
    [FONT_FAMILY]: require('./assets/fonts/ZeldaFont.otf'),
  });
  const [amountInput, setAmountInput] = useState('100');
  const [fromCode, setFromCode] = useState('BRL');
  const [toCode, setToCode] = useState('RUP');
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [updatedAt, setUpdatedAt] = useState('--:--');
  const [hasConverted, setHasConverted] = useState(true);

  const loadRates = useCallback(async (baseCode: string) => {
    setLoading(true);
    const result = await fetchExchangeRates(baseCode);
    setRates(result.rates);
    setIsLive(result.isLive);
    setUpdatedAt(result.updatedAt);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRates(fromCode);
  }, [fromCode, loadRates]);

  const fromCurrency = useMemo(() => getCurrencyByCode(fromCode), [fromCode]);
  const toCurrency = useMemo(() => getCurrencyByCode(toCode), [toCode]);
  const numericAmount = useMemo(() => parseAmountInput(amountInput), [amountInput]);

  const currentRate = useMemo(() => {
    if (fromCode === toCode) return 1;
    const apiRate = rates[toCode];
    if (typeof apiRate === 'number' && Number.isFinite(apiRate)) {
      return apiRate;
    }
    const toPerUsd = FALLBACK_PER_USD[toCode] ?? 1;
    const fromPerUsd = FALLBACK_PER_USD[fromCode] ?? 1;
    return toPerUsd / fromPerUsd;
  }, [fromCode, toCode, rates]);

  const convertedAmount = useMemo(
    () => numericAmount * currentRate,
    [numericAmount, currentRate]
  );

  function handleSwapCurrencies() {
    setFromCode(toCode);
    setToCode(fromCode);
  }

  const isConvertDisabled = numericAmount <= 0 || loading;

  if (!fontsLoaded) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={colors.gold} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.headerRow}>
            <View style={styles.header}>
              <View style={styles.brandRow}>
                <Text style={styles.eyebrow}>Mercado Financeiro de Hyrule</Text>
                <Image
                  source={require('./assets/hyrule-logo.png')}
                  style={styles.hyruleLogo}
                  resizeMode="contain"
                  accessibilityLabel="Brasão Real de Hyrule"
                />
              </View>
              <Text style={styles.title}>Conversor de Rupias</Text>
              <Text style={styles.subtitle}>
                Converta valores entre diferentes moedas
              </Text>
            </View>
            <Image
              source={require('./assets/triforce.png')}
              style={styles.triforce}
              resizeMode="contain"
              accessibilityLabel="Símbolo Triforce de Zelda"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>De:</Text>
            <View style={styles.currencyGrid}>
              {currencies.map((currency) => (
                <CurrencyButton
                  key={`from-${currency.code}`}
                  currency={currency}
                  selected={currency.code === fromCode}
                  variant="primary"
                  onPress={() => setFromCode(currency.code)}
                />
              ))}
            </View>

            <TouchableOpacity
              style={styles.swapButton}
              onPress={handleSwapCurrencies}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Inverter moedas"
            >
              <Text style={styles.swapButtonText}>⇅</Text>
            </TouchableOpacity>

            <Text style={styles.label}>Para:</Text>
            <View style={styles.currencyGrid}>
              {currencies.map((currency) => (
                <CurrencyButton
                  key={`to-${currency.code}`}
                  currency={currency}
                  selected={currency.code === toCode}
                  variant="secondary"
                  onPress={() => setToCode(currency.code)}
                />
              ))}
            </View>

            <Text style={styles.label}>Valor ({fromCurrency.name}):</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.inputSymbol}>{fromCurrency.symbol}</Text>
              <TextInput
                style={styles.input}
                value={amountInput}
                onChangeText={setAmountInput}
                keyboardType="numeric"
                placeholder="Digite o valor"
                placeholderTextColor={colors.textSecondary}
                accessibilityLabel="Valor para converter"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.convertButton,
              isConvertDisabled && styles.convertButtonDisabled,
            ]}
            onPress={() => {
              setHasConverted(true);
              loadRates(fromCode);
            }}
            disabled={isConvertDisabled}
            activeOpacity={0.85}
          >
            <Text style={styles.convertButtonText}>Converter</Text>
          </TouchableOpacity>

          {hasConverted && (
            <ResultCard
              amount={numericAmount}
              convertedAmount={convertedAmount}
              fromCurrency={fromCurrency}
              toCurrency={toCurrency}
              rate={currentRate}
              loading={loading}
              isLive={isLive}
              updatedAt={updatedAt}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: Platform.OS === 'android' ? 28 : 0,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
    paddingBottom: 36,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 12,
  },
  header: {
    flex: 1,
    gap: 6,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  hyruleLogo: {
    width: 34,
    height: 22,
  },
  triforce: {
    width: 72,
    height: 64,
  },
  eyebrow: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    color: colors.gold,
    letterSpacing: 1.5,
  },
  title: {
    fontFamily: FONT_FAMILY,
    fontSize: 36,
    color: colors.text,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontFamily: FONT_FAMILY,
    fontSize: 18,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: '#715b16',
  },
  label: {
    fontFamily: FONT_FAMILY,
    fontSize: 16,
    color: colors.textSecondary,
  },
  currencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  swapButton: {
    backgroundColor: colors.inputBackground,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2d5440',
  },
  swapButtonText: {
    color: colors.naviBlue,
    fontSize: 22,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  inputSymbol: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 20,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY,
    color: colors.text,
    fontSize: 24,
    padding: 0,
  },
  convertButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  convertButtonDisabled: {
    backgroundColor: colors.disabled,
    opacity: 0.6,
  },
  convertButtonText: {
    fontFamily: FONT_FAMILY,
    color: colors.text,
    fontSize: 20,
    letterSpacing: 0.8,
  },
});
