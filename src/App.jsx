import { useEffect, useMemo, useRef, useState } from 'react';
import { sections } from './content/sections.js';

const pathways = [
  {
    level: 'LEVEL 1',
    title: 'Curious',
    description: 'What counts as research? Is it for us?',
    action: 'Start here',
    section: 0,
    symbol: '01',
  },
  {
    level: 'LEVEL 2',
    title: 'Got an idea',
    description: 'We have a question and want to explore it.',
    action: 'Shape your question',
    section: 1,
    symbol: '02',
  },
  {
    level: 'LEVEL 3',
    title: 'Ready to partner',
    description: 'We want to connect with researchers.',
    action: 'Find partners',
    section: 3,
    symbol: '03',
  },
  {
    level: 'LEVEL 4',
    title: 'Ready to share',
    description: 'We have results and want to tell the world and make changes.',
    action: 'Share your results',
    section: 4,
    symbol: '04',
  },
  {
    level: 'LOOK IT UP',
    title: 'Research word bank',
    description: 'Look up terms like “clinician” or “dissemination”.',
    action: 'Enter word bank',
    section: 5,
    symbol: 'Aa',
  },
];

function Arrow({ direction = 'right' }) {
  return (
    <svg
      aria-hidden="true"
      className={`arrow arrow-${direction}`}
      viewBox="0 0 24 24"
      fill="none"
    >
      <path d="M4.5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

function Brand({ onClick }) {
  return (
    <button className="brand" type="button" onClick={onClick} aria-label="Toolkit home">
      <span className="brand-mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="brand-name">
        <strong>COMMUNITY</strong>
        <span>RESEARCH TOOLKIT</span>
      </span>
    </button>
  );
}

function renderInline(text) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    return (
      <a className="inline-link" key={i} href={link[2]} target="_blank" rel="noreferrer">
        {link[1]}
      </a>
    );
  });
}

function renderContentBlock(block, index) {
  const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
  const image = lines.length === 1 && lines[0].match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (image) {
    return (
      <a key={index} href={image[2]} target="_blank" rel="noreferrer">
        <img className="content-image" src={image[2]} alt={image[1]} />
      </a>
    );
  }
  if (lines.every((line) => line.startsWith('|'))) {
    const rows = lines.map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
    const tableRows = rows.filter((row) => !row.every((cell) => /^[-:]+$/.test(cell)));
    const [header, ...body] = tableRows;
    return (
      <div className="table-scroll" key={index} tabIndex="0" role="region" aria-label="Accessible media format suggestions">
        <table>
          <thead>
            <tr>{header.map((cell) => <th key={cell}>{cell}</th>)}</tr>
          </thead>
          <tbody>
            {body.map((row, rowIndex) => (
              <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}>{renderInline(cell)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (lines.every((line) => line.startsWith('#'))) {
    const level = Math.min(lines[0].match(/^#+/)[0].length, 3);
    const Heading = `h${level}`;
    const title = lines[0].replace(/^#+\s*/, '');
    return <Heading key={index} className="content-heading">{title}</Heading>;
  }

  if (lines.every((line) => /^[-*]\s/.test(line))) {
    return (
      <ul className="content-list" key={index}>
        {lines.map((line, lineIndex) => <li key={lineIndex}>{renderInline(line.replace(/^[-*]\s+/, ''))}</li>)}
      </ul>
    );
  }

  if (lines.every((line) => /^\d+\.\s/.test(line))) {
    return (
      <ol className="content-list" key={index}>
        {lines.map((line, lineIndex) => <li key={lineIndex}>{renderInline(line.replace(/^\d+\.\s+/, ''))}</li>)}
      </ol>
    );
  }

  return <p key={index}>{renderInline(lines.join(' '))}</p>;
}

function ContentBlocks({ content, collapsibleSections = false }) {
  const blocks = content.trim().split(/\n\s*\n/);
  const interactiveTitles = new Set([
    'poster presentations',
    'oral presentations',
    'journal articles',
    'community forums and events',
    'accessible and creative media',
  ]);
  const rendered = [];

  for (let index = 0; index < blocks.length; index += 1) {
    const heading = blocks[index].match(/^##\s+(.+)/);
    if (collapsibleSections && heading && interactiveTitles.has(heading[1].toLocaleLowerCase())) {
      let end = index + 1;
      while (end < blocks.length && !/^##\s+/.test(blocks[end])) end += 1;
      rendered.push(
        <details className="share-method" key={heading[1]}>
          <summary>
            {heading[1]}
            <span className="share-method-toggle" aria-hidden="true">+</span>
          </summary>
          <div className="share-method-content">
            {blocks.slice(index + 1, end).map((block, blockIndex) => renderContentBlock(block, blockIndex))}
          </div>
        </details>,
      );
      index = end - 1;
      continue;
    }
    rendered.push(renderContentBlock(blocks[index], index));
  }

  return rendered;
}

function WordBank({ categories }) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const visibleCategories = useMemo(
    () => categories
      .map((category) => ({
        ...category,
        terms: category.terms.filter(([name, definition]) =>
          `${name} ${definition} ${category.category}`.toLocaleLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((category) => category.terms.length > 0),
    [categories, normalizedQuery],
  );
  const resultCount = visibleCategories.reduce((total, category) => total + category.terms.length, 0);

  return (
    <div className="word-bank">
      <label className="search-label" htmlFor="word-search">Find a word or phrase</label>
      <div className="search-control">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <circle cx="10.8" cy="10.8" r="6.8" />
          <path d="m16 16 4.5 4.5" />
        </svg>
        <input
          id="word-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Try “clinician” or “dissemination”"
          autoComplete="off"
        />
        {query && (
          <button type="button" className="clear-search" onClick={() => setQuery('')}>
            Clear
          </button>
        )}
      </div>
      <p className="result-count" aria-live="polite">
        {normalizedQuery
          ? `${resultCount} ${resultCount === 1 ? 'definition' : 'definitions'} found`
          : 'Browse all research terms'}
      </p>
      {visibleCategories.length > 0 ? (
        <div className="term-groups">
          {visibleCategories.map((category) => (
            <section className="term-group" key={category.category}>
              <h3>{category.category}</h3>
              <div className="term-list">
                {category.terms.map(([name, definition]) => (
                  <details className="term" key={name}>
                    <summary>
                      <span>{name}</span>
                      <span className="term-toggle" aria-hidden="true">+</span>
                    </summary>
                    <p>{definition}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="no-results">
          <strong>No matching terms yet.</strong>
          <p>Try a shorter search or another word.</p>
        </div>
      )}
    </div>
  );
}

function References({ references }) {
  return (
    <aside className="references">
      <div className="references-heading">
        <span className="references-kicker">GO FURTHER</span>
        <h2>Sources &amp; useful links</h2>
      </div>
      <ol>
        {references.map(([label, url]) => (
          <li key={label}>
            <a href={url} target="_blank" rel="noreferrer">
              {label}
              <span aria-hidden="true"> ↗</span>
            </a>
          </li>
        ))}
      </ol>
    </aside>
  );
}

function SectionPage({ section, onNavigate }) {

  return (
    <main className="section-page" id={section.id}>
      <section className="section-intro">
        <div className="section-intro-inner">
          <button className="back-link" type="button" onClick={() => onNavigate(null)}>
            <Arrow direction="left" /> Back to overview
          </button>
          <div className="section-kicker">
            <span>PATHWAY {section.number}</span>
            <span className="kicker-divider" />
            <span>{section.pathway}</span>
          </div>
          <h1>{section.title}</h1>
          {section.originalHeading && <p className="original-heading">{section.originalHeading}</p>}
          <p className="section-deck">{section.deck}</p>
        </div>
      </section>

      <div className={`section-layout ${section.wordBank ? 'section-layout-wordbank' : ''}`}>
        <article className="article-content">
          {section.wordBank ? (
            <>
              <div className="article-lead"><ContentBlocks content={section.content} /></div>
              <WordBank categories={section.terms} />
            </>
          ) : (
            <ContentBlocks content={section.content} collapsibleSections={section.id === 'section-5'} />
          )}
          {section.id === 'section-4' && (
            <a className="framework-card" href="/source-documents/GUIDING-PRINCIPLES-2025-26.pdf" download>
              <span className="framework-label">SOUTH YORKSHIRE · 2025–26</span>
              <strong>Working Together in Research: Guiding Principles</strong>
              <span>Open the full guide, including case studies, practical prompts and the maturity matrix.</span>
              <span className="framework-action">Download the full guide <Arrow /></span>
            </a>
          )}
          <References references={section.references} />
        </article>
        <aside className="section-aside" aria-label="Pathway navigation">
          <div className="aside-card">
            <span className="aside-label">YOUR PATHWAY</span>
            <p>Explore each step in whatever order works for you.</p>
            <ol>
              {sections.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={item.id === section.id ? 'active' : ''}
                    onClick={() => onNavigate(index)}
                    aria-current={item.id === section.id ? 'step' : undefined}
                  >
                    <span>{item.number}</span>{item.title}<Arrow />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="aside-note">
            <span className="note-mark">“</span>
            <p>Community knowledge and lived experience are essential to relevant, trusted research.</p>
            <span className="note-credit">A COMMUNITY-CENTRED APPROACH</span>
          </div>
        </aside>
      </div>

      <SectionPager section={section} onNavigate={onNavigate} />
    </main>
  );
}

function SectionPager({ section, onNavigate }) {
  const currentIndex = sections.findIndex((item) => item.id === section.id);
  const previous = sections[currentIndex - 1];
  const next = sections[currentIndex + 1];

  return (
    <nav className="section-pager" aria-label="Previous and next sections">
      {previous ? (
        <button type="button" onClick={() => onNavigate(currentIndex - 1)}>
          <span><Arrow direction="left" /> Previous step</span>
          <strong>{previous.title}</strong>
        </button>
      ) : <span />}
      {next ? (
        <button type="button" className="pager-next" onClick={() => onNavigate(currentIndex + 1)}>
          <span>Next step <Arrow /></span>
          <strong>{next.title}</strong>
        </button>
      ) : (
        <button type="button" className="pager-next" onClick={() => onNavigate(null)}>
          <span>Finish the pathway <Arrow /></span>
          <strong>Back to overview</strong>
        </button>
      )}
    </nav>
  );
}

function HomePage({ onNavigate }) {
  return (
    <main>
      <section className="hero">
        <div className="hero-backdrop" aria-hidden="true">
          <span className="hero-orbit orbit-one" />
          <span className="hero-orbit orbit-two" />
          <span className="hero-orbit orbit-three" />
          <span className="hero-sun" />
        </div>
        <div className="hero-content">
          <p className="eyebrow"><span /> A PRACTICAL GUIDE FOR COMMUNITY ORGANISATIONS</p>
          <h1>Community Health<br />Research <em>Pathway</em><br />Toolkit</h1>
          <p className="hero-subtitle">Empowering local knowledge and lived experience to shape health services across South Yorkshire</p>
          <p className="hero-credit">Co-developed by Jaic Valloor, Lana Collins, Josh Ege, and DiverseCity Development Trust.</p>
          <button type="button" className="hero-cta" onClick={() => onNavigate(0)}>
            Explore the pathway <Arrow />
          </button>
        </div>
        <div className="hero-art-label" aria-hidden="true">
          <span>LOCAL KNOWLEDGE</span>
          <span className="art-line" />
          <span>SHARED IMPACT</span>
        </div>
        <div className="hero-bottom">
          <span>01 — 06</span>
          <span className="hero-bottom-line" />
          <span>YOUR RESEARCH JOURNEY STARTS HERE</span>
        </div>
      </section>

      <section className="pathway-section" aria-labelledby="pathway-title">
        <div className="section-heading">
          <p className="eyebrow eyebrow-dark"><span /> A PATHWAY THAT MEETS YOU WHERE YOU ARE</p>
          <h2 id="pathway-title">Where are you on your<br /><em>research journey?</em></h2>
          <p className="heading-note">Choose the box that fits best. You can follow the steps in order or jump straight to what you need.</p>
        </div>
        <div className="pathway-grid">
          {pathways.map((item) => (
            <button
              type="button"
              className="pathway-card"
              key={item.title}
              onClick={() => onNavigate(item.section)}
            >
              <span className="card-topline">
                <span>{item.level}</span>
                <span className="card-symbol">{item.symbol}</span>
              </span>
              <span className="card-title">{item.title}</span>
              <span className="card-description">{item.description}</span>
              <span className="card-action">{item.action}<Arrow /></span>
            </button>
          ))}
        </div>
        <div className="pathway-footnote">
          <span className="footnote-mark">i</span>
          <p>There is no single right way to do research. Start wherever feels useful and come back to this pathway whenever you need.</p>
        </div>
      </section>

      <section className="principle-strip">
        <div className="principle-inner">
          <div>
            <p className="eyebrow"><span /> RESEARCH WORKS BETTER TOGETHER</p>
            <h2>Local voices.<br /><em>Better research.</em></h2>
          </div>
          <p>Community knowledge, lived experience and research expertise all matter. This toolkit helps you find the next step that works for your organisation.</p>
          <button type="button" onClick={() => onNavigate(2)}>Meet the research community <Arrow /></button>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(() => {
    const match = window.location.hash.match(/^#section-(\d)$/);
    return match ? Number(match[1]) - 1 : null;
  });
  const [progress, setProgress] = useState(0);
  const pageRef = useRef(null);
  const section = activeIndex === null ? null : sections[activeIndex];

  const navigate = (index) => {
    const nextIndex = index === null ? null : Math.max(0, Math.min(sections.length - 1, index));
    const nextHash = nextIndex === null ? '' : `#${sections[nextIndex].id}`;
    window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    setActiveIndex(nextIndex);
    setProgress(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleHistory = () => {
      const match = window.location.hash.match(/^#section-(\d)$/);
      setActiveIndex(match ? Number(match[1]) - 1 : null);
      setProgress(0);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', handleHistory);
    return () => window.removeEventListener('popstate', handleHistory);
  }, []);

  useEffect(() => {
    if (!section) return undefined;
    const updateProgress = () => {
      const element = pageRef.current;
      if (!element) return;
      const start = element.getBoundingClientRect().top + window.scrollY;
      const range = Math.max(element.scrollHeight - window.innerHeight, 1);
      const percentage = Math.min(100, Math.max(0, ((window.scrollY - start) / range) * 100));
      setProgress(percentage);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [section]);

  return (
    <>
      {section && (
        <div
          className="reading-progress"
          role="progressbar"
          aria-label={`Reading progress through ${section.title}`}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={Math.round(progress)}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      )}
      <header className="site-header">
        <Brand onClick={() => navigate(null)} />
        <nav className="main-nav" aria-label="Main navigation">
          <button type="button" className={!section ? 'nav-active' : ''} onClick={() => navigate(null)}>Overview</button>
          <span className="nav-divider" aria-hidden="true" />
          {sections.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={section?.id === item.id ? 'nav-active' : ''}
              onClick={() => navigate(index)}
              aria-current={section?.id === item.id ? 'page' : undefined}
            >
              <span>{item.number}</span>{item.title}
            </button>
          ))}
        </nav>
        <button type="button" className="header-home" onClick={() => navigate(null)}>
          Toolkit overview <Arrow />
        </button>
      </header>
      {section ? (
        <div ref={pageRef}>
          <SectionPage section={section} onNavigate={navigate} />
        </div>
      ) : (
        <HomePage onNavigate={navigate} />
      )}
      <footer className="site-footer">
        <Brand onClick={() => navigate(null)} />
        <p>Co-developed by Jaic Valloor, Lana Collins, Josh Ege, and DiverseCity Development Trust.</p>
        <button type="button" onClick={() => navigate(null)}>Back to top ↑</button>
      </footer>
    </>
  );
}
