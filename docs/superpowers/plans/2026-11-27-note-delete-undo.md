# Note Delete Undo Banner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Show a four-second delete banner with Undo that restores only the most recently deleted note at its original position.

**Architecture:** Keep the existing note list in `App.tsx`. Add `lastDeleted` state containing the deleted note and index; a `useEffect` owns the four-second timer and clears it on replacement/unmount. Add a small bottom banner and styles, with Jest coverage for expiry, cleanup, undo ordering, and replacement.

**Tech Stack:** React Native, React hooks, TypeScript, Jest, react-test-renderer.

**Spec:** User-provided “Note deleted · Undo” banner requirements in this conversation.

## Global Constraints

- Use `setTimeout` inside `useEffect` and return a cleanup function that calls `clearTimeout`.
- Only the newest deletion is undoable.
- Restore the deleted note at its original list index.
- Keep updates immutable and do not add unrelated refactors.

## Review Focus

- A second deletion must reset the four-second timer and replace the undo target; tested with fake timers.
- Undo must restore the middle item rather than append it; tested with three notes.
- Timer expiry must leave the note deleted; tested after advancing four seconds.
- Undo must hide the banner immediately; tested by querying the banner text.
- Existing search and add/edit flows must remain green; covered by the full existing suite.

### Task 1: Add delete undo behavior

**Files:**
- Modify: `App.tsx`
- Modify: `style.ts`
- Test: `__tests__/App.test.tsx`

**Interfaces:**
- `App.tsx` keeps `handleDelete(id: string)` and adds `handleUndo(): void` plus a `lastDeleted` state value.
- The rendered banner exposes `Note deleted` and an `Undo` press target.

- [ ] Write focused tests with fake timers for expiry, undo, original position, and timer reset after a second deletion.
- [ ] Run the focused tests and confirm they fail because the banner/undo behavior is absent.
- [ ] Implement the smallest production change in `App.tsx` and `style.ts`.
- [ ] Run the focused tests and confirm they pass.
- [ ] Run the complete Jest suite and lint.
