import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { composeSrcDoc } from './composeSrcDoc'
import { computePreviewScale } from './previewScale'
import type { HarnessControls, PreviewBackground } from './types'
import './preview-frame.css'

export interface PreviewFrameProps {
  html: string
  css: string
  js?: string
  label: string
  width: number
  height: number
  scaffold?: string
  controls: HarnessControls
  background?: PreviewBackground
  className?: string
}

export interface PreviewFrameHandle {
  /** Soft restart — CSS animations via postMessage. */
  restart: () => void
  /** Hard restart — remount srcdoc so JS-driven specimens reset. */
  hardRestart: () => void
}

export const PreviewFrame = forwardRef<PreviewFrameHandle, PreviewFrameProps>(
  function PreviewFrame(
    {
      html,
      css,
      js,
      label,
      width,
      height,
      scaffold,
      controls,
      background,
      className,
    },
    ref,
  ) {
    const iframeRef = useRef<HTMLIFrameElement>(null)
    const frameRef = useRef<HTMLDivElement>(null)
    const [scale,setScale]=useState<number|null>(null)
    const [remountKey, setRemountKey] = useState(0)

    const bg = background ?? controls.background
    // Prefers also applies force so specimen CSS `@media` + `[data-force-…]` gates both fire.
    const forceReducedMotion =
      controls.reducedMotion === 'force' ||
      controls.reducedMotion === 'prefers'
    const emulatePrefersReducedMotion = controls.reducedMotion === 'prefers'

    const srcDoc = useMemo(
      () =>
        composeSrcDoc({
          html,
          css,
          js,
          background: bg,
          forceReducedMotion,
          emulatePrefersReducedMotion,
          scaffold,
        }),
      [html, css, js, bg, forceReducedMotion, emulatePrefersReducedMotion, scaffold],
    )

    const frameWidth =
      controls.viewport === 'full' ? width : Math.min(width, controls.viewport)

    useLayoutEffect(()=>{
      const el=frameRef.current; if(!el) return
      const update=()=>setScale(computePreviewScale(el.clientWidth,frameWidth))
      update()
      if(typeof ResizeObserver==='undefined') return
      const ro=new ResizeObserver(update); ro.observe(el); return ()=>ro.disconnect()
    },[frameWidth])
    const postPlayback = () => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: 'playback', rate: controls.playbackRate },
        '*',
      )
    }

    useImperativeHandle(ref, () => ({
      restart: () => {
        iframeRef.current?.contentWindow?.postMessage({ type: 'restart' }, '*')
      },
      hardRestart: () => {
        setRemountKey((k) => k + 1)
      },
    }))

    useEffect(() => {
      postPlayback()
    }, [controls.playbackRate, srcDoc, remountKey])

    // Scale measured in a layout effect (before paint) + typed-calc CSS fallback;
    // aspect-ratio reserves the box, so scaling causes no layout shift (MUD-118).
    return (
      <div ref={frameRef}
        className={['preview-frame', className].filter(Boolean).join(' ')}
        style={
          {
            '--preview-w': frameWidth,
            '--preview-h': height,
            ...(scale===null?{}:{'--preview-scale':scale}),
            aspectRatio: `${frameWidth} / ${height}`,
          } as CSSProperties
        }
      >
        <iframe
          key={remountKey}
          ref={iframeRef}
          className="preview-frame__iframe"
          title={`Preview: ${label}`}
          sandbox="allow-scripts"
          loading="lazy"
          tabIndex={-1}
          srcDoc={srcDoc}
          onLoad={postPlayback}
          style={{
            width: frameWidth,
            height,
          }}
        />
      </div>
    )
  },
)
