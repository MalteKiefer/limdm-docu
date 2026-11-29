import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {usePluginData} from '@docusaurus/useGlobalData';
import useBaseUrl from '@docusaurus/useBaseUrl';
import sidebars from '@site/sidebars';
import icons from '@site/src/components/icons';
import About from './_home-about.md';

type Item = string | {type: string; id?: string; items?: Item[]; link?: {type: string; id?: string}; label?: string; customProps?: {icon: string; description: string}};
type DocsData = {versions: {docs: {id: string; path: string}[]}[]};

// every doc id below a sidebar item
function docIds(item: Item): string[] {
  if (typeof item === 'string') return [item];
  const own = item.link?.type === 'doc' && item.link.id ? [item.link.id] : [];
  return [...own, ...(item.items ?? []).flatMap(docIds)];
}

function Icon({name}: {name: string}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={icons[name]} />
    </svg>
  );
}

// The navbar search of @easyops-cn/docusaurus-search-local does the work; the big box
// only puts the cursor there.
function openSearch() {
  const input = document.querySelector<HTMLInputElement>('.navbar__search-input');
  if (!input) return;
  input.scrollIntoView({block: 'nearest'});
  input.focus();
}

export default function Home(): ReactNode {
  const docs = (usePluginData('docusaurus-plugin-content-docs') as DocsData).versions[0].docs;
  const pathOf = (id: string) => docs.find((d) => d.id === id)?.path ?? '/';
  const collections = (sidebars.docs as Item[]).filter((i): i is Exclude<Item, string> => typeof i !== 'string');
  const logo = useBaseUrl('/assets/logo.svg');

  return (
    <Layout description="Guides, concepts and the full reference for managing Linux devices with LiMDM.">
      <header className="hc-band">
        <img className="hc-band__logo" src={logo} alt="" width={56} height={56} />
        <h1 className="hc-band__title">What are you looking for?</h1>
        <p className="hc-band__sub">Guides, concepts and the full reference for managing Linux devices with LiMDM.</p>
        <button type="button" className="hc-search" onClick={openSearch}>
          <Icon name="magnify" />
          <span>Search the documentation</span>
          <kbd>Ctrl K</kbd>
        </button>
      </header>
      <main className="hc-home">
        <h2 className="hc-heading">Collections</h2>
        <ul className="hc-cards">
          {collections.map((c) => {
            const ids = docIds(c);
            const landing = c.link?.id ?? ids[0];
            // the collection's own index page is not an article
            const count = new Set(ids.filter((id) => id !== c.link?.id || !id.endsWith('index'))).size;
            return (
              <li key={c.label}>
                <Link className="hc-card" to={pathOf(landing)}>
                  <span className="hc-icon">
                    <Icon name={c.customProps!.icon} />
                  </span>
                  <span className="hc-card__body">
                    <span className="hc-card__title">{c.label}</span>
                    <span className="hc-card__desc">{c.customProps!.description}</span>
                    <span className="hc-meta">
                      {count} article{count === 1 ? '' : 's'}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <article className="markdown hc-about">
          <About />
        </article>
      </main>
    </Layout>
  );
}
