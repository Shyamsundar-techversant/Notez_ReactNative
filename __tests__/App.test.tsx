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
  const TestTextInput = ReactLib.forwardRef((props: any, ref: any) =>
    ReactLib.createElement('TextInput', { ...props, ref }),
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
    TextInput: TestTextInput,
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
import { Note } from '../src/components/NoteItem';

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

test('keeps the note input focused after adding a note', async () => {
  const focus = jest.fn();
  let renderer: ReturnType<typeof ReactTestRenderer.create>;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />, {
      createNodeMock: element => element.type === 'TextInput' ? { focus } : {},
    });
  });

  await ReactTestRenderer.act(async () => {
    findButton(renderer!, '+ New note')!.props.onPress();
  });
  focus.mockClear();

  const input = renderer!.root
    .findAllByType(TextInput)
    .find(item => item.props.placeholder === 'Write a note...');
  await ReactTestRenderer.act(async () => {
    input!.props.onChangeText('First note');
  });

  await ReactTestRenderer.act(async () => {
    findButton(renderer!, 'Save')!.props.onPress();
  });

  const savedInput = renderer!.root
    .findAllByType(TextInput)
    .find(item => item.props.placeholder === 'Write a note...');
  expect(savedInput).toBeDefined();
  expect(savedInput!.props.value).toBe('');
  expect(focus).toHaveBeenCalled();
  expect(renderer!.root.findAllByType(FlatList)[0].props.data).toHaveLength(1);
});

test('does not create an empty note', async () => {
  let renderer: ReturnType<typeof ReactTestRenderer.create>;

  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await ReactTestRenderer.act(async () => {
    findButton(renderer!, '+ New note')!.props.onPress();
  });
  await ReactTestRenderer.act(async () => {
    findButton(renderer!, 'Save')!.props.onPress();
  });

  expect(renderer!.root.findAllByType(FlatList)[0].props.data).toHaveLength(0);
  expect(renderer!.root.findAllByType(Text).some(text =>
    text.props.children === 'Note cannot be empty. Please write something.',
  )).toBe(true);
});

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

describe('delete undo banner', () => {
  let nextId = 1;

  beforeEach(() => {
    jest.useFakeTimers();
    nextId = 1;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const findLabeledButtons = (
    renderer: ReturnType<typeof ReactTestRenderer.create>,
    label: string,
  ) => renderer.root.findAllByType(Pressable).filter(button =>
    button.findAllByType(Text).some(text => text.props.children === label),
  );

  const getNotes = (renderer: ReturnType<typeof ReactTestRenderer.create>) =>
    renderer.root.findAllByType(FlatList)[0].props.data;

  const addNoteWithUniqueId = async (
    renderer: ReturnType<typeof ReactTestRenderer.create>,
    text: string,
  ) => {
    await ReactTestRenderer.act(async () => {
      findButton(renderer, '+ New note')!.props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      const input = renderer.root
        .findAllByType(TextInput)
        .find(item => item.props.placeholder === 'Write a note...');
      input!.props.onChangeText(text);
    });

    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(nextId++);
    try {
      await ReactTestRenderer.act(async () => {
        findButton(renderer, 'Save')!.props.onPress();
      });
    } finally {
      nowSpy.mockRestore();
    }
  };

  test('keeps a deleted note deleted after the banner expires', async () => {
    let renderer: ReturnType<typeof ReactTestRenderer.create>;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await addNoteWithUniqueId(renderer!, 'Temporary note');

    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Delete')[0].props.onPress();
    });

    expect(renderer!.root.findAllByType(Text).some(text => text.props.children === 'Note deleted')).toBe(true);
    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(4000);
    });

    expect(getNotes(renderer!)).toHaveLength(0);
    expect(renderer!.root.findAllByType(Text).some(text => text.props.children === 'Note deleted')).toBe(false);
  });

  test('shows the delete banner in the list header', async () => {
    let renderer: ReturnType<typeof ReactTestRenderer.create>;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await addNoteWithUniqueId(renderer!, 'Temporary note');

    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Delete')[0].props.onPress();
    });

    expect(renderer!.root.findByProps({ testID: 'undoBanner' })).toBeDefined();
    expect(renderer!.root.findAllByProps({ testID: 'undoOverlayContainer' })).toHaveLength(0);
    expect(renderer!.root.findAllByType('BlurView' as any)).toHaveLength(0);

    const headerChildren = renderer!.root.findAllByType(FlatList)[0]
      .props.ListHeaderComponent.props.children;
    expect(headerChildren[0].props.children).toBe('My Notes');
    expect(headerChildren[1].props.testID).toBe('undoBanner');
  });

  test('restores the deleted note and hides the banner when Undo is pressed', async () => {
    let renderer: ReturnType<typeof ReactTestRenderer.create>;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await addNoteWithUniqueId(renderer!, 'Restorable note');

    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Delete')[0].props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Undo')[0].props.onPress();
    });

    expect(getNotes(renderer!)).toHaveLength(1);
    expect(getNotes(renderer!)[0].text).toBe('Restorable note');
    expect(renderer!.root.findAllByType(Text).some(text => text.props.children === 'Note deleted')).toBe(false);
  });

  test('undo keeps the latest deletion state when deletes are batched', async () => {
    let renderer: ReturnType<typeof ReactTestRenderer.create>;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await addNoteWithUniqueId(renderer!, 'First note');
    await addNoteWithUniqueId(renderer!, 'Second note');

    await ReactTestRenderer.act(async () => {
      const deleteButtons = findLabeledButtons(renderer!, 'Delete');
      deleteButtons[0].props.onPress();
      deleteButtons[1].props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Undo')[0].props.onPress();
    });

    expect(getNotes(renderer!).map((note: Note) => note.text)).toEqual(['First note']);
  });

  test('restores the deleted note at its original position', async () => {
    let renderer: ReturnType<typeof ReactTestRenderer.create>;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    for (const note of ['one', 'two', 'three', 'four', 'five']) {
      await addNoteWithUniqueId(renderer!, note);
    }

    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Delete')[2].props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Undo')[0].props.onPress();
    });

    expect(getNotes(renderer!).map((note: Note) => note.text)).toEqual([
      'five',
      'four',
      'three',
      'two',
      'one',
    ]);
  });

  test('resets the banner timer when another note is deleted', async () => {
    let renderer: ReturnType<typeof ReactTestRenderer.create>;

    await ReactTestRenderer.act(async () => {
      renderer = ReactTestRenderer.create(<App />);
    });
    await addNoteWithUniqueId(renderer!, 'First note');
    await addNoteWithUniqueId(renderer!, 'Second note');

    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Delete')[0].props.onPress();
      jest.advanceTimersByTime(2000);
    });
    await ReactTestRenderer.act(async () => {
      findLabeledButtons(renderer!, 'Delete')[0].props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(renderer!.root.findAllByType(Text).some(text => text.props.children === 'Note deleted')).toBe(true);

    await ReactTestRenderer.act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(renderer!.root.findAllByType(Text).some(text => text.props.children === 'Note deleted')).toBe(false);
  });
});
