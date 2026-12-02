/** Text with `inline code` spans, as written in guides. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <code key={i} className="break-words rounded-[3px] bg-mask-sunken px-1 py-px font-mono text-[0.88em] text-copper-bright">
            {p}
          </code>
        ) : (
          p
        ),
      )}
    </>
  )
}
