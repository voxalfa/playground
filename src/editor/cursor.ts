import type { EditorState } from "@codemirror/state";

interface CursorPosition {
  line: number;
  column: number;
}

function getCursorPosition(state: EditorState): CursorPosition {
  const head = state.selection.main.head;
  const line = state.doc.lineAt(head);

  return { line: line.number, column: head - line.from + 1 };
}

export { getCursorPosition, type CursorPosition };
