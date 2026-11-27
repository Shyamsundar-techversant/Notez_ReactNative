# Note Search Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a separate `SearchBar` component below the “My Notes” header and filter notes by case-insensitive partial text.

**Architecture:** `SearchBar.tsx` owns only the search input UI and calls an `onChangeText` prop. `App.tsx` owns `searchText`, filters its existing notes array, and passes the filtered array to the existing `FlatList`.

**Tech Stack:** React Native 0.88, React 19, TypeScript, Jest, React Test Renderer.

**Spec:** `docs/superpowers/specs/2026-11-25-note-search-design.md`

## Global Constraints

- Keep the feature simple and do not add a dependency.
- Keep search state and filtering in `App.tsx`.
- Use a separate `SearchBar.tsx` component for the input UI.
- Match partial note text case-insensitively.
- An empty search shows all notes.
- Add no native or package configuration changes.

## Review Focus

- Empty search: all notes remain visible; test in the App integration test.
- Partial text: a note containing the query remains visible; test in the App integration test.
- Uppercase/lowercase differences: matching remains case-insensitive; test in the App integration test.
- No matching notes: the existing empty-list behavior displays “No matching notes.”; test in the App integration test.
- SearchBar contract: the input displays the supplied value and forwards typed text through `onChangeText`; test in the SearchBar test.

### Task 1: Add the SearchBar component

**Files:**
- Create: `SearchBar.tsx`
- Modify: `style.ts`
- Test: `__tests__/SearchBar.test.tsx`

**Interfaces:**
- Consumes: `value: string` and `onChangeText: (value: string) => void`.
- Produces: a native `TextInput` that renders below the parent header when used by `App.tsx`.

- [ ] **Step 1: Write the failing SearchBar test**

Render `SearchBar` with `value="meeting"` and a mock `onChangeText`, assert the input has the supplied value, invoke its `onChangeText` prop with `"meeting notes"`, and assert the callback receives that value.

- [ ] **Step 2: Run the focused test to verify it fails**

Run: `npm test -- --runInBand __tests__/SearchBar.test.tsx`

Expected: FAIL because `SearchBar.tsx` does not exist yet.

- [ ] **Step 3: Implement `SearchBar` in `SearchBar.tsx`**

Export a typed component that renders a React Native `TextInput` with the supplied `value`, `onChangeText`, a beginner-friendly placeholder such as `Search notes...`, and the new search input style.

- [ ] **Step 4: Add the search input style in `style.ts`**

Add only the style needed by the new input, using existing `theme` colors, spacing, font size, border, and radius values.

- [ ] **Step 5: Run the focused test to verify it passes**

Run: `npm test -- --runInBand __tests__/SearchBar.test.tsx`

Expected: PASS.

- [ ] **Step 6: Commit the component**

```bash
git add SearchBar.tsx style.ts __tests__/SearchBar.test.tsx
git commit -m "feat: add note search bar component"
```

### Task 2: Connect search filtering to the notes screen

**Files:**
- Modify: `App.tsx`
- Modify: `__tests__/App.test.tsx`

**Interfaces:**
- Consumes: `SearchBar` from Task 1.
- Produces: the existing notes list filtered by `searchText`.

- [ ] **Step 1: Extend the App test with filtering cases**

Add coverage for empty search, partial matching, case-insensitive matching, and the “No matching notes.” empty state. Use the existing component structure and invoke the rendered search input’s `onChangeText` callback rather than adding a new testing library.

- [ ] **Step 2: Run the App test to verify the new cases fail**

Run: `npm test -- --runInBand __tests__/App.test.tsx`

Expected: FAIL because `App` does not yet render `SearchBar` or filter its notes.

- [ ] **Step 3: Add `searchText` state and filtered notes in `App.tsx`**

Add `const [searchText, setSearchText] = useState('')` and derive `filteredNotes` with a case-insensitive `includes()` check. Keep the existing `notes` state and note editing/deleting behavior unchanged.

- [ ] **Step 4: Render `SearchBar` below the title**

Import and render `SearchBar` immediately after the “My Notes” title, passing `searchText` and `setSearchText` as its props.

- [ ] **Step 5: Render the filtered array and matching empty state**

Pass `filteredNotes` to the existing `FlatList`. Show “No matching notes.” only when notes exist and the search produces no results; preserve the existing “No notes yet...” message when the notes array is empty.

- [ ] **Step 6: Run all verification checks**

Run:

```bash
npm test -- --runInBand
npx tsc --noEmit
npm run lint
```

Expected: all tests pass, TypeScript reports no errors, and lint completes successfully.

- [ ] **Step 7: Commit the integration**

```bash
git add App.tsx __tests__/App.test.tsx
git commit -m "feat: filter notes with search"
```
