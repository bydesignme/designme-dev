# Notifications

> An inbox where agent updates and mentions arrive live.

App basics / Collaboration. Free and MIT licensed, as plain HTML, CSS and JavaScript or as a typed React component, in three styles (Soft, Blueprint and Studio) with light and dark mode. Live demo: https://designme.dev/components/notifications

## Install

```sh
npx designme add notifications          # HTML, CSS and JS, with the shared core
npx designme add notifications --react  # React 19 component and its CSS
npx designme add notifications --astro  # Astro component, with the HTML version's CSS and JS
```

The CLI copies the source into your project, so you own it and can change anything.

With the shadcn CLI, in a project set up for shadcn/ui:

```sh
npx shadcn@latest add https://designme.dev/r/shadcn/notifications.json
npx shadcn@latest add https://designme.dev/r/shadcn/astro/notifications.json  # Astro
```

## About

Notifications is an inbox panel where updates from the agent and mentions from people arrive in one list. New items drop in at the top and bump the unread count, and underline tabs under the head split the list into All, Agent and Mentions. A person clicks an item to open it, which marks it read; a read item has Mark as unread on its row, and Mark all read clears everything at once.

### When to use it

- When background agent runs finish, pause or need review while the person is elsewhere
- When agent updates and teammates' mentions should share one inbox but stay easy to separate
- When a header bell or side panel needs a list with a live unread count
- When an agent stops at a limit and the person has to hear about it

### What it does

- Agent items show an `icon` on a tile in the tint of its `tone` (`ok`, `warn`, `bad`, `accent` or `neutral`), with the icon in that status's text colour; people's items show an `avatar` with initials. `color` sets a colour of your own instead.
- A new id at the top of `items` drops in on its own and makes the unread count bump.
- The panel keeps no room for items to come: it eases taller as one arrives or a filter shows more, and shorter as it shows fewer.
- The filter is a row of underline tabs under the head, on a hairline that runs edge to edge, with the picked tab's line sliding to it. It shows all items or only those whose `kind` matches, and you can supply your own `filters`. Mark all read stays at the head's top right.
- Clicking an item opens it: it is marked read and `onOpen` is called with it, so you can show what it is about. A read item keeps its colours; only its unread dot goes. The change comes back through `onItemsChange`.
- On a read item, Mark as unread (`markUnreadLabel`) shows where the unread dot was, as a hollow dot button, when the pointer is on the row or the keyboard focus is in it. It brings the dot back.
- Mark all read marks every item read, and the unread dots in view clear one row after another.
- An empty filter shows a small sketch of a list, `emptyLabel` ("Nothing here yet" by default) and `emptyDetail`, a muted line under it.

### Accessibility

- The unread count has an `aria-label` like "3 unread".
- Each item is a button that opens it; an unread one says "Unread" to screen readers. Mark as unread is a separate, labelled button in the row, reached with Tab once the focus is on its item.
- The filter is a `tablist` labelled Filter: each tab reports `aria-selected`, Left and Right move between them, and the list is its `tabpanel`.

## Usage in React

```tsx
import { Notifications } from '@/components/designme/notifications/Notifications';
```

### Example

```tsx
'use client';
// The animated preview from designme.dev, rebuilt from the React component: an example of driving it from your own state.
import { useRef, useState } from 'react';
import { Notifications, type NotificationsItem } from './Notifications';
import { useStory } from '../lib/useScript';

/* ---------- Notifications: an inbox where two new items arrive while you watch ---------- */
const START: NotificationsItem[] = [
  { id: 'audit', kind: 'agent', icon: 'ok', tone: 'ok', text: <><b>Pricing audit</b> finished. 2 fixes ready to review</>, time: '4 min ago' },
  { id: 'maya', kind: 'mention', avatar: { initials: 'MK', color: 'var(--dm-av-l)' }, text: <><b>Maya</b> mentioned you in Checkout flow</>, time: '20 min ago' },
  { id: 'export', kind: 'agent', icon: 'alert', tone: 'warn', text: <><b>Token export</b> paused at the $5 cap</>, time: '1 hour ago' },
  { id: 'jon', kind: 'mention', avatar: { initials: 'JO', color: 'var(--dm-av-m)' }, text: <><b>Jon</b> asked for your review on PR #284</>, time: '2 hours ago', read: true }
];
const INCOMING: NotificationsItem[] = [
  { id: 'qa', kind: 'agent', icon: 'spark', tone: 'accent', text: <><b>Weekly design QA</b> started on 12 frames</>, time: 'Just now' },
  { id: 'ari', kind: 'mention', avatar: { initials: 'AR', color: 'var(--dm-av-p)' }, text: <><b>Ari</b> replied: “Looks great, ship it”</>, time: 'Just now' }
];

export default function NotificationsDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState(START);
  // two items arrive while you watch; your first click or key in the inbox stops them, so a filter you picked or a
  // Mark all read stays as you left it
  useStory(ref, async ({ wait }) => {
    await wait(2200);
    for (const x of INCOMING) { setItems(xs => [x, ...xs]); await wait(2600); }
  });
  return (
    <div ref={ref} style={{ width: '100%' }}>
      <Notifications items={items} onItemsChange={setItems} />
    </div>
  );
}
```

## Props

| Prop | Type | What it does |
| --- | --- | --- |
| `items` (optional) | `NotificationsItem[]` | Newest first. A new id at the top drops in and bumps the count |
| `defaultItems` (optional) | `NotificationsItem[]` |  |
| `onItemsChange` (optional) | `(items: NotificationsItem[]) => void` | Called when items are read or unread, one at a time or all at once |
| `onOpen` (optional) | `(item: NotificationsItem) => void` | Called when an item is clicked, after it is marked read: open what it is about here |
| `filters` (optional) | `NotificationsFilter[]` |  |
| `filter` (optional) | `string` | The open filter. Leave it out to let the tabs change it |
| `defaultFilter` (optional) | `string` |  |
| `onFilterChange` (optional) | `(filter: string) => void` |  |
| `title` (optional) | `string` |  |
| `markAllLabel` (optional) | `string` |  |
| `emptyLabel` (optional) | `string` |  |
| `emptyDetail` (optional) | `string` | The muted line under emptyLabel |
| `markUnreadLabel` (optional) | `string` | The row action on a read item, "Mark as unread" by default |
| `className` (optional) | `string` |  |

## Usage in Astro

```astro
---
import Notifications from '../components/designme/notifications/Notifications.astro';
---
<Notifications />
<Notifications data-style="soft" class="my-class" />
```
It plays its demo; change `notifications.js` to show your own data. `data-style="soft"` draws it in Soft, and other attributes go on its root element. See https://designme.dev/docs/astro.md.

## Questions

**How do I push a new notification in while the inbox is open?**

Control it with `items` and `onItemsChange`, and add the new item to the front of the array with an id it has not seen. It drops in at the top and the count bumps.

**Can I add my own filter, like Billing?**

Yes. Pass `filters` with a `value` and `label` for each tab, and give items the matching `kind`. The value 'all' always shows everything.

**How do I bold the subject of a notification?**

`text` takes React nodes, so wrap the subject in `<b>`, like `<><b>Pricing audit</b> finished</>`.

## Source

`Notifications.tsx`, as `npx designme add notifications --react` installs it:

```tsx
'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cx } from '../lib/cx';
import { useControllable } from '../lib/hooks';
import { Icon, type IconName } from '../lib/icons';
import { Avatar, enter, Tip, UTabs, useGrow } from '../lib/motion';
import { useHoverGlide } from '../lib/glide';
import '../designme.css';
import './notifications.css';

export interface NotificationsItem {
  id: string;
  /** Which filter it belongs to, like 'agent' or 'mention' */
  kind: string;
  /** What happened. Wrap the subject in <b>, like <><b>Pricing audit</b> finished</> */
  text: ReactNode;
  /** Like "4 min ago" */
  time: string;
  /** An icon on a tinted tile, for things the agent did */
  icon?: IconName;
  /** What the icon's tile says: 'ok' (green), 'warn' (amber), 'bad' (red), 'accent' or 'neutral' (grey), each its status's
      tint with its icon in the status's text colour. neutral by default */
  tone?: 'ok' | 'warn' | 'bad' | 'accent' | 'neutral';
  /** A colour of your own for the icon instead of a tone, like 'var(--dm-pl)', on a tint of itself */
  color?: string;
  /** An avatar instead of an icon, for people */
  avatar?: { initials: string; color: string };
  read?: boolean;
}

export interface NotificationsFilter {
  /** 'all' shows everything; anything else shows the items of that kind */
  value: string;
  label: string;
}

export interface NotificationsProps {
  /** Newest first. A new id at the top drops in and bumps the count */
  items?: NotificationsItem[];
  defaultItems?: NotificationsItem[];
  /** Called when items are read or unread, one at a time or all at once */
  onItemsChange?: (items: NotificationsItem[]) => void;
  /** Called when an item is clicked, after it is marked read: open what it is about here */
  onOpen?: (item: NotificationsItem) => void;
  filters?: NotificationsFilter[];
  /** The open filter. Leave it out to let the tabs change it */
  filter?: string;
  defaultFilter?: string;
  onFilterChange?: (filter: string) => void;
  title?: string;
  markAllLabel?: string;
  emptyLabel?: string;
  /** The muted line under emptyLabel */
  emptyDetail?: string;
  /** The row action on a read item, "Mark as unread" by default */
  markUnreadLabel?: string;
  className?: string;
}

const FILTERS: NotificationsFilter[] = [{ value: 'all', label: 'All' }, { value: 'agent', label: 'Agent' }, { value: 'mention', label: 'Mentions' }];

/** An inbox where agent updates and mentions arrive live, under filter tabs. Click one to open it and mark it read; Mark as unread is on the row. */
export function Notifications({ items, defaultItems = [], onItemsChange, onOpen, filters = FILTERS, filter, defaultFilter = 'all', onFilterChange, title = 'Inbox', markAllLabel = 'Mark all read', emptyLabel = 'Nothing here yet', emptyDetail = 'New updates and mentions show up here', markUnreadLabel = 'Mark as unread', className }: NotificationsProps) {
  const [list, setList] = useControllable(items, defaultItems, onItemsChange);
  const [cur, setCur] = useControllable(filter, defaultFilter, onFilterChange);
  const shown = list.filter(x => cur === 'all' || x.kind === cur);
  const unread = list.filter(x => !x.read).length;

  // the rows painted together (on first show and on each filter) stagger in; ones that arrive later drop in on their own
  const [paint, setPaint] = useState(() => ({ filter: cur, ids: shown.map(x => x.id) }));
  if (paint.filter !== cur) setPaint({ filter: cur, ids: shown.map(x => x.id) });
  // a new item bumps the count
  const [known, setKnown] = useState(() => new Set(list.map(x => x.id)));
  const [bump, setBump] = useState(0);
  const fresh = list.filter(x => !known.has(x.id));
  if (fresh.length) { setKnown(new Set([...known, ...fresh.map(x => x.id)])); setBump(b => b + 1); }

  // Mark all read clears the dots one row after another
  const [pending, setPending] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const markAll = () => {
    const rows = shown.filter(x => !x.read).map(x => x.id);
    setPending(rows);
    rows.forEach((id, i) => timers.current.push(setTimeout(() => setPending(p => p.filter(x => x !== id)), i * 50)));
    setList(list.map(x => (x.read ? x : { ...x, read: true })));
  };
  const setRead = (id: string, read: boolean) => { if (list.some(x => x.id === id && !!x.read !== read)) setList(list.map(x => (x.id === id ? { ...x, read } : x))); };
  const open = (x: NotificationsItem) => { setRead(x.id, true); onOpen?.({ ...x, read: true }); };
  const uid = useId();
  // the card keeps no room for items to come: it eases taller as one arrives or a filter shows more, and shorter as it shows fewer
  const [root, inner] = useGrow();
  // Studio's one hover: a highlight that glides from item to item
  useHoverGlide(root, '.dm-ntx-n');

  return (
    <div data-dm="" ref={root} className={cx('dm-ntx dm-panel dm-growing', className)}>
      <div ref={inner} className="dm-grow">
      <div className="dm-ntx-h">
        {/* the inbox's mark, in the column the items' icons and avatars sit in */}
        <span className="dm-ntx-hi" aria-hidden="true"><Icon name="bell" /></span>
        <b>{title}</b>
        <span key={bump} className={cx('dm-ntx-ct dm-num', !unread && 'dm-z', bump > 0 && 'dm-bump')} aria-label={`${unread} unread`}>{unread}</span>
        <span className="dm-ntx-sp" />
        <button type="button" className="dm-pill dm-ghost dm-sm dm-ntx-all" onClick={markAll}>{markAllLabel}</button>
      </div>
      {/* the filter: underline tabs under the head, on a hairline that runs edge to edge */}
      <UTabs className="dm-ntx-ut" label="Filter" value={cur} onChange={setCur} options={filters} idBase={uid} />
      <div key={paint.filter} className="dm-ntx-list" role="tabpanel" aria-labelledby={`${uid}-${cur}`}>
        {shown.length ? shown.map(x => {
          const at = paint.ids.indexOf(x.id), e = at >= 0 ? enter(at * 40) : null;
          return (
            // an item is the item itself (a click opens it and marks it read) and, where its unread dot sits, Mark as unread, a hollow
            // dot that shows on a read item under the pointer or with the focus in the row
            <div key={x.id} className={cx('dm-ntx-n', x.read && !pending.includes(x.id) && 'dm-read', e ? e.className : 'dm-new')} style={e?.style}>
              <button type="button" className="dm-ntx-o" onClick={() => open(x)}>
                <span className="dm-ic" data-tone={x.avatar || x.color ? undefined : x.tone ?? 'neutral'}
                  style={x.avatar || !x.color ? undefined : { color: x.color, background: `color-mix(in srgb,${x.color} 13%,transparent)` }}>
                  {x.avatar ? <Avatar initials={x.avatar.initials} color={x.avatar.color} /> : <Icon name={x.icon ?? 'bell'} size="xs" />}
                </span>
                <span className="dm-t">{x.text}<span>{x.time}</span></span>
                {!x.read && <span className="dm-ntx-sr">Unread</span>}
              </button>
              <span className="dm-ntx-m">
                <span className="dm-u" aria-hidden="true" />
                {x.read && <Tip label={markUnreadLabel}><button type="button" className="dm-ib dm-ntx-u" aria-label={markUnreadLabel} onClick={ev => { setRead(x.id, false); (ev.currentTarget.closest('.dm-ntx-n')?.querySelector('.dm-ntx-o') as HTMLElement | null)?.focus(); }}><i /></button></Tip>}
              </span>
            </div>
          );
        }) : (
          // an empty filter: a small sketch of a list, a title and one muted line
          <div className="dm-ntx-em"><span className="dm-ntx-em-art" aria-hidden="true" /><b>{emptyLabel}</b>{emptyDetail && <span>{emptyDetail}</span>}</div>
        )}
      </div>
      </div>
    </div>
  );
}
```

## More in Collaboration

- [Banner](https://designme.dev/components/banner.md): An announcement on a tint of its tone, with its own line drawing.
- [Comments](https://designme.dev/components/comments.md): A design thread where you can @mention the agent and it replies.
- [Profile menu](https://designme.dev/components/profile-menu.md): The account menu behind an avatar: switch workspace, theme, shortcuts and sign out.
- [Context menu](https://designme.dev/components/context-menu.md): Right-click an agent reply for its actions, with a submenu that asks the agent about it.

All components: https://designme.dev/llms.txt
