// App.tsx
// The "parent" component. It owns the data (state) and passes it down as props.
// One parent FlatList wraps the whole screen: title + button (header) and the notes.

import React, { useState } from 'react';
import { FlatList, Text, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './style';  
import NoteForm from './src/components/NoteForm.tsx';
import NoteItem, { Note } from './src/components/NoteItem.tsx';
import SearchBar from './src/components/SearchBar.tsx';
import useNotes from './hooks/useNotes.js';

export default function App() {
  // 1. STATE
  const [text, setText] = useState('');                            // what is typed in the input
  const [editingId, setEditingId] = useState<string | null>(null); // id of the note being edited
  const [modalVisible, setModalVisible] = useState(false);         // is the modal open?
  const [error, setError] = useState('');                          // validation message ('' = no error)
  const {
    notes,
    totalNotes,
    searchText,
    setSearchText,
    addNote,
    updateNote,
    deleteNote,
    lastDeleted,
    undoDelete,
  } = useNotes();

  // 2. OPEN the modal to add a new note
  const handleOpenAdd = () => {
    setText('');
    setEditingId(null);
    setModalVisible(true);
  };

  // 3. CLOSE the modal and clear the form
  const handleClose = () => {
    setModalVisible(false);
    setText('');
    setEditingId(null);
    setError('');
  };

  // Called every time the user types: update the text and hide the error
  const handleChangeText = (value: string) => {
    setText(value);
    if (error !== '') setError('');
  };

  // 4. ADD or UPDATE
  const handleSave = () => {
    if (editingId) {
      if (!updateNote(editingId, text)) {
        setError('Note cannot be empty. Please write something.');
        return;
      }

      handleClose();
      return;
    } else {
      if (!addNote(text)) {
        setError('Note cannot be empty. Please write something.');
        return;
      }

      setText('');
      setError('');
      return;
    }
  };

  // 5. EDIT: load the note into the input and open the modal
  const handleEdit = (note: Note) => {
    setText(note.text);
    setEditingId(note.id);
    setModalVisible(true);
  };

  // 6. SCREEN
  return (
    <SafeAreaView style={styles.container}>
      {/* Parent FlatList: everything on the screen scrolls inside it */}
      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        // The header (title + button) is wrapped inside the parent list
        ListHeaderComponent={
          <>
            <Text style={styles.title}>My Notes</Text>

            {lastDeleted && (
              <View testID="undoBanner" style={styles.undoBanner}>
                <Text style={styles.undoText}>Note deleted</Text>
                <Pressable
                  onPress={undoDelete}
                  style={({ pressed }) => [styles.undoButton, pressed && styles.pressed]}
                >
                  <Text style={styles.undoButtonText}>Undo</Text>
                </Pressable>
              </View>
            )}

            <SearchBar value={searchText} onChangeText={setSearchText} />

            <Pressable
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
              onPress={handleOpenAdd}
            >
              <Text style={styles.addButtonText}>+ New note</Text>
            </Pressable>
          </>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {totalNotes === 0 ? 'No notes yet. Tap "New note" to add one.' : 'No matching notes.'}
          </Text>
        }
        renderItem={({ item }) => (
          <NoteItem note={item} onEdit={handleEdit} onDelete={deleteNote} />
        )}
      />

      <NoteForm
        visible={modalVisible}
        value={text}
        isEditing={editingId !== null}
        error={error}
        onChangeText={handleChangeText}
        onSave={handleSave}
        onCancel={handleClose}
      />
    </SafeAreaView>
  );
}
