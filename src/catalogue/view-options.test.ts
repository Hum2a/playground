import {describe,it,expect} from 'vitest'
import {effectiveMinTrackPx} from './view-options'
describe('effectiveMinTrackPx',()=>{it('clamps large views on phones',()=>{expect(effectiveMinTrackPx(520,335)).toBe(335)});it('keeps desktop tracks',()=>{expect(effectiveMinTrackPx(380,1200)).toBe(380)})})
