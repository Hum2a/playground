// Public npm API. Keep app-only React, editor, routing, and CSS out of this entry.
export {
  getSpecimen,
  specimens,
  resolvePayload,
  resolveSpecimen,
} from '../specimens/index'
export type {
  FacetKey,
  InspirationFranchiseId,
  InspirationWorkId,
  Specimen,
  SpecimenFacets,
  SpecimenInspiration,
  SpecimenIntensity,
  SpecimenKind,
  SpecimenPayload,
  SpecimenResolved,
  SpecimenScope,
  SpecimenTech,
} from '../specimens/index'

import { composeSrcDoc } from '../harness/composeSrcDoc'
import { getSpecimen, resolvePayload } from '../specimens/index'
import type { Specimen } from '../specimens/types'

export interface SpecimenFrameOptions {
  /** Enable the specimen's reduced-motion override in addition to OS preferences. */
  forceReducedMotion?: boolean
}

export interface SpecimenFrameProps {
  title: string
  sandbox: 'allow-scripts'
  srcDoc: string
  width: number
  height: number
}

/** Build iframe attributes for a trusted, bundled specimen; returns undefined if not found. */
export async function getSpecimenFrameProps(
  idOrRef: string,
  options: SpecimenFrameOptions = {},
): Promise<SpecimenFrameProps | undefined> {
  const specimen: Specimen | undefined = getSpecimen(idOrRef)
  if (!specimen) return undefined

  const payload = await resolvePayload(specimen)
  return {
    title: specimen.preview.label,
    sandbox: 'allow-scripts',
    width: specimen.preview.width,
    height: specimen.preview.height,
    srcDoc: composeSrcDoc({
      ...payload.files,
      background: specimen.preview.background,
      scaffold: payload.scaffold ?? specimen.preview.scaffold,
      forceReducedMotion: options.forceReducedMotion,
    }),
  }
}
