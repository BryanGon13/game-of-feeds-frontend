/** Temporary page body until the page's own ticket builds it */
export function PagePlaceholder({ title, ticket }: { title: string; ticket: string }) {
  return (
    <section className="flex flex-col gap-2">
      <h1 className="text-h1">{title}</h1>
      <p className="text-body text-fg-muted">Coming in: {ticket}</p>
    </section>
  )
}
