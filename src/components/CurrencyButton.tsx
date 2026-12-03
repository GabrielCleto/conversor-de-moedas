import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Currency } from '../constants/currencies';
import { colors, FONT_FAMILY } from '../styles/colors';

interface CurrencyButtonProps {
  currency: Currency;
  selected: boolean;
  variant?: 'primary' | 'secondary';
  onPress: () => void;
}

export function CurrencyButton({
  currency,
  selected,
  variant = 'primary',
  onPress,
}: CurrencyButtonProps) {
  const activeStyle = variant === 'secondary' ? styles.buttonSecondary : styles.buttonPrimary;

  return (
    <TouchableOpacity
      style={[styles.button, selected && activeStyle]}
      onPress={onPress}
      activeOpacity={0.75}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${currency.code} - ${currency.name}`}
    >
      {currency.code === 'RUP' && (
        <Image
          source={require('../../assets/rupee.png')}
          style={styles.rupeeIcon}
          resizeMode="contain"
        />
      )}
      <Text style={[styles.code, selected && styles.codeSelected]}>{currency.code}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.inputBackground,
  },
  buttonPrimary: {
    backgroundColor: colors.primary,
  },
  buttonSecondary: {
    backgroundColor: colors.secondary,
  },
  rupeeIcon: {
    width: 12,
    height: 18,
  },
  code: {
    fontFamily: FONT_FAMILY,
    color: colors.textSecondary,
    fontSize: 16,
    letterSpacing: 0.5,
  },
  codeSelected: {
    color: colors.text,
  },
});
