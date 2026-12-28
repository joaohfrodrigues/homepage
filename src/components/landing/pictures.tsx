import Image from 'next/image'

/** The landing page's drawings, in public/images/landing, with the size each is drawn at. */
const PICTURES = {
  lakehouse: [240, 130],
  teams: [240, 130],
  schema: [240, 130],
  agents: [240, 130],
  posters: [592, 372],
  'raspberry-pi': [300, 210],
  network: [360, 200],
  tunnel: [360, 200],
  'pixel-house': [360, 200],
} as const

export type PictureName = keyof typeof PICTURES

/** A decorative drawing: the text beside it says the same, so it has no alt text. */
export function Picture({ name }: { name: PictureName }) {
  const [width, height] = PICTURES[name]
  return <Image src={`/images/landing/${name}.svg`} alt="" width={width} height={height} unoptimized className="h-auto w-full" />
}
