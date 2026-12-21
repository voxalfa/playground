import { Fragment } from "react";
import {
  BookOpen,
  GitBranch,
  Menu as MenuIcon,
  Moon,
  PanelRight,
  Sun,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import logo from "../assets/voxalfa.svg";
import { useTheme } from "../context/theme";
import { DownloadMenu } from "./DownloadMenu";
import { MenuItem, type MenuItemProps } from "./MenuItem";

interface MenuEntry extends MenuItemProps {
  id: string;
}

const actionClass =
  "flex h-7 w-7 items-center justify-center rounded text-muted transition-colors hover:bg-surface hover:text-foreground";

function NavControl(props: {
  label: string;
  icon: LucideIcon;
  href?: string;
  onSelect?: () => void;
}) {
  const Icon = props.icon;

  if (props.href) {
    return (
      <a
        href={props.href}
        target="_blank"
        rel="noreferrer noopener"
        aria-label={props.label}
        title={props.label}
        className={actionClass}
      >
        <Icon className="size-3.5" />
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      onClick={props.onSelect}
      className={actionClass}
    >
      <Icon className="size-3.5" />
    </button>
  );
}

function Navbar(props: {
  onPreviewToggle: () => void;
  onFormat: () => void;
  source: string;
  previewOpen: boolean;
  midi: Uint8Array | null;
  svg: string | null;
  page: number;
}) {
  const { mode, toggleMode } = useTheme();

  const items: MenuEntry[] = [
    {
      id: "format",
      label: "Format document",
      icon: WandSparkles,
      onSelect: props.onFormat,
    },
    {
      id: "theme",
      label: mode === "dark" ? "Light theme" : "Dark theme",
      icon: mode === "dark" ? Sun : Moon,
      onSelect: toggleMode,
    },
    {
      id: "documentation",
      label: "Documentation",
      icon: BookOpen,
      href: "https://voxalfa.github.io/documentation/",
    },
    {
      id: "repository",
      label: "Repository",
      icon: GitBranch,
      href: "https://github.com/voxalfa/playground",
    },
  ];

  return (
    <header className="flex h-11 shrink-0 items-center gap-3 border-b border-border bg-background px-3">
      <div className="flex items-center gap-2">
        <img src={logo} alt="" className="size-5 rounded" />
        <div className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold tracking-tight">Voxalfa</span>
          <span className="text-sm text-muted">Playground</span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <nav className="hidden items-center gap-0.5 sm:flex">
          {items.map(({ id, ...item }) => (
            <NavControl key={id} {...item} />
          ))}
        </nav>

        <DownloadMenu
          source={props.source}
          midi={props.midi}
          svg={props.svg}
          page={props.page}
        />

        <button
          type="button"
          onClick={props.onPreviewToggle}
          aria-label="Toggle preview"
          title="Toggle preview"
          className={`flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-colors hover:bg-surface hover:text-foreground ${
            props.previewOpen ? "bg-surface text-foreground" : "text-muted"
          }`}
        >
          <PanelRight className="size-3.5" />
          <span className="hidden lg:inline">Preview</span>
        </button>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className={`${actionClass} sm:hidden`}
              aria-label="Menu"
              title="Menu"
            >
              <MenuIcon className="size-4" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              data-theme={mode}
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
      </div>
    </header>
  );
}

export { Navbar };
