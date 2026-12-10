import { act, useState, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import {
  Button,
  Dialog,
  LockPlate,
  Meter,
  Notice,
  PlaygroundRoot,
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

  it('embeds a real specimen in a sandboxed frame', async () => {
    const view = await render(<SpecimenEmbed id="blink-selection" />)
    for (let attempt = 0; attempt < 40 && !view.querySelector('iframe'); attempt += 1) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20))
      })
    }
    const frame = view.querySelector('iframe')
    expect(frame?.getAttribute('sandbox')).toBe('allow-scripts')
    expect(frame?.getAttribute('sandbox')).not.toContain('allow-same-origin')
    expect(frame?.getAttribute('title')).toBeTruthy()
  })
})
