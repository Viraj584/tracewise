import { Link } from 'react-router'

export default function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-24">
      <p className="font-mono text-sm text-silk-dim">open circuit</p>
      <h1 className="mt-2 text-5xl font-[760] [font-stretch:80%]">This {what} isn't on the board.</h1>
      <p className="mt-4 text-silk-dim">It may still be in production, or the link is wrong. Search with Ctrl K, or go back to the board.</p>
      <Link to="/" className="mt-6 inline-block text-copper hover:underline">Back to the board</Link>
    </div>
  )
}
