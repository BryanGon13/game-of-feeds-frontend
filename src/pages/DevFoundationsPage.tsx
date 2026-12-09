/**
 * Development-only page that shows every design token,
 * so it can be compared side by side with the Figma "Foundations" board.
 */

const colors = [
  ['base', 'bg-base'],
  ['surface', 'bg-surface'],
  ['elevated', 'bg-elevated'],
  ['border-subtle', 'bg-border-subtle'],
  ['fg', 'bg-fg'],
  ['fg-secondary', 'bg-fg-secondary'],
  ['fg-muted', 'bg-fg-muted'],
  ['on-accent', 'bg-on-accent'],
  ['ember', 'bg-ember'],
  ['gold', 'bg-gold'],
] as const

const houses = [
  ['stark', 'bg-stark'],
  ['lannister', 'bg-lannister'],
  ['targaryen', 'bg-targaryen'],
  ['baratheon', 'bg-baratheon'],
  ['greyjoy', 'bg-greyjoy'],
  ['tyrell', 'bg-tyrell'],
  ['martell', 'bg-martell'],
] as const

const textStyles = [
  ['Display/XL', 'text-display-xl'],
  ['Heading/H1', 'text-h1'],
  ['Heading/H2', 'text-h2'],
  ['Heading/H3', 'text-h3'],
  ['Body/Regular', 'text-body'],
  ['Body/Medium', 'text-body-medium'],
  ['Label/Small', 'text-label'],
  ['Caption', 'text-caption'],
] as const

function Swatch({ name, className }: { name: string; className: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className={`h-18 w-28 rounded-xl border border-border-subtle ${className}`} />
      <span className="text-label">{name}</span>
    </div>
  )
}

export default function DevFoundationsPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 p-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-display-xl">Game of Feeds — Foundations</h1>
        <p className="text-body text-fg-secondary">
          Dark, cinematic, fan-made Game of Thrones theme. Ember → gold accent, Cinzel headings,
          Inter body.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2">Colours</h2>
        <div className="flex flex-wrap gap-4">
          {colors.map(([name, className]) => (
            <Swatch key={name} name={name} className={className} />
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          {houses.map(([name, className]) => (
            <Swatch key={name} name={name} className={className} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-h2">Text styles</h2>
        {textStyles.map(([name, className]) => (
          <p key={name} className={className}>
            {name} — Winter is coming
          </p>
        ))}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-h2">Effects</h2>
        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            className="rounded-xl bg-ember-gold px-5 py-3 text-body-medium text-on-accent shadow-[0_6px_20px_rgb(226_98_43/0.35)]"
          >
            Primary button
          </button>
          <div className="relative h-40 w-72 overflow-hidden rounded-panel bg-linear-to-b from-[#c4622d] to-[#28140c]">
            <div className="glass absolute inset-x-3 bottom-3 rounded-2xl p-4">
              <p className="text-h2">Glass panel</p>
              <p className="text-caption text-fg-secondary">Frosted, blurred background</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
