import { useEffect, useRef, useState } from "react";
import { formatDocument } from "@codemirror/lsp-client";
import type { EditorView } from "@codemirror/view";
import init, { createMIDI, renderSVG } from "voxalfa-lib";
import defaultText from "./assets/scores/follow-me.vfa?raw";
import { Navbar } from "./components/Navbar";
import Preview from "./components/Preview";
import { StatusBar } from "./components/StatusBar";
import { useTheme } from "./context/theme";
import { CodeEditor } from "./editor/CodeEditor";
import type { CursorPosition } from "./editor/cursor";
import type { PreviewDiagnostics } from "./editor/diagnostics";
import { useMediaQuery } from "./hooks/useMediaQuery";

function sanitizeSvg(svg: string): string {
  return svg.replace("svg {", ".svg-preview svg {");
}

function App() {
  const { mode } = useTheme();
  const isMobile = useMediaQuery("(max-width: 700px)");
  const editorViewRef = useRef<EditorView | null>(null);
  const [editorText, setEditorText] = useState(defaultText);
  const [diagnostics, setDiagnostics] = useState<PreviewDiagnostics>({
    errors: [],
    warnings: [],
    ready: false,
  });
  const [cursor, setCursor] = useState<CursorPosition>({ line: 1, column: 1 });
  const [showPreview, setShowPreview] = useState(!isMobile);
  const [wasmLoaded, setWasmLoaded] = useState(false);
  const [svgPages, setSvgPages] = useState<string[] | null>(null);
  const [midi, setMidi] = useState<Uint8Array | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    init()
      .then(() => setWasmLoaded(true))
      .catch((error) => console.error("Failed to load WASM module", error));
  }, []);

  useEffect(() => {
    if (!wasmLoaded || !diagnostics.ready || diagnostics.errors.length) {
      return;
    }

    let cancelled = false;
    let midiTimeout: number | null = null;

    const timeout = window.setTimeout(async () => {
      try {
        const pages = await renderSVG(editorText);

        if (cancelled) {
          return;
        }

        setSvgPages(pages.map(sanitizeSvg));
        setMidi(null);

        midiTimeout = window.setTimeout(async () => {
          if (cancelled) {
            return;
          }

          try {
            const nextMidi = await createMIDI(editorText);

            if (!cancelled) {
              setMidi(nextMidi);
            }
          } catch {
            if (!cancelled) {
              setMidi(null);
            }
          }
        }, 350);
      } catch {
        if (!cancelled) {
          setSvgPages([]);
          setMidi(null);
        }
      }
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);

      if (midiTimeout !== null) {
        window.clearTimeout(midiTimeout);
      }
    };
  }, [editorText, wasmLoaded, diagnostics.ready, diagnostics.errors.length]);

  const pageCount = svgPages?.length ?? 0;
  const page = Math.min(currentPage, Math.max(pageCount - 1, 0));

  const formatDocumentHandler = () => {
    const view = editorViewRef.current;

    if (view) {
      formatDocument(view);
    }
  };

  return (
    <div
      data-theme={mode}
      className="flex h-dvh flex-col overflow-hidden bg-background"
    >
      <Navbar
        onPreviewToggle={() => setShowPreview((prev) => !prev)}
        onFormat={formatDocumentHandler}
        source={editorText}
        previewOpen={showPreview}
        midi={midi}
        svg={svgPages?.[page] ?? null}
        page={page}
      />

      <div className="relative flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <CodeEditor
              initialText={defaultText}
              mode={mode}
              isMobile={isMobile}
              viewRef={editorViewRef}
              onTextChange={setEditorText}
              onDiagnostics={setDiagnostics}
              onCursorChange={setCursor}
            />
          </div>

          <StatusBar cursor={cursor} diagnostics={diagnostics} />
        </div>

        {showPreview && (
          <Preview
            errors={diagnostics.errors}
            diagnosticsReady={diagnostics.ready}
            wasmLoaded={wasmLoaded}
            svgPages={svgPages}
            midi={midi}
            page={page}
            onPageChange={setCurrentPage}
          />
        )}
      </div>
    </div>
  );
}

export default App;
