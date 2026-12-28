'use client'

import Image from 'next/image'
import { DocumentRenderer } from '@keystatic/core/renderer'
import { ArticleFigure } from './article-figure'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ArticleBody({ document }: { document: any[] }) {
  return (
    <div className="prose prose-neutral max-w-none prose-headings:max-w-[68ch] prose-p:max-w-[68ch] prose-ul:max-w-[68ch] prose-ol:max-w-[68ch] prose-pre:max-w-[68ch]">
      <DocumentRenderer
        document={document}
        renderers={{
          block: {
            image: ({ src, alt, title }) =>
              src.endsWith('.svg') ? (
                <ArticleFigure src={src} alt={alt ?? ''} caption={title} />
              ) : (
                <figure className="my-8">
                  <Image
                    src={src}
                    alt={alt ?? ''}
                    title={title}
                    width={800}
                    height={600}
                    className="rounded-lg site:rounded-none w-full h-auto"
                    unoptimized
                  />
                  {title && (
                    <figcaption className="text-center text-sm text-muted-foreground mt-2">
                      {title}
                    </figcaption>
                  )}
                </figure>
              ),
            code: ({ children, language }) => (
              <pre className={`language-${language ?? 'text'} overflow-x-auto`}>
                <code className={`language-${language ?? 'text'}`}>{children}</code>
              </pre>
            ),
          },
        }}
      />
    </div>
  )
}
