'use client'

export default function ErrorPage() {
  return (
    <main className="page py-32">
      <h1 className="max-w-[14ch] text-[clamp(44px,8vw,104px)] leading-[0.95] font-medium tracking-[-0.055em]">
        The needle skipped.
      </h1>
      <p className="mt-6 text-lg text-muted">
        Something went wrong on our side. Nothing you saved is lost.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-10 h-12 rounded-full bg-ink px-7 font-medium text-white hover:bg-accent"
      >
        Try again
      </button>
    </main>
  )
}
