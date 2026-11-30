import { useEffect, useState } from 'react';

export default function useNotes() {
  const [notes, setNotes] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [lastDeleted, setLastDeleted] = useState(null);

  const filteredNotes = notes.filter(note =>
    note.text.toLowerCase().includes(searchText.trim().toLowerCase()),
  );

  useEffect(() => {
    if (!lastDeleted) return;

    const timeoutId = setTimeout(() => setLastDeleted(null), 4000);
    return () => clearTimeout(timeoutId);
  }, [lastDeleted]);

  const addNote = text => {
    const trimmed = text.trim();
    if (trimmed === '') return false;

    const newNote = { id: Date.now().toString(), text: trimmed };
    setNotes(previousNotes => [newNote, ...previousNotes]);
    return true;
  };

  const updateNote = (id, text) => {
    const trimmed = text.trim();
    if (trimmed === '') return false;

    setNotes(previousNotes => previousNotes.map(note => (
      note.id === id ? { ...note, text: trimmed } : note
    )));
    return true;
  };

  const deleteNote = id => {
    const deletedIndex = notes.findIndex(note => note.id === id);
    if (deletedIndex === -1) return;

    setLastDeleted({ note: notes[deletedIndex], index: deletedIndex });
    setNotes(previousNotes => previousNotes.filter(note => note.id !== id));
  };

  const undoDelete = () => {
    if (!lastDeleted) return;

    setNotes(previousNotes => {
      if (previousNotes.some(note => note.id === lastDeleted.note.id)) {
        return previousNotes;
      }

      const index = Math.min(lastDeleted.index, previousNotes.length);
      return [
        ...previousNotes.slice(0, index),
        lastDeleted.note,
        ...previousNotes.slice(index),
      ];
    });
    setLastDeleted(null);
  };

  return {
    notes: filteredNotes,
    totalNotes: notes.length,
    searchText,
    setSearchText,
    addNote,
    updateNote,
    deleteNote,
    lastDeleted,
    undoDelete,
  };
}
