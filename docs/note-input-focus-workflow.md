# Note Input Focus Workflow

## Goal

After saving a new note, the input should:

1. Add the note to the list.
2. Clear the input.
3. Keep the add modal open.
4. Place the cursor back in the input.

This allows multiple notes to be added without clicking the input again.

## 1. Creating the ref

In `src/components/NoteForm.tsx`:

```tsx
const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
```

`useRef` creates a persistent container with a `.current` property.

Initially:

```tsx
inputRef.current === null
```

After the `TextInput` is mounted, React places the native input instance in:

```tsx
inputRef.current
```

`React.ComponentRef<typeof TextInput>` is the TypeScript type of the native `TextInput` instance. It is used instead of the deprecated `React.ElementRef` type.

## 2. Connecting the ref to TextInput

```tsx
<TextInput
  ref={inputRef}
  value={value}
  onChangeText={onChangeText}
  multiline
/>
```

The `ref` prop connects the React ref to the actual input. This gives the component access to methods such as:

```tsx
inputRef.current?.focus();
```

The `?.` operator prevents an error if the input has not mounted yet.

## 3. Focusing the input

```tsx
useEffect(() => {
  if (visible && !isEditing && value === '') {
    inputRef.current?.focus();
  }
}, [visible, isEditing, value]);
```

This effect runs after React updates the screen.

The input receives focus only when:

- The modal is visible.
- The form is adding a new note, not editing an existing note.
- The input value is empty.

When a note is saved, the parent sets the value to an empty string. That change triggers the effect, and the input receives focus again.

## 4. Saving a new note

In `App.tsx`, `handleSave` handles both adding and editing:

```tsx
const newNote: Note = { id: Date.now().toString(), text: trimmed };

setNotes(previousNotes => [newNote, ...previousNotes]);
setText('');
setError('');
return;
```

The steps are:

1. Create a note from the entered text.
2. Add it to the beginning of the notes array.
3. Clear the controlled input value with `setText('')`.
4. Clear any previous validation error.
5. Keep the modal open by returning before `handleClose()`.

After `setText('')` causes a re-render, the `useEffect` in `NoteForm` calls `focus()`.

## 5. Add flow versus edit flow

New note flow:

```text
Type note
   ↓
Press Save
   ↓
Add note to list
   ↓
Clear input
   ↓
Focus input again
```

Edit flow:

```text
Open existing note
   ↓
Change text
   ↓
Press Update
   ↓
Update note
   ↓
Close modal
```

The form remains open only when adding new notes. Updating an existing note keeps the previous behavior and closes the modal.

## 6. Why useRef instead of useState?

State is used for values displayed on screen, such as the input text:

```tsx
const [text, setText] = useState('');
```

The ref is used to reach the native input and call an imperative method:

```tsx
inputRef.current?.focus();
```

Changing `inputRef.current` does not cause a component re-render. This is appropriate because focusing the input is an interaction with the native element, not displayed application data.

## 7. Expected result

The user can now:

1. Open New note.
2. Type a note.
3. Press Save.
4. Immediately type another note.
5. Press Save again without clicking the input.

The TypeScript ref type uses `React.ComponentRef`, so it does not produce the deprecation warning associated with `React.ElementRef`.
