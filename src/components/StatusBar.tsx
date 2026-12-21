import { CircleCheck, CircleX, TriangleAlert } from "lucide-react";
import type { CursorPosition } from "../editor/cursor";
import type { PreviewDiagnostics } from "../editor/diagnostics";

function StatusBar(props: {
  cursor: CursorPosition;
  diagnostics: PreviewDiagnostics;
}) {
  const { errors, warnings, ready } = props.diagnostics;

  return (
    <div className="flex shrink-0 items-center justify-between border-t border-border bg-surface px-3 py-1.5 text-xs text-muted select-none">
      <div className="flex min-w-0 items-center gap-3">
        <span className="shrink-0 tabular-nums">
          Ln {props.cursor.line}, Col {props.cursor.column}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-3 tabular-nums">
        {!ready ? (
          <span>Checking…</span>
        ) : errors.length === 0 && warnings.length === 0 ? (
          <span className="flex items-center gap-1">
            <CircleCheck className="size-3.5" />
            No issues
          </span>
        ) : (
          <>
            {errors.length > 0 && (
              <span className="flex items-center gap-1">
                <CircleX className="size-3.5 text-accent" /> {errors.length}
              </span>
            )}
            {warnings.length > 0 && (
              <span className="flex items-center gap-1">
                <TriangleAlert className="size-3.5 text-amber-500" />{" "}
                {warnings.length}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export { StatusBar };
