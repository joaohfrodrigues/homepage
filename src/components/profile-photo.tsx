import Image from 'next/image'
import { cn } from '@/lib/utils'

/** João's portrait, in an ink frame with a gold drop shadow. Used on the landing page and at the top of About. */
export function ProfilePhoto({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/static/images/2024_profile_about.jpg"
      alt="João Rodrigues"
      width={2688}
      height={2689}
      priority={priority}
      sizes="(min-width: 640px) 224px, 160px"
      className={cn('aspect-square h-auto border-4 border-[#2a2233] object-cover shadow-[6px_6px_0_#c9a227]', className)}
    />
  )
}
