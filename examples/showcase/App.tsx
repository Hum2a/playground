import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Chip,
  Countdown,
  Dialog,
  Dialogue,
  IconButton,
  Kbd,
  LockPlate,
  Meter,
  Notice,
  PlaygroundRoot,
  Portrait,
  ResultBanner,
  SelectList,
  Spinner,
  Stat,
  Tabs,
  TextField,
  Toggle,
  Tooltip,
  Tray,
} from '@hum2a/playground'

import type { PlaygroundCursor, TabsTransition } from '@hum2a/playground'

const TAB_TRANSITIONS: readonly TabsTransition[] = ['slide', 'pill', 'stretch', 'gooey', 'pixel', 'flip']
const CURSOR_MODES: readonly PlaygroundCursor[] = [
  'none',
  'glow',
  'target',
  'ghost',
  'blob',
  'splash',
  'pixel',
  'swarm',
  'crosshair',
]

export function App() {
  const [hp, setHp] = useState(64)
  const [ready, setReady] = useState(true)
  const [open, setOpen] = useState(false)
  const [target, setTarget] = useState('scout')
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [party, setParty] = useState(true)
  const [tabTransition, setTabTransition] = useState<TabsTransition>('slide')
  const [cursor, setCursor] = useState<PlaygroundCursor>('target')

  return (
    <PlaygroundRoot theme={theme} cursor={cursor}>
      <main style={{ display: 'grid', gap: '1rem', maxWidth: '44rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'center' }}>
          <div>
            <p style={{ margin: 0, letterSpacing: '0.14em', textTransform: 'uppercase', fontSize: '0.75rem' }}>
              @hum2a/playground
            </p>
            <h1 style={{ margin: '0.2rem 0 0', fontSize: '1.8rem' }}>Kit showcase</h1>
          </div>
          <Button variant="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>
        </header>

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {CURSOR_MODES.map((mode) => (
            <Chip key={mode} selected={cursor === mode} onClick={() => setCursor(mode)}>
              {mode}
            </Chip>
          ))}
        </div>

        <ResultBanner tone="victory" kicker="Table 2" title="Round clear" detail="+120" />

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Portrait name="Ace Vale" caption="Ready" />
          <Badge tone="ready">Ready</Badge>
          <Badge tone="locked">Locked</Badge>
          <Stat label="Power" value="9,041" hint="Rising" tone="charge" />
          <Countdown label="Next wave" value="00:12" hint="Hold" />
        </div>

        {party ? <Card
          title="Party"
          eyebrow="Slot 01"
          variant="ticket"
          action={<IconButton label="Dismiss card" variant="ghost" onClick={() => setParty(false)}>×</IconButton>}
        >
          <Dialogue speaker="Guide" action={<Button size="sm" onClick={() => setHp((n) => Math.max(0, n - 8))}>Hit</Button>}>
            Hold the line. The meter is the only number that matters.
          </Dialogue>
          <div style={{ height: '0.75rem' }} />
          <Meter label="HP" value={hp} max={100} variant="health" />
        </Card> : <Button variant="ghost" onClick={() => setParty(true)}>Show party</Button>}

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Button variant="charge" onClick={() => setHp((n) => Math.min(100, n + 10))}>Charge</Button>
          <Button variant="danger" onClick={() => setOpen(true)}>Forfeit</Button>
          <Tooltip label="Deals 2">
            <Button variant="ghost">Hint</Button>
          </Tooltip>
          <Spinner label="Dealing" />
        </div>

        <SelectList
          label="Target"
          value={target}
          onValueChange={setTarget}
          options={[
            { value: 'scout', label: 'Scout', hint: 'Fast' },
            { value: 'ace', label: 'Ace', hint: 'Heavy' },
          ]}
        />

        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {TAB_TRANSITIONS.map((mode) => (
            <Chip key={mode} selected={tabTransition === mode} onClick={() => setTabTransition(mode)}>
              {mode}
            </Chip>
          ))}
        </div>
        <Tabs
          label="Loadout"
          transition={tabTransition}
          items={[
            { id: 'gear', label: 'Gear', panel: <p style={{ margin: 0 }}>Pack is light. Press <Kbd>Enter</Kbd> to confirm.</p> },
            { id: 'map', label: 'Map', panel: <p style={{ margin: 0 }}>Two doors, one charge.</p> },
            { id: 'notes', label: 'Notes', panel: <p style={{ margin: 0 }}>Watch the indicator and panel swap.</p> },
          ]}
        />

        <TextField label="Call sign" hint="Shown on the card" />
        <Toggle label="Ready" checked={ready} onCheckedChange={setReady} />
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Chip selected>Support</Chip>
          <Chip>Strike</Chip>
        </div>

        <Notice tone="caution">The door is unstable.</Notice>
        <LockPlate title="Rank 4" detail="Clear the previous door." />
        <Tray title="Hand" action={<Button size="sm" variant="ghost">Sort</Button>}>
          Three cards left.
        </Tray>

        <Dialog open={open} title="Leave match" onClose={() => setOpen(false)}>
          <p style={{ marginTop: 0 }}>Progress stays on this device.</p>
          <Button onClick={() => setOpen(false)}>Stay</Button>
        </Dialog>
      </main>
    </PlaygroundRoot>
  )
}
