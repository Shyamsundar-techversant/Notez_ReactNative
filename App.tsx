// App.tsx
// The "parent" component. It owns the data (state) and passes it down as props.
// One parent FlatList wraps the whole screen: title + button (header) and the notes.

import React, { useEffect, useState } from 'react';
import { FlatList, Text, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './style';  
import NoteForm from './src/components/NoteForm.tsx';
import NoteItem, { Note } from './src/components/NoteItem.tsx';
import SearchBar from './src/components/SearchBar.tsx';

export default function App() {
  // 1. STATE
  const [notes, setNotes] = useState<Note[]>([]);                  // the array of notes
  const [searchText, setSearchText] = useState('');                // what is typed in the search bar
  const [text, setText] = useState('');                            // what is typed in the input
  const [editingId, setEditingId] = useState<string | null>(null); // id of the note being edited
  const [modalVisible, setModalVisible] = useState(false);         // is the modal open?
  const [error, setError] = useState('');                          // validation message ('' = no error)
  const [lastDeleted, setLastDeleted] = useState<{ note: Note; index: number } | null>(null);
  const filteredNotes = notes.filter(note =>
    note.text.toLowerCase().includes(searchText.trim().toLowerCase()),
  );

  useEffect(() => {
    if (!lastDeleted) return;

    const timeoutId = setTimeout(() => setLastDeleted(null), 4000);
    return () => clearTimeout(timeoutId);
  }, [lastDeleted]);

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
    const trimmed = text.trim();
    if (trimmed === '') {
      setError('Note cannot be empty. Please write something.'); // show error in the modal
      return;
    }

    if (editingId) {
      // Update: replace the text of the matching note
      setNotes(notes.map(n => (n.id === editingId ? { ...n, text: trimmed } : n)));
    } else {
      // Add: put the new note at the top of the array
      const newNote: Note = { id: Date.now().toString(), text: trimmed };
      setNotes(previousNotes => [newNote, ...previousNotes]);
      setText('');
      setError('');
      return;
    }

    handleClose();
  };

  // 5. EDIT: load the note into the input and open the modal
  const handleEdit = (note: Note) => {
    setText(note.text);
    setEditingId(note.id);
    setModalVisible(true);
  };

  // 6. DELETE: keep every note except the one with this id
  const handleDelete = (id: string) => {
    const deletedIndex = notes.findIndex(note => note.id === id);
    if (deletedIndex === -1) return;

    setLastDeleted({ note: notes[deletedIndex], index: deletedIndex });
    setNotes(previousNotes => previousNotes.filter(n => n.id !== id));
  };

  // 7. UNDO: put the most recently deleted note back in its original position
  const handleUndo = () => {
    if (!lastDeleted) return;

    setNotes(previousNotes => {
      if (previousNotes.some(note => note.id === lastDeleted.note.id)) return previousNotes;

      const index = Math.min(lastDeleted.index, previousNotes.length);
      return [
        ...previousNotes.slice(0, index),
        lastDeleted.note,
        ...previousNotes.slice(index),
      ];
    });
    setLastDeleted(null);
  };

  // 8. SCREEN
  return (
    <SafeAreaView style={styles.container}>
      {/* Parent FlatList: everything on the screen scrolls inside it */}
      <FlatList
        data={filteredNotes}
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
                  onPress={handleUndo}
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
            {notes.length === 0 ? 'No notes yet. Tap "New note" to add one.' : 'No matching notes.'}
          </Text>
        }
        renderItem={({ item }) => (
          <NoteItem note={item} onEdit={handleEdit} onDelete={handleDelete} />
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
