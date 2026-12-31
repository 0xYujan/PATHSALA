import Markdown from '../components/Markdown'
import { PageTop } from '../components/ui'
import { usePage } from '../lib/content'
import { formatDays } from '../lib/format'

export default function Privacy() {
  const page = usePage('privacy')
  const { updatedLabel, updated, content } = page.policy
  return (
    <>
      <PageTop page={page} path="/privacy" />
      <div className="wrap py-12 lg:py-20">
        <p className="mb-8 text-ink">{updatedLabel}: <time dateTime={updated}>{formatDays(updated)}</time></p>
        <div className="prose max-w-[66ch] text-lg"><Markdown text={content} /></div>
      </div>
    </>
  )
}
