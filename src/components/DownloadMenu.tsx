import { Fragment } from "react";
import {
  Download,
  FileImage,
  FileMusic,
  FileText,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { downloadBlob } from "../lib/download";
import { MenuItem } from "./MenuItem";

function DownloadMenu(props: {
  source: string;
  midi: Uint8Array | null;
  svg: string | null;
  page: number;
}) {
  const items = [
    {
      id: "source",
      label: "Download source (.vfa)",
      icon: FileText,
      onSelect: () =>
        downloadBlob(props.source, "score.vfa", "text/plain;charset=utf-8"),
    },
    {
      id: "midi",
      label: "Download MIDI (.mid)",
      icon: FileMusic,
      disabled: props.midi === null,
      onSelect: () => {
        if (props.midi !== null) {
          downloadBlob(
            new Uint8Array(props.midi),
            "score.mid",
            "audio/midi",
          );
        }
      },
    },
    {
      id: "svg",
      label: "Download SVG (.svg)",
      icon: FileImage,
      disabled: props.svg === null,
      onSelect: () => {
        if (props.svg !== null) {
          downloadBlob(
            props.svg,
            `score-${props.page + 1}.svg`,
            "image/svg+xml",
          );
        }
      },
    },
  ];

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className="flex h-7 w-7 items-center justify-center rounded text-muted transition-colors hover:bg-surface hover:text-foreground"
          aria-label="Download"
          title="Download"
        >
          <Download className="size-3.5" />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-50 min-w-48 border border-border bg-background shadow-xs"
        >
          {items.map(({ id, ...item }, index) => (
            <Fragment key={id}>
              <MenuItem {...item} />
              {index < items.length - 1 && (
                <DropdownMenu.Separator className="border-t border-border" />
              )}
            </Fragment>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export { DownloadMenu };
