import fs from 'fs'
import path from 'path'

/** The project pages' drawings, in public/images/landing. */
export type PictureName = 'posters' | 'raspberry-pi'

/**
 * A decorative drawing: the text beside it says the same, so it's hidden from
 * screen readers. It's inlined, so it arrives with the page.
 */
export function Picture({ name }: { name: PictureName }) {
  const svg = fs.readFileSync(path.join(process.cwd(), 'public/images/landing', `${name}.svg`), 'utf8')
  return <span aria-hidden className="block w-full [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
}
