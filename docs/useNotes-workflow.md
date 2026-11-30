# `useNotes` Custom Hook Workflow

## Purpose

The notes logic was moved from `App.tsx` into:

```text
hooks/useNotes.js
```

The screen now focuses on displaying the interface and responding to button presses. The hook owns the notes data and all operations that change or filter it.

## 1. Calling the hook

`App.tsx` calls the hook once at the top of the component:

```tsx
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
```

The hook returns the data and functions that the screen needs.

## 2. State inside `useNotes`

```js
const [notes, setNotes] = useState([]);
const [searchText, setSearchText] = useState('');
const [lastDeleted, setLastDeleted] = useState(null);
```

- `notes` stores every note.
- `searchText` stores the current search input.
- `lastDeleted` stores the most recently deleted note and its original position for Undo.

The screen does not access `setNotes` because it remains private to the hook.

## 3. Searching notes

```js
const filteredNotes = notes.filter(note =>
  note.text.toLowerCase().includes(searchText.trim().toLowerCase()),
);
```

The search is case-insensitive and supports partial matches.

The hook returns the filtered list as `notes`:

```js
return {
  notes: filteredNotes,
  totalNotes: notes.length,
  // other values and functions...
};
```

`totalNotes` lets the screen distinguish between:

- No notes created: `No notes yet...`
- Notes exist but none match the search: `No matching notes.`

## 4. Creating a note

```js
const addNote = text => {
  const trimmed = text.trim();
  if (trimmed === '') return false;

  const newNote = { id: Date.now().toString(), text: trimmed };
  setNotes(previousNotes => [newNote, ...previousNotes]);
  return true;
};
```

The function trims the text and returns `false` for an empty note. The screen uses that result to display the validation message.

For valid input, a new note is placed at the beginning of a new array.

## 5. Updating a note

```js
const updateNote = (id, text) => {
  const trimmed = text.trim();
  if (trimmed === '') return false;

  setNotes(previousNotes => previousNotes.map(note => (
    note.id === id ? { ...note, text: trimmed } : note
  )));

  return true;
};
```

`map()` creates a new array. Only the note with the matching ID receives the new text; all other notes are preserved.

## 6. Deleting a note

```js
const deleteNote = id => {
  const deletedIndex = notes.findIndex(note => note.id === id);
  if (deletedIndex === -1) return;

  setLastDeleted({ note: notes[deletedIndex], index: deletedIndex });
  setNotes(previousNotes => previousNotes.filter(note => note.id !== id));
};
```

The function:

1. Finds the note and its index.
2. Saves that information for Undo.
3. Uses `filter()` to create a new array without the note.

## 7. Undoing a delete

```js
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
```

The deleted note is inserted back at its original position. Clearing `lastDeleted` hides the Undo banner.

The hook also removes the Undo option after four seconds:

```js
useEffect(() => {
  if (!lastDeleted) return;

  const timeoutId = setTimeout(() => setLastDeleted(null), 4000);
  return () => clearTimeout(timeoutId);
}, [lastDeleted]);
```

## 8. How `App.tsx` uses the hook

The screen passes hook values to the UI:

```tsx
<FlatList data={notes} />

<SearchBar
  value={searchText}
  onChangeText={setSearchText}
/>

<NoteItem
  note={item}
  onDelete={deleteNote}
/>
```

When the user presses a button, the screen calls a function from the hook:

```tsx
addNote(text);
updateNote(editingId, text);
deleteNote(noteId);
undoDelete();
```

The screen never directly changes the notes array.

## 9. Why immutable updates are used

These patterns create new arrays:

```js
[newNote, ...previousNotes]
```

```js
previousNotes.map(...)
```

```js
previousNotes.filter(...)
```

React can detect the new array reference and re-render the screen. Direct mutation, such as `notes.push(newNote)`, changes the old array in place and can leave the UI stale.

## Questions and answers

### 1. What is the difference between a custom hook and a normal helper function?

A normal helper function usually receives values and returns a result. A custom hook uses React hooks such as `useState` and `useEffect` to manage reusable stateful behavior.

### 2. If two components each call `useNotes()`, do they share the same notes?

No. Each component gets its own state because every `useNotes()` call creates separate `useState` instances. Shared notes require lifted state or an external store.

### 3. Why must a new array be created when notes change?

React uses object references to detect changes. Creating a new array with spread, `map()`, or `filter()` gives React a new reference and allows it to re-render the updated notes.
