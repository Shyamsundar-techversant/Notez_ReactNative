/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { TextInput } from 'react-native';
import SearchBar from '../src/components/SearchBar';

test('shows the search value and forwards typed text', async () => {
  const onChangeText = jest.fn();
  let renderer: ReturnType<typeof ReactTestRenderer.create>;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(
      <SearchBar value="meeting" onChangeText={onChangeText} />,
    );
  });
  const input = renderer!.root.findByType(TextInput);

  expect(input.props.value).toBe('meeting');

  input.props.onChangeText('meeting notes');

  expect(onChangeText).toHaveBeenCalledWith('meeting notes');
});
