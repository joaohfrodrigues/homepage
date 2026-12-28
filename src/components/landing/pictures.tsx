import fs from 'fs'
import path from 'path'

/** The landing page's drawings, in public/images/landing. */
export type PictureName = 'lakehouse' | 'teams' | 'schema' | 'agents' | 'posters' | 'raspberry-pi'

/**
 * A decorative drawing: the text beside it says the same, so it's hidden from
 * screen readers. It's inlined so Motion can put it together piece by piece.
 */
export function Picture({ name }: { name: PictureName }) {
  const svg = fs.readFileSync(path.join(process.cwd(), 'public/images/landing', `${name}.svg`), 'utf8')
  return <span aria-hidden data-animate="drawing" className="block w-full [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
}
