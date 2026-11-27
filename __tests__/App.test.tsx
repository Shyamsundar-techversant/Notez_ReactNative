/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('react-native', () => {
  const ReactLib = require('react');
  const createComponent = (name: string) => (props: any) =>
    ReactLib.createElement(
      name,
      props,
      typeof props.children === 'function' ? props.children({ pressed: false }) : props.children,
    );
  const TestFlatList = (props: any) => ReactLib.createElement(
    'FlatList',
    props,
    props.ListHeaderComponent,
    props.data.length === 0
      ? props.ListEmptyComponent
      : props.data.map((item: any, index: number) =>
        ReactLib.createElement(
          ReactLib.Fragment,
          { key: item.id ?? index },
          props.renderItem({ item, index }),
        ),
      ),
  );

  return {
    FlatList: TestFlatList,
    Modal: createComponent('Modal'),
    Pressable: createComponent('Pressable'),
    StyleSheet: { create: (styles: any) => styles },
    Text: createComponent('Text'),
    TextInput: createComponent('TextInput'),
    View: createComponent('View'),
  };
});

jest.mock('react-native-safe-area-context', () => {
  const ReactLib = require('react');

  return {
    SafeAreaView: (props: any) => ReactLib.createElement('SafeAreaView', props, props.children),
  };
});

import { FlatList, Pressable, Text, TextInput } from 'react-native';
import App from '../App';

const findButton = (renderer: ReturnType<typeof ReactTestRenderer.create>, label: string) =>
  renderer.root.findAllByType(Pressable).find(button =>
    button.findAllByType(Text).some(text => text.props.children === label),
  );

const addNote = async (renderer: ReturnType<typeof ReactTestRenderer.create>, text: string) => {
  await ReactTestRenderer.act(async () => {
    findButton(renderer, '+ New note')!.props.onPress();
  });

  await ReactTestRenderer.act(async () => {
    const input = renderer.root
      .findAllByType(TextInput)
      .find(item => item.props.placeholder === 'Write a note...');
    input!.props.onChangeText(text);
  });

  await ReactTestRenderer.act(async () => {
    findButton(renderer, 'Save')!.props.onPress();
  });
};

test('filters notes by partial text without case sensitivity', async () => {
  let renderer: ReturnType<typeof ReactTestRenderer.create>;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  await addNote(renderer!, 'React Native ideas');
  await addNote(renderer!, 'Grocery list');

  const allNotesList = renderer!.root.findAllByType(FlatList)[0];
  expect(allNotesList.props.data).toHaveLength(2);

  const searchInput = renderer!.root
    .findAllByType(TextInput)
    .find(item => item.props.placeholder === 'Search notes...');
  expect(searchInput).toBeDefined();

  await ReactTestRenderer.act(async () => {
    searchInput!.props.onChangeText('NATIVE');
  });

  const notesList = renderer!.root.findAllByType(FlatList)[0];
  expect(notesList.props.data).toHaveLength(1);
  expect(notesList.props.data[0].text).toBe('React Native ideas');
});

test('shows a matching empty state when no notes match', async () => {
  let renderer: ReturnType<typeof ReactTestRenderer.create>;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });

  await addNote(renderer!, 'React Native ideas');

  const searchInput = renderer!.root
    .findAllByType(TextInput)
    .find(item => item.props.placeholder === 'Search notes...');
  expect(searchInput).toBeDefined();

  await ReactTestRenderer.act(async () => {
    searchInput!.props.onChangeText('calendar');
  });

  expect(
    renderer!.root.findAllByType(Text).some(text => text.props.children === 'No matching notes.'),
  ).toBe(true);
});
