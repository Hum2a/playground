import type { RuntimeExportDoc, TypeExportDoc } from './packageApiData'

const PACKAGE_NAME = '@hum2a/playground'

const sharedDetails = [
  'Peer-depends on React and react-dom. They are not bundled.',
  'Import @hum2a/playground/styles.css once. In Tailwind v4, import it after tailwindcss so these rules join @layer components.',
  'Motion respects prefers-reduced-motion. PlaygroundRoot forceReducedMotion sets data-force-reduced-motion.',
]

function kitFunction(symbol: string, summary: string, example: string): RuntimeExportDoc {
  return {
    id: `export-${symbol}`,
    symbol,
    badge: 'function',
    from: PACKAGE_NAME,
    importStatement: `import { ${symbol} } from '${PACKAGE_NAME}'`,
    signature: `function ${symbol}(props): JSX.Element | null`,
    returns: 'JSX.Element | null',
    summary,
    details: sharedDetails,
    exampleLabel: `Render ${symbol}`,
    example,
  }
}

export const KIT_RUNTIME: readonly RuntimeExportDoc[] = [
  kitFunction(
    'PlaygroundRoot',
    'Optional theme, reduced-motion, and pointer cursor wrapper. Dark is the default. cursor supports none, glow, target, ghost, blob, splash, pixel, swarm, or crosshair.',
    `import { PlaygroundRoot, Button } from '${PACKAGE_NAME}'
import '${PACKAGE_NAME}/styles.css'

<PlaygroundRoot theme="dark" cursor="target">
  <Button variant="charge">Charge</Button>
</PlaygroundRoot>`,
  ),
  kitFunction(
    'Button',
    'Stamp-style action. Variants: solid, ghost, danger, charge. loading sets aria-busy and disables the control while keeping the label.',
    `<Button variant="danger" onClick={forfeit}>Forfeit</Button>`,
  ),
  kitFunction(
    'IconButton',
    'Square button whose accessible name comes from the required label prop.',
    `<IconButton label="Close" onClick={close}>×</IconButton>`,
  ),
  kitFunction(
    'Card',
    'Panel, inset, or ticket surface for a title, an optional action, and body content.',
    `<Card title="Party" eyebrow="Slot 01" variant="ticket">Ready</Card>`,
  ),
  kitFunction(
    'Badge',
    'Short status chip. Tones: neutral, ready, caution, danger, locked. Put the state in the text, not only the colour.',
    `<Badge tone="locked">Locked</Badge>`,
  ),
  kitFunction(
    'Meter',
    'Labelled meter for health, charge, caution, or a neutral value. Exposes role="meter" and the current value.',
    `<Meter label="HP" value={40} max={100} variant="health" />`,
  ),
  kitFunction(
    'Stat',
    'Readout for a single figure such as a score or power value, with an optional hint.',
    `<Stat label="Power" value="9,041" hint="Rising" tone="charge" />`,
  ),
  kitFunction(
    'Dialogue',
    'Speaker plate for game copy. The accessible name includes the speaker.',
    `<Dialogue speaker="Guide" action={<Button>Next</Button>}>Hold the line.</Dialogue>`,
  ),
  kitFunction(
    'SelectList',
    'Keyboard listbox. Arrow keys move the active option. Enter or Space commits it. Click selects immediately.',
    `<SelectList label="Target" options={[{ value: 'a', label: 'Scout' }]} />`,
  ),
  kitFunction(
    'Tabs',
    'Tab list with arrow, Home, and End keys. Supports transition: slide (default), pill, stretch, gooey, pixel, or flip.',
    `<Tabs label="Loadout" transition="gooey" items={[{ id: 'gear', label: 'Gear', panel: 'Pack' }]} />`,
  ),
  kitFunction(
    'TextField',
    'Labelled input. An error sets aria-invalid and is announced through aria-describedby.',
    `<TextField label="Call sign" error="Required" />`,
  ),
  kitFunction(
    'Toggle',
    'Switch button with aria-checked. The on and off words are in the control, not only the thumb position.',
    `<Toggle label="Ready" checked={ready} onCheckedChange={setReady} />`,
  ),
  kitFunction(
    'Notice',
    'Inline status. Danger uses role="alert". Note and caution use role="status". Each tone prints its name.',
    `<Notice tone="caution">The door is unstable.</Notice>`,
  ),
  kitFunction(
    'Dialog',
    'Modal dialog. Escape and the backdrop call onClose. Focus moves inside while it is open and returns when it closes.',
    `<Dialog open={open} title="Leave match" onClose={() => setOpen(false)}>Progress stays here.</Dialog>`,
  ),
  kitFunction(
    'ResultBanner',
    'End-of-round banner. The tone is written out as Victory, Defeat, or Draw.',
    `<ResultBanner tone="victory" title="Stage clear" detail="+120" />`,
  ),
  kitFunction(
    'Countdown',
    'Static time readout. It does not tick by itself; pass the value from your game loop.',
    `<Countdown label="Next wave" value="00:12" />`,
  ),
  kitFunction(
    'Chip',
    'Filter or tag. With onClick it is a button and exposes aria-pressed.',
    `<Chip selected={on} onClick={() => setOn(!on)}>Support</Chip>`,
  ),
  kitFunction(
    'Kbd',
    'Key cap for a shortcut hint.',
    `<Kbd>Enter</Kbd>`,
  ),
  kitFunction(
    'Spinner',
    'Loading status. The label is text. The mark stops spinning under reduced motion.',
    `<Spinner label="Dealing" />`,
  ),
  kitFunction(
    'Tooltip',
    'Shows label on hover and keyboard focus, and points aria-describedby at that text. Pass one focusable child.',
    `<Tooltip label="Deals 2"><Button>Hit</Button></Tooltip>`,
  ),
  kitFunction(
    'LockPlate',
    'Locked or open plate. The state word is visible, not colour alone.',
    `<LockPlate locked title="Rank 4" detail="Clear the previous door." />`,
  ),
  kitFunction(
    'Portrait',
    'Name plate with initials or an image. The image is decorative because the name is in the caption.',
    `<Portrait name="Ace" caption="Ready" />`,
  ),
  kitFunction(
    'Tray',
    'Docked region for a secondary action. It is not a modal.',
    `<Tray title="Hand" action={<Button size="sm">Sort</Button>}>Three cards left.</Tray>`,
  ),
  kitFunction(
    'SpecimenEmbed',
    'Sandboxed iframe for any catalogue specimen, by slug or SPX reference. sandbox stays allow-scripts only.',
    `<SpecimenEmbed id="SPX-2950" />`,
  ),
]

function kitType(symbol: string, summary: string, definition: string): TypeExportDoc {
  return {
    id: `type-${symbol}`,
    symbol,
    group: 'kit',
    badge: 'type',
    importStatement: `import type { ${symbol} } from '${PACKAGE_NAME}'`,
    summary,
    definition,
  }
}

const propTypes: Array<[string, string]> = [
  ['PlaygroundRootProps', 'Props for PlaygroundRoot, including theme, forceReducedMotion, and optional cursor animation.'],
  ['PlaygroundCursor', "Union: 'none' | 'glow' | 'target' | 'ghost' | 'blob' | 'splash' | 'pixel' | 'swarm' | 'crosshair'."],
  ['ButtonProps', 'Props for Button. variant is ButtonVariant. size is sm or md. loading disables activation.'],
  ['IconButtonProps', 'Props for IconButton. label is required and becomes aria-label.'],
  ['CardProps', 'Props for Card. variant is panel, ticket, or inset.'],
  ['BadgeProps', 'Props for Badge. tone is BadgeTone.'],
  ['MeterProps', 'Props for Meter. value and optional max. variant is MeterVariant.'],
  ['StatProps', 'Props for Stat. value is the displayed figure.'],
  ['DialogueProps', 'Props for Dialogue. speaker is optional. action is a React node.'],
  ['SelectListProps', 'Props for SelectList. options are SelectListOption values.'],
  ['SelectListOption', 'One row in a SelectList: value, label, and optional hint.'],
  ['TabsProps', 'Props for Tabs. items are TabItem values. value is the selected id. transition picks the tab-swapping animation.'],
  ['TabsTransition', "Union: 'slide' | 'pill' | 'stretch' | 'gooey' | 'pixel' | 'flip'."],
  ['TabItem', 'One tab: id, label, and panel content.'],
  ['TextFieldProps', 'Props for TextField, including label, hint, and error plus native input props.'],
  ['ToggleProps', 'Props for Toggle. checked and onCheckedChange.'],
  ['NoticeProps', 'Props for Notice. tone is note, caution, or danger.'],
  ['DialogProps', 'Props for Dialog. open, title, onClose, and children.'],
  ['ResultBannerProps', 'Props for ResultBanner. tone is victory, defeat, or draw.'],
  ['CountdownProps', 'Props for Countdown. label and a string value.'],
  ['ChipProps', 'Props for Chip. selected and optional onClick.'],
  ['KbdProps', 'Props for Kbd.'],
  ['SpinnerProps', 'Props for Spinner. label defaults to Loading.'],
  ['TooltipProps', 'Props for Tooltip. label plus one child element.'],
  ['LockPlateProps', 'Props for LockPlate. locked defaults to true.'],
  ['PortraitProps', 'Props for Portrait. name, optional caption and image src.'],
  ['TrayProps', 'Props for Tray. open defaults to true.'],
  ['SpecimenEmbedProps', 'Props for SpecimenEmbed. id is a slug or SPX reference.'],
  ['ButtonVariant', "Union: 'solid' | 'ghost' | 'danger' | 'charge'."],
  ['ButtonSize', "Union: 'sm' | 'md'."],
  ['BadgeTone', "Union: 'neutral' | 'ready' | 'caution' | 'danger' | 'locked'."],
  ['MeterVariant', "Union: 'neutral' | 'health' | 'charge' | 'caution'."],
  ['CardVariant', "Union: 'panel' | 'ticket' | 'inset'."],
  ['NoticeTone', "Union: 'note' | 'caution' | 'danger'."],
  ['ResultTone', "Union: 'victory' | 'defeat' | 'draw'."],
  ['StatTone', "Union: 'neutral' | 'health' | 'charge' | 'caution'."],
  ['PlaygroundTheme', "Union: 'dark' | 'light'."],
]

const typeDefinitions: Record<string, string> = {
  PlaygroundRootProps:
    "export interface PlaygroundRootProps {\n  theme?: 'dark' | 'light'\n  forceReducedMotion?: boolean\n  cursor?: PlaygroundCursor\n  children?: ReactNode\n}",
  PlaygroundCursor:
    "export type PlaygroundCursor = 'none' | 'glow' | 'target' | 'ghost' | 'blob' | 'splash' | 'pixel' | 'swarm' | 'crosshair'",
  ButtonProps:
    "export interface ButtonProps {\n  variant?: 'solid' | 'ghost' | 'danger' | 'charge'\n  size?: 'sm' | 'md'\n  loading?: boolean\n  children: ReactNode\n}",
  IconButtonProps:
    "export interface IconButtonProps {\n  label: string\n  variant?: ButtonVariant\n  size?: 'sm' | 'md'\n  loading?: boolean\n  children: ReactNode\n}",
  CardProps:
    "export interface CardProps {\n  title?: string\n  eyebrow?: string\n  action?: ReactNode\n  variant?: 'panel' | 'ticket' | 'inset'\n  children: ReactNode\n}",
  BadgeProps: "export interface BadgeProps {\n  tone?: BadgeTone\n  children: ReactNode\n}",
  MeterProps:
    "export interface MeterProps {\n  label: string\n  value: number\n  max?: number\n  variant?: MeterVariant\n  /** Spoken value. The visible readout stays a percentage. */\n  valueText?: string\n}",
  StatProps:
    "export interface StatProps {\n  label: string\n  value: string\n  hint?: string\n  tone?: StatTone\n}",
  DialogueProps:
    "export interface DialogueProps {\n  speaker?: string\n  action?: ReactNode\n  children: ReactNode\n}",
  SelectListProps:
    "export interface SelectListProps {\n  label: string\n  options: readonly SelectListOption[]\n  value?: string\n  onValueChange?: (value: string) => void\n}",
  SelectListOption:
    'export interface SelectListOption {\n  value: string\n  label: string\n  hint?: string\n}',
  TabsProps:
    "export interface TabsProps {\n  label: string\n  items: readonly TabItem[]\n  value?: string\n  onValueChange?: (id: string) => void\n  transition?: TabsTransition\n}",
  TabsTransition: "export type TabsTransition = 'slide' | 'pill' | 'stretch' | 'gooey' | 'pixel' | 'flip'",
  TabItem: 'export interface TabItem {\n  id: string\n  label: string\n  panel: ReactNode\n}',
  TextFieldProps:
    'export interface TextFieldProps {\n  label: string\n  hint?: string\n  error?: string\n}',
  ToggleProps:
    'export interface ToggleProps {\n  label: string\n  checked: boolean\n  onCheckedChange: (checked: boolean) => void\n}',
  NoticeProps:
    "export interface NoticeProps {\n  tone?: 'note' | 'caution' | 'danger'\n  children: ReactNode\n}",
  DialogProps:
    'export interface DialogProps {\n  open: boolean\n  title: string\n  onClose: () => void\n  children: ReactNode\n}',
  ResultBannerProps:
    "export interface ResultBannerProps {\n  tone?: 'victory' | 'defeat' | 'draw'\n  kicker?: string\n  title: string\n  detail?: string\n}",
  CountdownProps: 'export interface CountdownProps {\n  label: string\n  value: string\n  hint?: string\n}',
  ChipProps:
    'export interface ChipProps {\n  selected?: boolean\n  onClick?: () => void\n  children: ReactNode\n}',
  KbdProps: 'export interface KbdProps {\n  children: ReactNode\n}',
  SpinnerProps: 'export interface SpinnerProps {\n  label?: string\n}',
  TooltipProps: 'export interface TooltipProps {\n  label: string\n  children: ReactNode\n}',
  LockPlateProps:
    'export interface LockPlateProps {\n  title: string\n  locked?: boolean\n  detail?: string\n}',
  PortraitProps:
    'export interface PortraitProps {\n  name: string\n  caption?: string\n  src?: string\n}',
  TrayProps: 'export interface TrayProps {\n  title: string\n  open?: boolean\n  children: ReactNode\n}',
  SpecimenEmbedProps:
    'export interface SpecimenEmbedProps {\n  id: string\n  forceReducedMotion?: boolean\n}',
  ButtonVariant: "export type ButtonVariant = 'solid' | 'ghost' | 'danger' | 'charge'",
  ButtonSize: "export type ButtonSize = 'sm' | 'md'",
  BadgeTone: "export type BadgeTone = 'neutral' | 'ready' | 'caution' | 'danger' | 'locked'",
  MeterVariant: "export type MeterVariant = 'neutral' | 'health' | 'charge' | 'caution'",
  CardVariant: "export type CardVariant = 'panel' | 'ticket' | 'inset'",
  NoticeTone: "export type NoticeTone = 'note' | 'caution' | 'danger'",
  ResultTone: "export type ResultTone = 'victory' | 'defeat' | 'draw'",
  StatTone: "export type StatTone = 'neutral' | 'health' | 'charge' | 'caution'",
  PlaygroundTheme: "export type PlaygroundTheme = 'dark' | 'light'",
}

export const KIT_TYPES: readonly TypeExportDoc[] = propTypes.map(([symbol, summary]) =>
  kitType(symbol, summary, typeDefinitions[symbol] ?? `export type ${symbol}`),
)
