import { ScrollControls } from './scroll-controls'
import { SiteFooter } from './site-footer'
import { SiteHeader } from './site-header'

/** What the bar and the foot say, from content/work.yaml. */
export interface SiteFrameProps {
  headline?: string
  cvUrl?: string
  email?: string
}

/** What every page outside the house has around it: the bar, the foot and the page's colours. */
export function SiteFrame({
  headline,
  cvUrl,
  email,
  home,
  children,
}: SiteFrameProps & {
  /** On the living page, where the name in the bar is the heading. */
  home?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="site flex min-h-dvh flex-col">
      <ScrollControls />
      <SiteHeader home={home} headline={headline} cvUrl={cvUrl} />
      <main className="grow">{children}</main>
      <SiteFooter cvUrl={cvUrl} email={email} />
    </div>
  )
}
