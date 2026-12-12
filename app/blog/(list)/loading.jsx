export default function BlogLoading() {
  return (
    <section className="rr-hero" aria-busy="true">
      <div className="shell relative">
        <p className="rr-eyebrow">The blog</p>
        <h1 className="mt-4 font-display text-hero text-fg">
          The <span className="rr-em">reading</span> room
        </h1>
        <p role="status" className="mt-5 text-body-lg text-muted">
          Loading articles…
        </p>
        <div className="rr-skel" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <span />
              <div>
                <i />
                <i />
                <i />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
