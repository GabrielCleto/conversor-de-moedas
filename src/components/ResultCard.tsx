import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { breakdownRupees, Currency } from '../constants/currencies';
import { colors, FONT_FAMILY } from '../styles/colors';
import { formatCurrencyValue } from '../utils/formatCurrency';

interface ResultCardProps {
  amount: number;
  convertedAmount: number;
  fromCurrency: Currency;
  toCurrency: Currency;
  rate: number;
  loading: boolean;
  isLive: boolean;
  updatedAt: string;
}

export function ResultCard({
  amount,
  convertedAmount,
  fromCurrency,
  toCurrency,
  rate,
  loading,
  isLive,
  updatedAt,
}: ResultCardProps) {
  const decimals = toCurrency.code === 'JPY' || toCurrency.code === 'RUP' ? 0 : 2;
  const rupeeAmount =
    toCurrency.code === 'RUP'
      ? convertedAmount
      : fromCurrency.code === 'RUP'
        ? amount
        : null;
  const rupeeBreakdown = rupeeAmount !== null ? breakdownRupees(rupeeAmount) : null;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>Resultado:</Text>
        <Text style={styles.statusText}>
          {isLive ? `Atualizado ${updatedAt}` : 'Offline'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.loadingText}>Carregando cotação...</Text>
        </View>
      ) : (
        <>
          <Text style={styles.sourceText}>
            {formatCurrencyValue(amount, fromCurrency.symbol)} =
          </Text>
          <View style={styles.resultRow}>
            {toCurrency.code === 'RUP' && (
              <Image
                source={require('../../assets/rupee.png')}
                style={styles.resultRupee}
                resizeMode="contain"
              />
            )}
            <Text style={styles.resultText} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrencyValue(convertedAmount, toCurrency.symbol, decimals)}
            </Text>
          </View>
          <Text style={styles.rateText}>
            Taxa de Câmbio: 1 {fromCurrency.code} = {rate.toFixed(4).replace('.', ',')} {toCurrency.code}
          </Text>

          {rupeeBreakdown && (
            <View style={styles.rupeeSection}>
              <Text style={styles.rupeeSectionTitle}>Cores de Rupias (Ocarina of Time)</Text>
              <View style={styles.rupeeGrid}>
                {rupeeBreakdown.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.rupeeChip,
                      item.count > 0 && styles.rupeeChipActive,
                    ]}
                  >
                    <Image source={item.image} style={styles.rupeeChipIcon} resizeMode="contain" />
                    <View>
                      <Text style={styles.rupeeChipCount}>{item.count}x</Text>
                      <Text style={styles.rupeeChipLabel}>
                        {item.label} ({item.value})
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: '#715b16',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 16,
  },
  statusText: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 14,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  loadingText: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 16,
  },
  sourceText: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 17,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultRupee: {
    width: 22,
    height: 34,
  },
  resultText: {
    fontFamily: FONT_FAMILY,
    color: colors.gold,
    fontSize: 36,
    letterSpacing: 0.5,
  },
  rateText: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 15,
    marginTop: 4,
  },
  rupeeSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2d5440',
    gap: 10,
  },
  rupeeSectionTitle: {
    fontFamily: FONT_FAMILY,
    color: colors.gold,
    fontSize: 15,
  },
  rupeeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rupeeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.inputBackground,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    opacity: 0.6,
  },
  rupeeChipActive: {
    opacity: 1,
    borderWidth: 1,
    borderColor: colors.gold,
  },
  rupeeChipIcon: {
    width: 18,
    height: 28,
  },
  rupeeChipCount: {
    fontFamily: FONT_FAMILY,
    color: colors.text,
    fontSize: 16,
  },
  rupeeChipLabel: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 12,
  },
});
