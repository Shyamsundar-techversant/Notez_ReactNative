# Note Search Design

## Goal

Add a simple search bar below the “My Notes” header. As the user types, notes whose text contains the search text are shown. Matching is case-insensitive, and an empty search shows all notes.

## Design

Create a small `SearchBar` component in `SearchBar.tsx`. It will receive the current search value and an `onChangeText` callback from `App.tsx`, and render a React Native `TextInput`.

Keep the search state and filtering in `App.tsx`, because that component owns the notes array. The existing `FlatList` will receive a filtered notes array created with `notes.filter(...)` and `toLowerCase().includes(...)`.

Add only the search input style to the existing `style.ts` file. No package or native configuration changes are needed.

## Data flow

`TextInput` → `SearchBar.onChangeText` → `App.searchText` → filtered notes → existing `FlatList`.

## Empty states

The existing empty state remains unchanged for an empty notes list. If notes exist but none match, the list will use a simple “No matching notes.” message.

## Testing

Run the existing Jest test and TypeScript/lint checks available in the project. Verify manually that:

- The search bar appears below “My Notes”.
- Searching matches partial text.
- Uppercase and lowercase differences do not matter.
- Clearing the search shows all notes again.
