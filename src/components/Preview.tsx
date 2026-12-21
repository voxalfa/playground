import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Pause,
  Play,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as Slider from "@radix-ui/react-slider";
import type { PreviewDiagnostic } from "../editor/diagnostics";
import { usePlayback } from "../hooks/usePlayback";
import { PreviewErrorView } from "./PreviewErrorView";

const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_STEP = 0.25;

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function Preview(props: {
  errors: PreviewDiagnostic[];
  diagnosticsReady: boolean;
  wasmLoaded: boolean;
  svgPages: string[] | null;
  midi: Uint8Array | null;
  page: number;
  onPageChange: (page: number) => void;
}) {
  const errors = props.errors;
  const svgPages = props.svgPages;
  const midi = props.midi;
  const page = props.page;
  const [zoom, setZoom] = useState(1);
  const playback = usePlayback(midi);
  const svgRef = useRef<HTMLDivElement | null>(null);

  const pageCount = svgPages?.length ?? 0;

  useEffect(() => {
    if (svgRef.current !== null && svgPages) {
      svgRef.current.innerHTML = svgPages[page] ?? "";
    }
  }, [svgPages, page]);

  const isWaitingForDiagnostics =
    props.wasmLoaded && !props.diagnosticsReady && svgPages === null;

  const isRendering =
    props.wasmLoaded &&
    props.diagnosticsReady &&
    errors.length === 0 &&
    svgPages === null;

  return (
    <aside className="relative flex h-full w-[40%] shrink-0 flex-col border-l border-border bg-surface max-md:absolute max-md:inset-0 max-md:z-20 max-md:w-full">
      <div className="no-scrollbar min-h-0 flex-1 overflow-auto overscroll-contain">
        {!props.wasmLoaded || isWaitingForDiagnostics || isRendering ? (
          <div
            key="loading"
            className="flex h-full flex-col items-center justify-center gap-3"
          >
            <LoaderCircle className="h-5 w-5 animate-spin text-accent" />
            <p className="text-xs text-muted">
              {!props.wasmLoaded
                ? "Loading modules…"
                : isWaitingForDiagnostics
                  ? "Checking score…"
                  : "Rendering score…"}
            </p>
          </div>
        ) : errors.length > 0 ? (
          <PreviewErrorView
            key="error"
            title={"The score has errors"}
            errors={errors}
          />
        ) : pageCount === 0 ? (
          <div
            key="empty"
            className="flex h-full items-center justify-center px-6 text-center text-xs text-muted"
          >
            Nothing to preview yet.
          </div>
        ) : (
          <div key="svg" className="p-6">
            <div
              className="svg-preview relative mx-auto bg-background shadow-sm ring-1 ring-border/60 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full"
              ref={svgRef}
              style={{ width: `${zoom * 100}%` }}
            />
          </div>
        )}
      </div>

      <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-end gap-2">
        <div className="flex h-9 min-w-0 max-w-md flex-1 items-center gap-2 rounded-md border border-border bg-background pr-3 pl-2 shadow-xs select-none">
          <button
            type="button"
            className="icon-button shrink-0"
            aria-label={playback.playing ? "Pause" : "Play"}
            disabled={playback.duration === 0}
            onClick={() => void playback.toggle()}
          >
            {playback.playing ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </button>

          <Slider.Root
            className="relative flex h-4 min-w-0 flex-1 items-center data-[disabled]:opacity-40"
            min={0}
            max={Math.max(playback.duration, 0.01)}
            step={0.1}
            value={[Math.min(playback.position, playback.duration)]}
            onValueChange={([value]) => playback.seek(value)}
            disabled={playback.duration === 0}
          >
            <Slider.Track className="relative h-1 grow rounded-full bg-border">
              <Slider.Range className="absolute h-full rounded-full bg-accent" />
            </Slider.Track>
            <Slider.Thumb
              aria-label="Seek"
              className="relative block h-3 w-3 rounded-full bg-accent before:absolute before:-inset-2 before:content-['']"
            />
          </Slider.Root>

          <span className="hidden shrink-0 text-xs tabular-nums text-muted sm:inline">
            {formatTime(playback.position)} / {formatTime(playback.duration)}
          </span>
        </div>

        <div className="flex h-9 shrink-0 items-center gap-0.5 rounded-md border border-border bg-background px-1 shadow-xs select-none">
          <button
            type="button"
            className="icon-button h-6 w-6"
            disabled={page === 0}
            onClick={() => props.onPageChange(Math.max(page - 1, 0))}
            aria-label="Previous page"
            title="Previous page"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="min-w-8 text-center text-xs tabular-nums text-muted">
            {pageCount > 0 ? `${page + 1} / ${pageCount}` : "0 / 0"}
          </span>

          <button
            type="button"
            className="icon-button h-6 w-6"
            disabled={pageCount <= 1 || page >= pageCount - 1}
            onClick={() => props.onPageChange(Math.min(page + 1, pageCount - 1))}
            aria-label="Next page"
            title="Next page"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          <div className="mx-0.5 h-3.5 w-px bg-border" />

          <button
            type="button"
            className="icon-button h-6 w-6"
            disabled={zoom <= ZOOM_MIN}
            onClick={() =>
              setZoom((prev) => Math.max(prev - ZOOM_STEP, ZOOM_MIN))
            }
            aria-label="Zoom out"
            title="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            className="icon-button h-6 w-6"
            disabled={zoom >= ZOOM_MAX}
            onClick={() =>
              setZoom((prev) => Math.min(prev + ZOOM_STEP, ZOOM_MAX))
            }
            aria-label="Zoom in"
            title="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Preview;
