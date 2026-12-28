import Icon from './Icon';

export default function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="landing-page">
      <header className="landing-header">
        <a className="brand landing-brand" href="#home" aria-label="BigO-Check home">
          <span className="brand-mark"><Icon name="brand" size={25} /></span>
          <span className="brand-copy"><strong>BigO<span>·</span>Check</strong><small>ALGORITHM INTELLIGENCE</small></span>
        </a>
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#capabilities">Capabilities</a>
          <a href="#workflow">How it works</a>
        </nav>
        <button className="landing-nav-cta" type="button" onClick={onStart}>
          Open workspace <Icon name="arrow" size={15} />
        </button>
      </header>

      <main id="home" className="landing-main">
        <div className="landing-art" aria-hidden="true">
          <svg className="algorithm-graph" viewBox="0 0 960 600" fill="none">
            <path d="M480 88 284 205m196-117 196 117M284 205 156 338m128-133 144 133m144-133 144 133m-144-133L404 338m-248 0 90 132m166-132 92 132m88-132-90 132m234-132-92 132" />
            <path className="graph-path-highlight" d="M480 88 284 205l144 133 92 132" />
            <circle cx="480" cy="88" r="13" /><circle cx="284" cy="205" r="11" /><circle cx="676" cy="205" r="11" />
            <circle cx="156" cy="338" r="9" /><circle cx="428" cy="338" r="10" /><circle cx="572" cy="338" r="10" /><circle cx="820" cy="338" r="9" />
            <circle cx="246" cy="470" r="8" /><circle cx="428" cy="470" r="9" /><circle cx="572" cy="470" r="9" /><circle cx="728" cy="470" r="8" />
            <circle className="graph-core" cx="480" cy="88" r="4" /><circle className="graph-core" cx="428" cy="338" r="3" /><circle className="graph-core" cx="572" cy="470" r="3" />
          </svg>
          <span className="code-float code-float-one">O(n log n)</span>
          <span className="code-float code-float-two">if (found) return result;</span>
          <span className="code-float code-float-three">map&lt;value, index&gt;</span>
          <span className="graph-orbit orbit-one" />
          <span className="graph-orbit orbit-two" />
        </div>

        <section className="hero-section" aria-labelledby="hero-title">
          <p className="hero-kicker"><span className="hero-kicker-line" /> A CLEARER WAY TO THINK THROUGH CODE</p>
          <h1 id="hero-title">Think better.<br /><span>Code smarter.</span></h1>
          <p className="hero-description">Analyze your logic, discover better solutions, and understand the algorithms behind your code.</p>
          <button className="hero-cta" type="button" onClick={onStart}>
            <span>Write / analyze code</span><Icon name="arrow" size={18} />
          </button>
          <div className="hero-footnote"><span><i /> Server-side AI analysis</span><span className="hero-footnote-divider" /><span>C++ + Python + Java</span><span className="hero-footnote-divider" /><span>Provider key stays server-side</span></div>
        </section>

        <section id="capabilities" className="landing-capabilities" aria-label="Platform capabilities">
          <div className="capabilities-heading"><span>BUILT FOR THE WAY YOU LEARN</span><span className="capabilities-rule" /></div>
          <div className="capability-list">
            <span><Icon name="bug" size={15} /> Spot edge cases</span>
            <span><Icon name="solutions" size={15} /> Compare approaches</span>
            <span><Icon name="complexity" size={15} /> Explain complexity</span>
            <span><Icon name="flow" size={15} /> Visualize logic</span>
          </div>
        </section>

        <div id="workflow" className="landing-workflow">
          <span className="workflow-index">01</span><span>Bring your code</span><i />
          <span className="workflow-index">02</span><span>Explore the reasoning</span><i />
          <span className="workflow-index">03</span><span>Leave with a better solution</span>
        </div>
      </main>
      <footer className="landing-footer">
        <span>BigO·Check</span><span>Thoughtful code review, one idea at a time.</span><span>ALGORITHM INTELLIGENCE</span>
      </footer>
    </div>
  );
}
