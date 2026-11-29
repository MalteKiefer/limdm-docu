import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// Everything is served from the site itself: no CDN, no web fonts from third parties, no
// analytics, local search. scripts/check-privacy.py checks the build.
const config: Config = {
  title: 'LiMDM documentation',
  tagline: 'Declarative device management for Linux clients',
  favicon: 'assets/favicon.svg',
  url: 'https://docs.limdm.com',
  baseUrl: '/',
  trailingSlash: true,
  organizationName: 'MalteKiefer',
  projectName: 'limdm-docu',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',
  onDuplicateRoutes: 'throw',
  markdown: {
    format: 'detect',
    hooks: {onBrokenMarkdownLinks: 'throw', onBrokenMarkdownImages: 'throw'},
  },

  i18n: {defaultLocale: 'en', locales: ['en']},

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/MalteKiefer/limdm-docu/edit/main/',
        },
        blog: false,
        theme: {customCss: './src/css/custom.css'},
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['en'],
        indexBlog: false,
        docsRouteBasePath: '/',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        searchBarShortcutHint: true,
      },
    ],
  ],

  themeConfig: {
    image: 'assets/logo.svg',
    colorMode: {respectPrefersColorScheme: true},
    docs: {sidebar: {hideable: true, autoCollapseCategories: true}},
    navbar: {
      title: 'LiMDM',
      logo: {alt: 'LiMDM', src: 'assets/logo.svg', width: 28, height: 28},
      items: [
        {type: 'docSidebar', sidebarId: 'docs', label: 'Docs', position: 'left'},
        {to: '/api/reference/', label: 'API reference', position: 'left'},
        {to: '/changelog/', label: 'Changelog', position: 'left'},
        {href: 'https://github.com/MalteKiefer/limdm', label: 'GitHub', position: 'right'},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {label: 'Getting started', to: '/getting-started/'},
            {label: 'Library reference', to: '/library/'},
            {label: 'API reference', to: '/api/reference/'},
          ],
        },
        {
          title: 'Project',
          items: [
            {label: 'Changelog', to: '/changelog/'},
            {label: 'Report a vulnerability', to: '/security/reporting/'},
            {label: 'GitHub', href: 'https://github.com/MalteKiefer/limdm'},
          ],
        },
      ],
      copyright: `LiMDM is MIT licensed. Copyright © ${new Date().getFullYear()} Malte Kiefer.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'yaml', 'ini', 'toml', 'diff', 'nginx', 'sql'],
    },
    tableOfContents: {minHeadingLevel: 2, maxHeadingLevel: 3},
  } satisfies Preset.ThemeConfig,
};

export default config;
