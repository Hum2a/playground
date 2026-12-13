import {describe,it,expect} from 'vitest'
import {computePreviewScale} from './previewScale'
describe('computePreviewScale',()=>{
 it('scales down to fit narrow frames',()=>{expect(computePreviewScale(301,360)).toBeCloseTo(301/360)})
 it('scales up to fill wide detail frames',()=>{expect(computePreviewScale(720,360)).toBe(2)})
 it('is safe before measurement',()=>{expect(computePreviewScale(0,360)).toBe(1)})
})
