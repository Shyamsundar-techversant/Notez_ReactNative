// components/NoteItem.tsx
// Shows ONE note. App.tsx passes the note and the edit/delete functions as props.
// The Edit / Delete buttons are drawn with a (horizontal) FlatList.

import React from 'react';
import { View, Text, Pressable, FlatList } from 'react-native';
import { styles } from '../../style';

export type Note = {
  id: string;
  text: string;
};

// One button in the row of actions
type NoteAction = {
  id: string;
  label: string;
  onPress: () => void;
  isDanger?: boolean; // true = show in red
};

type NoteItemProps = {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
};

export default function NoteItem({ note, onEdit, onDelete }: NoteItemProps) {
  // The data array for the inner FlatList
  const actions: NoteAction[] = [
    { id: 'edit', label: 'Edit', onPress: () => onEdit(note) },
    { id: 'delete', label: 'Delete', onPress: () => onDelete(note.id), isDanger: true },
  ];

  return (
    <View style={styles.noteCard}>
      <Text style={styles.noteText}>{note.text}</Text>

      <FlatList
        data={actions}
        horizontal                      // a row, so it can sit inside the parent list
        scrollEnabled={false}           // only 2 buttons, no scrolling needed
        keyExtractor={item => item.id}
        style={styles.noteActionsList}
        contentContainerStyle={styles.noteActions}
        renderItem={({ item }) => (
          <Pressable
            onPress={item.onPress}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={[styles.actionText, item.isDanger && styles.deleteText]}>
              {item.label}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}