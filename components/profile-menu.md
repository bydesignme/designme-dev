# Profile menu

> The account menu behind an avatar: switch workspace, theme, shortcuts and sign out.

App basics / Collaboration. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/profile-menu

## Install

```sh
npx designme add profile-menu          # HTML, CSS and JS, with the shared core
npx designme add profile-menu --react  # React 19 component and its CSS
npx designme add profile-menu --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/profile-menu.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/profile-menu.json  # Astro
```

## About

Profile menu is the account menu that opens from an avatar in an app's top bar. It shows who is signed in, lists the workspaces to switch between, and holds a Theme row (System, Light or Dark), a Keyboard shortcuts row with its key, and Sign out. It is a real menu: the arrow keys move through it, Escape closes it and puts the focus back on the avatar.

### When to use it

- When people belong to more than one workspace and switch between them from anywhere in the app.
- When the account's settings that apply everywhere, like the theme, should sit one click from every page.
- When the app has keyboard shortcuts and people need a place to find them.
- When the top bar has room for an avatar but not for a row of account buttons.

### What it does

- The menu opens under the avatar, lined up with its right edge, and starts with the person's name and email. It opens over the room the component keeps for it under the bar, so the bar never moves as it opens and closes, and the menu is never cut off.
- The workspaces are a group of radio items, each with its tile, a name and a quiet `detail` like "Free, 3 members". The tile is the workspace's initial on its `tint`, one of the avatars' fills with its own ink (white on blue, violet, red and pink); in Studio every tile is grey. The current one is checked; picking another closes the menu and the bar crossfades to its name.
- The Theme row shows its label and a small three-way choice in the row, three icons on the segmented control's grey track: a monitor for System, a sun for Light and the moon for Dark, each named by a tooltip, with the knob sliding to the pick. System follows the device. The menu stays open after a pick, so the change shows where it was made. It reports the pick through `onThemeChange`; applying the theme is up to you.
- Keyboard shortcuts shows its key, ?, and opens a short list under the bar. Pressing ? anywhere in the component opens and closes the same list. By default it lists the keys the menu itself answers to.
- Sign out swaps the avatar for a Sign in button, which swaps it back. `note` says what just changed, like "Switched to Acme Labs", to screen readers only: the bar and the menu already show it, so there is no line of text under the bar.

### Accessibility

- The avatar is a button with `aria-haspopup="menu"` and `aria-expanded`, labelled "Account menu" and the person's name.
- The menu has `role="menu"` and is named by the name and email at its top. The workspaces are `menuitemradio` items in a group named "Workspaces"; the Theme row is a group of three `menuitemradio` icon choices, each named by its `aria-label` (System, Light, Dark), with the picked one checked; the rest are `menuitem`s.
- Enter, Space or the down arrow on the avatar opens the menu on its first item, and the up arrow on its last. Inside, the up and down arrows move and wrap (stopping once on the Theme row, where Left and Right move between its choices), Home and End jump to the ends, Escape closes it and gives the focus back to the avatar, and Tab closes it and moves on.
- `note` is a polite live region, so a switch or a theme change is announced.

## Usage in React

```tsx
import { ProfileMenu } from '@/components/designme/profile-menu/ProfileMenu';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useRef, useState } from 'react';
import { ProfileMenu, type ProfileMenuTheme, type ProfileMenuWorkspace } from './ProfileMenu';
import { useStory } from '../lib/useScript';

/* ---------- Profile menu: open it, switch to Acme Labs, then open it again and pick the Dark theme ---------- */
const WORKSPACES: ProfileMenuWorkspace[] = [
  { id: 'northwind', name: 'Northwind', detail: 'Pro, 12 members', tint: 'pb' },
  { id: 'acme', name: 'Acme Labs', detail: 'Free, 3 members', tint: 'pk' },
  { id: 'personal', name: 'Personal', detail: 'Just you', tint: 'pl' }
];

export default function ProfileMenuDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [workspace, setWorkspace] = useState('northwind');
  // the theme row starts from the page's theme (System when it follows the device); apply it to your own app in onThemeChange
  const [theme, setTheme] = useState<ProfileMenuTheme>(() => { const t = typeof document !== 'undefined' ? document.documentElement.dataset.theme : undefined; return t === 'dark' || t === 'light' ? t : 'system'; });
  const [signedIn, setSignedIn] = useState(true);
  const [note, setNote] = useState<string>();

  // the preview's story: open the menu, switch to Acme Labs, then open it again and pick the Dark theme
  useStory(ref, async ({ wait, press }) => {
    await wait(1500); press('.dm-pfm-tr');
    await wait(3000); press('.dm-mi[role="menuitemradio"]:nth-of-type(2)');
    await wait(2500); press('.dm-pfm-tr');
    await wait(1500); press('.dm-pfm-tho:nth-of-type(3)');
    await wait(1800); press('.dm-pfm-tr');
  });

  return (
    <div ref={ref} style={{ width: '100%' }}>
      <ProfileMenu user={{ name: 'Maya Kim', email: 'maya@northwind.studio', color: 'var(--dm-av-l)' }} workspaces={WORKSPACES} context="Pricing refresh"
        workspace={workspace} onWorkspaceChange={id => { if (id !== workspace) setNote(`Switched to ${WORKSPACES.find(w => w.id === id)!.name}`); setWorkspace(id); }}
        theme={theme} onThemeChange={t => { setTheme(t); setNote(`Theme set to ${t === 'system' ? 'System' : t === 'light' ? 'Light' : 'Dark'}`); }}
        signedIn={signedIn} onSignedInChange={s => { setSignedIn(s); setNote(s ? 'Signed in as Maya Kim' : `Signed out of ${WORKSPACES.find(w => w.id === workspace)!.name}`); }}
        note={note} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `user` | `{ name: string; email: string; initials?: string; color?: string }` | The person signed in. `color` is the avatar's colour, like 'var(--dm-av-l)' |
| `workspaces` | `ProfileMenuWorkspace[]` |  |
| `workspace` (optional) | `string` | The current workspace's id. Leave it out to let the menu switch it |
| `defaultWorkspace` (optional) | `string` |  |
| `onWorkspaceChange` (optional) | `(id: string) => void` |  |
| `context` (optional) | `ReactNode` | The quiet line under the workspace name in the bar, like the page you're on |
| `theme` (optional) | `ProfileMenuTheme` | The theme row's three-way choice: System, Light or Dark. It only reports the change: apply the theme in `onThemeChange` |
| `defaultTheme` (optional) | `ProfileMenuTheme` |  |
| `onThemeChange` (optional) | `(theme: ProfileMenuTheme) => void` |  |
| `themeLabel` (optional) | `string` | Defaults to "Theme" |
| `shortcuts` (optional) | `ProfileMenuShortcut[]` | The list Keyboard shortcuts opens. Defaults to the keys this menu answers to |
| `shortcutsOpen` (optional) | `boolean` | Whether that list is open. Keyboard shortcuts, or ? anywhere in the component, opens it |
| `defaultShortcutsOpen` (optional) | `boolean` |  |
| `onShortcutsOpenChange` (optional) | `(open: boolean) => void` |  |
| `signedIn` (optional) | `boolean` | Sign out swaps the avatar for a Sign in button, which swaps it back |
| `defaultSignedIn` (optional) | `boolean` |  |
| `onSignedInChange` (optional) | `(signedIn: boolean) => void` |  |
| `note` (optional) | `string` | What just changed, like "Switched to Acme Labs", said to screen readers (a polite live region). The bar and the menu already show it, so it is not a line on screen |
| `open` (optional) | `boolean` | Whether the menu is open. Leave it out to let the avatar, Escape and a click outside open and close it |
| `defaultOpen` (optional) | `boolean` |  |
| `onOpenChange` (optional) | `(open: boolean) => void` |  |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import ProfileMenu from '../components/designme/profile-menu/ProfileMenu.astro';
---
<ProfileMenu />
<ProfileMenu data-style="soft" class="my-class" />
```
It plays its demo; change `profile-menu.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**Does the Theme row change the theme?**

No. It keeps its own pick and calls `onThemeChange` with `'system'`, `'light'` or `'dark'`. Set `data-theme` on `<html>` there (or remove it for System), or call your own theme code. On designme.dev a click sets the page's theme too; the demo only moves the pick.

**Can the workspaces be a submenu instead?**

They are an inline list, so the whole menu fits a phone screen without a flyout. Keep the list short; for many workspaces, link to a page that lists them all.

**What happens on Sign out?**

The avatar gives way to a Sign in button and `onSignedInChange(false)` is called. Do the real sign out there, or control it with `signedIn`.

**Can I list my app's own shortcuts?**

Yes. Pass `shortcuts` as `{ keys, label }[]`. Only ? is handled by the component; your other keys need your own handlers.

## Source

`ProfileMenu.tsx`, as `npx designme add profile-menu --react` installs it:

```tsx
'use client';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { useControllable, useIsoLayoutEffect } from '../lib/hooks';
import { Icon, type IconName } from '../lib/icons';
import { avatarInk, Fold, Swap, Tip } from '../lib/motion';
import { usePopover } from '../lib/popover';
import '../designme.css';
// its menus' rows glide in Studio
import '../lib/glide';
import './profile-menu.css';

/** The colour of a workspace's tile: the avatars' fills (white letters on blue, violet, red and pink). Studio draws every tile grey */
export type ProfileMenuTint = 'pb' | 'pl' | 'pm' | 'pp' | 'pr' | 'py' | 'pk' | 'pt';

/** The theme the menu's Theme row offers: follow the device, or always light or dark */
export type ProfileMenuTheme = 'system' | 'light' | 'dark';
// each choice is an icon, named by its label (aria-label and tooltip): a monitor for System, a sun for Light, the moon for Dark
const THEMES: { value: ProfileMenuTheme; label: string; icon: IconName }[] = [{ value: 'system', label: 'System', icon: 'monitor' }, { value: 'light', label: 'Light', icon: 'sun' }, { value: 'dark', label: 'Dark', icon: 'moon' }];

/** One workspace the account belongs to */
export interface ProfileMenuWorkspace {
  id: string;
  /** Like "Acme Labs" */
  name: string;
  /** The quiet line under the name in the menu, like "Free, 3 members" */
  detail?: string;
  /** The letter in its tile. Defaults to the first letter of the name */
  initial?: string;
  /** The tile's tint. Grey when left out */
  tint?: ProfileMenuTint;
}

/** A row in the shortcuts list: the keys, then what they do */
export interface ProfileMenuShortcut {
  keys: string[];
  label: string;
}

export interface ProfileMenuProps {
  /** The person signed in. `color` is the avatar's colour, like 'var(--dm-av-l)' */
  user: { name: string; email: string; initials?: string; color?: string };
  workspaces: ProfileMenuWorkspace[];
  /** The current workspace's id. Leave it out to let the menu switch it */
  workspace?: string;
  defaultWorkspace?: string;
  onWorkspaceChange?: (id: string) => void;
  /** The quiet line under the workspace name in the bar, like the page you're on */
  context?: ReactNode;
  /** The theme row's three-way choice: System, Light or Dark. It only reports the change: apply the theme in `onThemeChange` */
  theme?: ProfileMenuTheme;
  defaultTheme?: ProfileMenuTheme;
  onThemeChange?: (theme: ProfileMenuTheme) => void;
  /** Defaults to "Theme" */
  themeLabel?: string;
  /** The list Keyboard shortcuts opens. Defaults to the keys this menu answers to */
  shortcuts?: ProfileMenuShortcut[];
  /** Whether that list is open. Keyboard shortcuts, or ? anywhere in the component, opens it */
  shortcutsOpen?: boolean;
  defaultShortcutsOpen?: boolean;
  onShortcutsOpenChange?: (open: boolean) => void;
  /** Sign out swaps the avatar for a Sign in button, which swaps it back */
  signedIn?: boolean;
  defaultSignedIn?: boolean;
  onSignedInChange?: (signedIn: boolean) => void;
  /** What just changed, like "Switched to Acme Labs", said to screen readers (a polite live region). The bar and the menu
      already show it, so it is not a line on screen */
  note?: string;
  /** Whether the menu is open. Leave it out to let the avatar, Escape and a click outside open and close it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const SHORTCUTS: ProfileMenuShortcut[] = [
  { keys: ['↑', '↓'], label: 'Move through the menu' }, { keys: ['Home', 'End'], label: 'First or last item' },
  { keys: ['Esc'], label: 'Close the menu' }, { keys: ['?'], label: 'Show these shortcuts' }
];

/** The account menu behind an avatar: who is signed in, the workspaces to switch between, a Theme row (System, Light, Dark), keyboard shortcuts and Sign out. */
export function ProfileMenu({
  user, workspaces, workspace, defaultWorkspace, onWorkspaceChange, context, theme, defaultTheme = 'system', onThemeChange, themeLabel = 'Theme',
  shortcuts = SHORTCUTS, shortcutsOpen, defaultShortcutsOpen = false, onShortcutsOpenChange, signedIn, defaultSignedIn = true, onSignedInChange,
  note, open, defaultOpen = false, onOpenChange, className
}: ProfileMenuProps) {
  const [ws, setWs] = useControllable(workspace, defaultWorkspace ?? workspaces[0]?.id ?? '', onWorkspaceChange);
  const [th, setTh] = useControllable(theme, defaultTheme, onThemeChange);
  const [keysOpen, setKeysOpen] = useControllable(shortcutsOpen, defaultShortcutsOpen, onShortcutsOpenChange);
  const [isIn, setIn] = useControllable(signedIn, defaultSignedIn, onSignedInChange);
  // the menu opens downwards under the avatar, lined up with its right edge
  const menu = usePopover({ align: 'end', side: 'down', open, defaultOpen, onOpenChange });
  const pop = menu.pop.ref, trigger = menu.trigger.ref;
  const signIn = useRef<HTMLButtonElement>(null), closeKeys = useRef<HTMLButtonElement>(null);
  const id = useId();
  const cur = workspaces.find(w => w.id === ws) ?? workspaces[0];
  const initials = user.initials ?? user.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();

  // where the focus goes once the menu has opened: the first or last item, or nowhere for a scripted click
  const focusTo = useRef<'first' | 'last' | null>(null);
  // the arrow keys stop once on the theme row, on its picked choice (or the one with the focus); Left and Right move between its three
  const thRow = useRef<HTMLDivElement>(null);
  const items = () => Array.from(pop.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []).filter(x => !x.classList.contains('dm-pfm-tho')
    || (thRow.current?.contains(document.activeElement) ? x === document.activeElement : x.getAttribute('aria-checked') === 'true'));
  // the knob slides under the picked theme
  const [knob, setKnob] = useState<CSSProperties>({});
  useIsoLayoutEffect(() => {
    const el = thRow.current; if (!el) return;
    const place = () => { const b = el.querySelector<HTMLElement>('[aria-checked="true"]'); if (b && b.offsetWidth) setKnob({ left: b.offsetLeft, width: b.offsetWidth }); };
    place(); const ro = new ResizeObserver(place); ro.observe(el); return () => ro.disconnect();
  }, [th]);
  useEffect(() => {
    if (!menu.open || !focusTo.current) return;
    const all = items(); (focusTo.current === 'last' ? all[all.length - 1] : all[0])?.focus(); focusTo.current = null;
  }, [menu.open]); // eslint-disable-line react-hooks/exhaustive-deps
  // closing it from inside gives the focus back to the avatar
  const close = (soon = false) => { if (pop.current?.contains(document.activeElement)) trigger.current?.focus(); if (soon) menu.closeSoon(); else menu.close(); };
  const onTrigger = (e: MouseEvent) => { if (!menu.open && e.nativeEvent.isTrusted) focusTo.current = 'first'; menu.trigger.onClick(); };
  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); focusTo.current = e.key === 'ArrowUp' ? 'last' : 'first';
    if (menu.open) { const all = items(); (focusTo.current === 'last' ? all[all.length - 1] : all[0])?.focus(); focusTo.current = null; } else menu.setOpen(true);
  };
  // inside the menu: the arrow keys move and wrap, Home and End jump to the ends, Tab leaves it (Escape is the popover's)
  const onMenuKey = (e: KeyboardEvent) => {
    const all = items(), i = all.indexOf(document.activeElement as HTMLElement);
    const go = ({ ArrowDown: all[(i + 1) % all.length], ArrowUp: all[(i - 1 + all.length) % all.length], Home: all[0], End: all[all.length - 1] } as Record<string, HTMLElement | undefined>)[e.key];
    const opts = Array.from(thRow.current?.querySelectorAll<HTMLElement>('.dm-pfm-tho') ?? []), t = opts.indexOf(document.activeElement as HTMLElement);
    const side = ({ ArrowLeft: -1, ArrowRight: 1 } as Record<string, number>)[e.key];
    if (go) { e.preventDefault(); go.focus(); } else if (t >= 0 && side) { e.preventDefault(); opts[(t + side + opts.length) % opts.length].focus(); } else if (e.key === 'Tab') setTimeout(() => menu.close());
  };
  const showKeys = (on: boolean) => setKeysOpen(on);
  // the menu opens over the component from the avatar and never moves the bar: the component keeps room for it below the bar,
  // so centred in a stage, the open menu still ends inside it
  const bar = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<number>();
  useEffect(() => {
    const fit = () => { if (bar.current && pop.current) setRoom(Math.ceil(bar.current.offsetHeight + 6 + pop.current.offsetHeight)); };
    fit(); const ro = new ResizeObserver(fit);
    if (bar.current) ro.observe(bar.current); if (pop.current) ro.observe(pop.current);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div data-dm="" className={cx('dm-pfm', className)} style={room ? { minHeight: room } : undefined}
      onKeyDown={e => { if (e.key === '?' && !(e.target as HTMLElement).matches('input,textarea')) { e.preventDefault(); menu.close(); showKeys(!keysOpen); } }}>
      <div ref={bar} className="dm-pfm-bar dm-panel">
        {cur && <span className="dm-pfm-lg" data-t={cur.tint}>{cur.initial ?? cur.name[0]}</span>}
        <span className="dm-pfm-ws"><Swap className="dm-pfm-wn">{cur?.name ?? ''}</Swap>{context && <span className="dm-muted">{context}</span>}</span>
        {isIn ? (
          <button {...menu.trigger} onClick={onTrigger} onKeyDown={onTriggerKey} type="button" className="dm-pfm-tr" aria-label={`Account menu, ${user.name}`}>
            <span className="dm-av" style={user.color ? { background: user.color, color: avatarInk(user.color) } : undefined}>{initials}</span><Icon name="chev-d" size="xs" />
          </button>
        ) : (
          <button ref={signIn} type="button" className="dm-pill dm-line dm-sm dm-pfm-in" onClick={() => { setIn(true); setTimeout(() => trigger.current?.focus()); }}>Sign in</button>
        )}
      </div>
      <div {...menu.pop} className={cx(menu.pop.className, 'dm-pfm-pop')} role="menu" aria-labelledby={`${id}-n ${id}-e`} onKeyDown={onMenuKey}>
        <div className="dm-pfm-me" role="none">
          <span className="dm-av" style={user.color ? { background: user.color, color: avatarInk(user.color) } : undefined}>{initials}</span>
          <span className="dm-t"><b id={`${id}-n`}>{user.name}</b><span className="dm-muted" id={`${id}-e`}>{user.email}</span></span>
        </div>
        <div className="dm-sep" role="separator" />
        <div role="group" aria-labelledby={`${id}-w`}>
          <div className="dm-ph" role="none" id={`${id}-w`}>Workspaces</div>
          {workspaces.map(w => (
            <button key={w.id} type="button" className="dm-mi" role="menuitemradio" aria-checked={w.id === cur?.id} tabIndex={-1} onClick={() => { setWs(w.id); close(true); }}>
              <span className="dm-pfm-lg" data-t={w.tint}>{w.initial ?? w.name[0]}</span>
              <span>{w.name}{w.detail && <span className="dm-d">{w.detail}</span>}</span>
              <span className="dm-ck"><Icon name="check" size="xs" /></span>
            </button>
          ))}
        </div>
        <div className="dm-sep" role="separator" />
        {/* the theme row: its label, and a small three-way choice of icons on the segmented track; the menu stays open so the change shows */}
        <div className="dm-pfm-th" role="group" aria-label={themeLabel}>
          <Icon name="moon" /><span aria-hidden="true">{themeLabel}</span>
          <span className="dm-seg2 dm-pfm-ths" ref={thRow}>
            <span className="dm-knob" style={knob} />
            {THEMES.map(o => <Tip key={o.value} label={o.label}><button type="button" className="dm-pfm-tho" role="menuitemradio" aria-checked={o.value === th} aria-label={o.label} tabIndex={-1} onClick={() => setTh(o.value)}><Icon name={o.icon} /></button></Tip>)}
          </span>
        </div>
        <button type="button" className="dm-mi dm-pfm-ky" role="menuitem" tabIndex={-1} onClick={() => { const had = pop.current?.contains(document.activeElement); menu.close(); showKeys(true); if (had) setTimeout(() => closeKeys.current?.focus()); }}>
          <Icon name="keyboard" /><span>Keyboard shortcuts</span><span className="dm-kbd" aria-hidden="true">?</span>
        </button>
        <div className="dm-sep" role="separator" />
        <button type="button" className="dm-mi dm-pfm-out" role="menuitem" tabIndex={-1} onClick={() => { const had = pop.current?.contains(document.activeElement); menu.close(); setIn(false); if (had) setTimeout(() => signIn.current?.focus()); }}>
          <Icon name="logout" /><span>Sign out</span>
        </button>
      </div>
      <Fold open={keysOpen} className="dm-pfm-kf">
        <div className="dm-pfm-keys dm-panel" role="region" aria-label="Keyboard shortcuts">
          <div className="dm-pfm-kh"><b>Keyboard shortcuts</b>
            <Tip label="Close"><button ref={closeKeys} type="button" className="dm-ib dm-pfm-kx" aria-label="Close shortcuts" onClick={() => { showKeys(false); trigger.current?.focus(); }}><Icon name="x" size="xs" /></button></Tip>
          </div>
          <dl className="dm-pfm-kl">
            {shortcuts.map(s => <div key={s.label}><dt>{s.keys.map(k => <span key={k} className="dm-kbd">{k}</span>)}</dt><dd>{s.label}</dd></div>)}
          </dl>
        </div>
      </Fold>
      <p className="dm-pfm-note" aria-live="polite">{note}</p>
    </div>
  );
}
```

## More in Collaboration

- [Banner](https://designme.dev/components/banner.md): An announcement on a tint of its tone, with its own line drawing.
- [Comments](https://designme.dev/components/comments.md): A design thread where you can @mention the agent and it replies.
- [Notifications](https://designme.dev/components/notifications.md): An inbox where agent updates and mentions arrive live.
- [Context menu](https://designme.dev/components/context-menu.md): Right-click an agent reply for its actions, with a submenu that asks the agent about it.

All components: https://designme.dev/llms.txt
