import { HouseFrame } from '@/components/house/house-frame'
import { getHouseData } from '@/lib/house'
import { getSiteFrame } from '@/lib/work'

export default async function HouseLayout({ children }: { children: React.ReactNode }) {
  return (
    <HouseFrame site={await getSiteFrame()} data={await getHouseData()}>
      {children}
    </HouseFrame>
  )
}
