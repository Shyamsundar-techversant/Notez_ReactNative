import React from 'react';
import { TextInput } from 'react-native';
import { styles } from '../../style';
import { theme } from '../../theme';

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
};

export default function SearchBar({ value, onChangeText }: SearchBarProps) {
  return (
    <TextInput
      style={styles.searchInput}
      placeholder="Search notes..."
      placeholderTextColor={theme.colors.textMuted}
      value={value}
      onChangeText={onChangeText}
    />
  );
}
