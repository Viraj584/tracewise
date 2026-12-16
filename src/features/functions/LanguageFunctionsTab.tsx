import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import { useLanguageFunctions } from '@/content/functions-loader'
import { FunctionLedger } from './FunctionLedger'

export function LanguageFunctionsTab({ langId }: { langId: string }) {
  const reference = useLanguageFunctions(langId)

  if (reference === undefined) {
    return (
      <div className="space-y-6 py-4" aria-busy="true" aria-label="Loading function reference">
        <div className="h-24 animate-pulse border-y border-line bg-mask-raised/40" />
        <div className="h-56 animate-pulse border-b border-line bg-mask-sunken/40" />
      </div>
    )
  }

  if (!reference) {
    return (
      <div className="border-y border-line py-10">
        <p className="text-[17px] text-silk">No function reference found for this language yet.</p>
        <Link
          to="/functions"
          className="mt-3 inline-flex items-center gap-1.5 font-mono text-[13px] text-copper hover:text-copper-bright hover:underline"
        >
          <span>Browse all 56 languages in Function Atlas</span>
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-silk-dim">
        <span>
          Plain-English function explanations distilled from official {reference.langName} docs.
        </span>
        <Link
          to={`/functions/${reference.langId}`}
          className="inline-flex items-center gap-1 font-mono text-[12px] text-copper hover:text-copper-bright hover:underline"
        >
          <span>Open full-screen Function Atlas</span>
          <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <FunctionLedger reference={reference} />
    </div>
  )
}
