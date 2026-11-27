// App.tsx
// The "parent" component. It owns the data (state) and passes it down as props.
// One parent FlatList wraps the whole screen: title + button (header) and the notes.

import React, { useState } from 'react';
import { FlatList, Text, Pressable } from 'react-native';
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
  const filteredNotes = notes.filter(note =>
    note.text.toLowerCase().includes(searchText.trim().toLowerCase()),
  );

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
      setNotes([newNote, ...notes]);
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
    setNotes(notes.filter(n => n.id !== id));
  };

  // 7. SCREEN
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
