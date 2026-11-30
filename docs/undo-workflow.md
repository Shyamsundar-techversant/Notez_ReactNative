# Note Delete and Undo Workflow

## Overview

The delete and undo feature is controlled by `App.tsx`. The `App` component owns the notes array, the deleted-note information, and the undo banner.

The workflow is:

```text
User presses Delete
        ↓
The deleted note and its index are saved
        ↓
The note is removed from the notes array
        ↓
The undo banner appears below “My Notes”
        ↓
User presses Undo
        ↓
The note is inserted back at its original position
```

## 1. Notes state

```tsx
const [notes, setNotes] = useState<Note[]>([]);
```

`notes` contains the current notes displayed by the application.

Each note has this structure:

```tsx
type Note = {
  id: string;
  text: string;
};
```

## 2. Deleted-note state

```tsx
const [lastDeleted, setLastDeleted] = useState<{
  note: Note;
  index: number;
} | null>(null);
```

`lastDeleted` stores the most recently deleted note and its original array position.

Example:

```tsx
{
  note: { id: '3', text: 'Meeting notes' },
  index: 1
}
```

Only the latest deletion can be undone. When `lastDeleted` is `null`, the undo banner is hidden.

## 3. Delete workflow

The delete button calls `handleDelete` with the note ID.

```tsx
const handleDelete = (id: string) => {
  const deletedIndex = notes.findIndex(note => note.id === id);
  if (deletedIndex === -1) return;

  setLastDeleted({
    note: notes[deletedIndex],
    index: deletedIndex,
  });

  setNotes(previousNotes => previousNotes.filter(note => note.id !== id));
};
```

The function performs three steps:

1. Finds the note's current index.
2. Saves the note and index in `lastDeleted`.
3. Removes the note from `notes`.

The functional state update, `previousNotes => ...`, ensures that the latest notes state is used. This prevents one delete operation from accidentally overwriting another state update.

## 4. Undo workflow

The Undo button calls `handleUndo`.

```tsx
const handleUndo = () => {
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

The function:

1. Stops if there is no deleted note.
2. Checks that the note has not already been restored.
3. Splits the current array at the original index.
4. Inserts the deleted note between the two parts.
5. Clears `lastDeleted`, which hides the banner.

For example:

```text
Before delete:  [A, B, C]
Delete B:       [A, C]
Undo:           [A, B, C]
```

## 5. Undo timer

The banner is available for four seconds:

```tsx
useEffect(() => {
  if (!lastDeleted) return;

  const timeoutId = setTimeout(() => setLastDeleted(null), 4000);

  return () => clearTimeout(timeoutId);
}, [lastDeleted]);
```

When a note is deleted, the timer starts. If another note is deleted, the previous timer is cleared and a new four-second timer starts. When the timer expires, `lastDeleted` becomes `null`, so the note remains deleted and the banner disappears.

## 6. Banner placement

The banner is rendered inside `FlatList`'s `ListHeaderComponent`:

```tsx
<Text style={styles.title}>My Notes</Text>

{lastDeleted && (
  <View testID="undoBanner" style={styles.undoBanner}>
    <Text style={styles.undoText}>Note deleted</Text>
    <Pressable onPress={handleUndo}>
      <Text style={styles.undoButtonText}>Undo</Text>
    </Pressable>
  </View>
)}
```

Because the banner is part of the list header, it appears directly below the “My Notes” title and before the search bar. The previous full-screen absolute overlay is no longer used.

## 7. Styling

The banner styles are defined in `style.ts`:

- `undoBanner` creates the dark horizontal banner.
- `undoText` styles the “Note deleted” message.
- `undoButton` controls the button spacing.
- `undoButtonText` styles the “Undo” label.

## 8. Tests

`__tests__/App.test.tsx` covers:

- The note remains deleted after four seconds.
- The banner appears in the list header.
- Undo restores the deleted note.
- Undo hides the banner.
- Undo restores the original position.
- Multiple delete updates do not overwrite the latest notes state.
- A new deletion resets the banner timer.

## Important limitation

The notes are currently stored only in React state. They are retained while the app is running, but they are not persisted to device storage. Reloading or restarting the app resets the notes array to empty unless persistent storage such as AsyncStorage is added.
