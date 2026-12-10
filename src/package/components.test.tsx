import { act, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import {
  Button,
  Card,
  Dialog,
  IconButton,
  LockPlate,
  Meter,
  Notice,
  PlaygroundRoot,
  Portrait,
  SelectList,
  SpecimenEmbed,
  Tabs,
  TextField,
  Toggle,
} from './components/index'

;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

let root: Root | undefined
let host: HTMLDivElement | undefined

afterEach(async () => {
  await act(async () => root?.unmount())
  host?.remove()
  root = undefined
  host = undefined
})

async function render(node: ReactNode) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(async () => {
    root?.render(node)
  })
  return host
}

describe('ui kit', () => {
  it('renders a button variant and blocks activation while loading', async () => {
    let clicks = 0
    const view = await render(
      <Button
        variant="charge"
        loading
        onClick={() => {
          clicks += 1
        }}
      >
        Charge
      </Button>,
    )
    const button = view.querySelector('button')
    expect(button?.className).toContain('pg-button--charge')
    expect(button?.getAttribute('aria-busy')).toBe('true')
    expect(button?.disabled).toBe(true)
    button?.click()
    expect(clicks).toBe(0)
  })

  it('exposes meter value to assistive tech', async () => {
    const view = await render(<Meter label="HP" value={40} max={80} variant="health" />)
    const meter = view.querySelector('[role="meter"]')
    expect(meter?.getAttribute('aria-valuenow')).toBe('40')
    expect(meter?.getAttribute('aria-valuemax')).toBe('80')
    expect(meter?.getAttribute('aria-label')).toBe('HP')
  })

  it('moves a selection list with the keyboard', async () => {
    let value = 'a'
    const view = await render(
      <SelectList
        label="Target"
        value={value}
        onValueChange={(next) => {
          value = next
        }}
        options={[
          { value: 'a', label: 'Scout' },
          { value: 'b', label: 'Ace' },
        ]}
      />,
    )
    const list = view.querySelector('[role="listbox"]') as HTMLElement
    list.focus()
    await act(async () => {
      list.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
    })
    await act(async () => {
      list.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(value).toBe('b')
  })

  it('switches tabs with arrow keys', async () => {
    const view = await render(
      <Tabs
        label="Loadout"
        items={[
          { id: 'one', label: 'Gear', panel: 'Pack' },
          { id: 'two', label: 'Map', panel: 'Route' },
        ]}
      />,
    )
    const tabs = view.querySelector('[role="tablist"]') as HTMLElement
    await act(async () => {
      tabs.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    })
    expect(view.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('Map')
    expect(view.textContent).toContain('Route')
  })

  it('tracks swap direction and renders gooey/pixel tab transitions while honoring reduced motion', async () => {
    const items = [
      { id: 'one', label: 'Gear', panel: 'Pack' },
      { id: 'two', label: 'Map', panel: 'Route' },
      { id: 'three', label: 'Notes', panel: 'Log' },
    ]
    const view = await render(
      <div>
        <Tabs label="Slide" transition="slide" items={items} />
        <Tabs label="Gooey" transition="gooey" items={items} />
        <Tabs label="Pixel" transition="pixel" items={items} />
        <PlaygroundRoot forceReducedMotion>
          <Tabs label="Still gooey" transition="gooey" items={items} />
          <Tabs label="Still pixel" transition="pixel" items={items} />
        </PlaygroundRoot>
      </div>,
    )
    const [slideRoot, gooeyRoot, pixelRoot, stillGooeyRoot, stillPixelRoot] = [
      ...view.querySelectorAll('.pg-tabs'),
    ]

    expect(slideRoot.getAttribute('data-transition')).toBe('slide')
    expect(slideRoot.querySelector('.pg-tabs__indicator')).toBeTruthy()

    const slideTabs = [...slideRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    await act(async () => {
      slideTabs[2].click()
    })
    expect(slideRoot.getAttribute('data-direction')).toBe('forward')
    await act(async () => {
      slideTabs[0].click()
    })
    expect(slideRoot.getAttribute('data-direction')).toBe('backward')

    await act(async () => {
      gooeyRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1].click()
      stillGooeyRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1].click()
    })
    expect(gooeyRoot.querySelectorAll('.pg-tabs__particle')).toHaveLength(8)
    expect(stillGooeyRoot.querySelectorAll('.pg-tabs__particle')).toHaveLength(0)

    await act(async () => {
      pixelRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1].click()
      stillPixelRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1].click()
    })
    expect(pixelRoot.querySelectorAll('.pg-pixel-veil__cell')).toHaveLength(32)
    expect(stillPixelRoot.querySelector('.pg-pixel-veil')).toBeNull()
  })

  it('closes a dialog from Escape and names the title', async () => {
    function Harness() {
      const [open, setOpen] = useState(true)
      return (
        <Dialog open={open} title="Leave match" onClose={() => setOpen(false)}>
          <button type="button">Stay</button>
        </Dialog>
      )
    }
    const view = await render(<Harness />)
    expect(view.querySelector('[role="dialog"]')?.getAttribute('aria-modal')).toBe('true')
    expect(view.querySelector('h2')?.textContent).toBe('Leave match')
    await act(async () => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(view.querySelector('[role="dialog"]')).toBeNull()
  })

  it('toggles a switch and marks invalid fields', async () => {
    function Harness() {
      const [checked, setChecked] = useState(false)
      return (
        <div>
          <Toggle label="Ready" checked={checked} onCheckedChange={setChecked} />
          <TextField label="Call sign" error="Required" aria-describedby="extra-note" />
        </div>
      )
    }
    const view = await render(<Harness />)
    const toggle = view.querySelector('[role="switch"]') as HTMLButtonElement
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    await act(async () => {
      toggle.click()
    })
    expect(toggle.getAttribute('aria-checked')).toBe('true')
    const input = view.querySelector('input')
    expect(input?.getAttribute('aria-invalid')).toBe('true')
    expect(input?.getAttribute('aria-describedby')).toContain('extra-note')
    expect(view.textContent).toContain('Required')
  })

  it('uses alert for danger notices and text for locks', async () => {
    const view = await render(
      <div>
        <Notice tone="danger">Barrier down.</Notice>
        <LockPlate title="Rank 4" locked detail="Clear the door." />
        <PlaygroundRoot forceReducedMotion>Still</PlaygroundRoot>
      </div>,
    )
    expect(view.querySelector('[role="alert"]')?.textContent).toContain('Danger')
    expect(view.querySelector('[role="alert"]')?.textContent).toContain('Barrier down.')
    expect(view.textContent).toContain('Locked')
    expect(view.querySelector('[data-force-reduced-motion="true"]')).toBeTruthy()
  })

  it('emits click sparks on Button and suppresses them under forceReducedMotion', async () => {
    const view = await render(
      <div>
        <Button>Strike</Button>
        <PlaygroundRoot forceReducedMotion>
          <Button>Still</Button>
        </PlaygroundRoot>
      </div>,
    )
    const [activeBtn, stillBtn] = [...view.querySelectorAll('button')]
    await act(async () => {
      activeBtn.click()
      stillBtn.click()
    })
    expect(activeBtn.querySelectorAll('.pg-button__spark')).toHaveLength(8)
    expect(stillBtn.querySelectorAll('.pg-button__spark')).toHaveLength(0)
  })

  it('applies magnetic offset to IconButton on pointer move and clears on leave', async () => {
    const view = await render(
      <div>
        <IconButton label="Close">×</IconButton>
        <PlaygroundRoot forceReducedMotion>
          <IconButton label="Still close">×</IconButton>
        </PlaygroundRoot>
      </div>,
    )
    const [magBtn, stillBtn] = [...view.querySelectorAll('button')]
    magBtn.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 40, height: 40, right: 40, bottom: 40, x: 0, y: 0, toJSON: () => ({}) })
    stillBtn.getBoundingClientRect = magBtn.getBoundingClientRect

    await act(async () => {
      magBtn.dispatchEvent(new MouseEvent('pointermove', { clientX: 36, clientY: 36, bubbles: true }))
      stillBtn.dispatchEvent(new MouseEvent('pointermove', { clientX: 36, clientY: 36, bubbles: true }))
    })
    expect(magBtn.style.getPropertyValue('--pg-mag-x')).toBe('4px')
    expect(magBtn.style.getPropertyValue('--pg-mag-y')).toBe('4px')
    expect(stillBtn.style.getPropertyValue('--pg-mag-x')).toBe('')

    await act(async () => {
      magBtn.dispatchEvent(new MouseEvent('pointerout', { bubbles: true }))
    })
    expect(magBtn.style.getPropertyValue('--pg-mag-x')).toBe('')
  })

  it('keeps Portrait frame decorative while exposing name in caption', async () => {
    const view = await render(<Portrait name="Ace Vale" caption="Ready" />)
    expect(view.querySelector('.pg-portrait__frame')?.getAttribute('aria-hidden')).toBe('true')
    expect(view.querySelector('.pg-portrait__name')?.textContent).toBe('Ace Vale')
  })

  it('plays a pixel transition when LockPlate toggles unless reduced motion is forced', async () => {
    function Harness() {
      const [locked, setLocked] = useState(true)
      return (
        <div>
          <button type="button" onClick={() => setLocked((v) => !v)}>Toggle lock</button>
          <LockPlate title="Gate A" locked={locked} />
          <PlaygroundRoot forceReducedMotion>
            <LockPlate title="Gate B" locked={locked} />
          </PlaygroundRoot>
        </div>
      )
    }
    const view = await render(<Harness />)
    expect(view.querySelectorAll('.pg-pixel-veil')).toHaveLength(0)

    await act(async () => {
      view.querySelector('button')?.click()
    })
    const plates = [...view.querySelectorAll('.pg-lock')]
    expect(plates[0]?.querySelectorAll('.pg-pixel-veil__cell')).toHaveLength(32)
    expect(plates[0]?.querySelector('.pg-pixel-veil--open')).toBeTruthy()
    expect(plates[1]?.querySelector('.pg-pixel-veil')).toBeNull()
  })

  it('tracks pointer crosshair on Card and SelectList and skips inset cards or reduced motion', async () => {
    const view = await render(
      <div>
        <Card title="Panel">Body</Card>
        <Card title="Inset" variant="inset">Body</Card>
        <SelectList label="Target" options={[{ value: 'a', label: 'Scout' }]} />
        <PlaygroundRoot forceReducedMotion>
          <Card title="Still">Body</Card>
        </PlaygroundRoot>
      </div>,
    )
    const [panelCard, insetCard, stillCard] = [...view.querySelectorAll('article')]
    const listbox = view.querySelector('[role="listbox"]') as HTMLElement
    const rect = () => ({ left: 10, top: 20, width: 200, height: 100, right: 210, bottom: 120, x: 10, y: 20, toJSON: () => ({}) })
    panelCard.getBoundingClientRect = rect
    stillCard.getBoundingClientRect = rect
    listbox.getBoundingClientRect = rect

    expect(insetCard.querySelector('.pg-crosshair')).toBeNull()

    await act(async () => {
      panelCard.dispatchEvent(new MouseEvent('pointermove', { clientX: 60, clientY: 50, bubbles: true }))
      listbox.dispatchEvent(new MouseEvent('pointermove', { clientX: 40, clientY: 35, bubbles: true }))
      stillCard.dispatchEvent(new MouseEvent('pointermove', { clientX: 60, clientY: 50, bubbles: true }))
    })
    expect(panelCard.style.getPropertyValue('--pg-cx')).toBe('50px')
    expect(panelCard.style.getPropertyValue('--pg-cy')).toBe('30px')
    expect(panelCard.querySelector('.pg-crosshair')?.getAttribute('data-active')).toBe('true')
    expect(listbox.querySelector('.pg-crosshair')?.getAttribute('data-active')).toBe('true')
    expect(stillCard.querySelector('.pg-crosshair')?.getAttribute('data-active')).toBeNull()

    await act(async () => {
      panelCard.dispatchEvent(new MouseEvent('pointerout', { bubbles: true }))
    })
    expect(panelCard.querySelector('.pg-crosshair')?.getAttribute('data-active')).toBeNull()
  })

  it('renders cursor animations on PlaygroundRoot and suppresses them under forceReducedMotion', async () => {
    const view = await render(
      <div>
        <PlaygroundRoot cursor="target">
          <Button>Lock on</Button>
        </PlaygroundRoot>
        <PlaygroundRoot cursor="pixel">Pixel field</PlaygroundRoot>
        <PlaygroundRoot cursor="splash">Splash field</PlaygroundRoot>
        <PlaygroundRoot cursor="swarm">Swarm field</PlaygroundRoot>
        <PlaygroundRoot cursor="glow" forceReducedMotion>
          Still field
        </PlaygroundRoot>
      </div>,
    )
    const [targetRoot, pixelRoot, splashRoot, swarmRoot, stillRoot] = [
      ...view.querySelectorAll<HTMLDivElement>('.pg-root'),
    ]
    const rootRect = () =>
      ({ left: 0, top: 0, width: 300, height: 200, right: 300, bottom: 200, x: 0, y: 0, toJSON: () => ({}) })
    for (const el of [targetRoot, pixelRoot, splashRoot, swarmRoot, stillRoot]) {
      el.getBoundingClientRect = rootRect
    }

    const btn = targetRoot.querySelector('button') as HTMLButtonElement
    btn.getBoundingClientRect = () =>
      ({ left: 20, top: 30, width: 90, height: 36, right: 110, bottom: 66, x: 20, y: 30, toJSON: () => ({}) })

    await act(async () => {
      btn.dispatchEvent(new MouseEvent('pointermove', { clientX: 50, clientY: 45, bubbles: true }))
      pixelRoot.dispatchEvent(new MouseEvent('pointermove', { clientX: 35, clientY: 20, bubbles: true }))
      splashRoot.dispatchEvent(new MouseEvent('pointerdown', { clientX: 80, clientY: 60, bubbles: true }))
      swarmRoot.dispatchEvent(new MouseEvent('pointermove', { clientX: 70, clientY: 50, bubbles: true }))
    })

    expect(targetRoot.querySelector('.pg-cursor__target--locked')).toBeTruthy()
    expect(pixelRoot.querySelectorAll('.pg-cursor__pixel')).toHaveLength(1)
    expect(pixelRoot.querySelector<HTMLElement>('.pg-cursor__pixel')?.style.left).toBe('32px')
    expect(splashRoot.querySelectorAll('.pg-cursor__splash--click')).toHaveLength(1)
    expect(swarmRoot.querySelectorAll('.pg-cursor__swarm-dot')).toHaveLength(7)
    expect(stillRoot.querySelector('.pg-cursor')).toBeNull()
  })

  it('embeds a real specimen in a sandboxed frame with pixel reveal', async () => {
    const view = await render(
      <div>
        <SpecimenEmbed id="blink-selection" />
        <SpecimenEmbed id="blink-selection" forceReducedMotion />
      </div>,
    )
    for (let attempt = 0; attempt < 40 && view.querySelectorAll('iframe').length < 2; attempt += 1) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20))
      })
    }
    const [liveEmbed, stillEmbed] = [...view.querySelectorAll('.pg-embed')]
    const frame = liveEmbed?.querySelector('iframe')
    expect(frame?.getAttribute('sandbox')).toBe('allow-scripts')
    expect(frame?.getAttribute('sandbox')).not.toContain('allow-same-origin')
    expect(frame?.getAttribute('title')).toBeTruthy()
    expect(liveEmbed?.querySelectorAll('.pg-pixel-veil__cell')).toHaveLength(32)
    expect(stillEmbed?.querySelector('.pg-pixel-veil')).toBeNull()
  })
})
