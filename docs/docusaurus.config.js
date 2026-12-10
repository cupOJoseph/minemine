module.exports = {
  title: 'MineMine Docs',
  tagline: 'A voxel world in progress',
  url: 'https://cupojoseph.github.io',
  baseUrl: '/minemine/docs/',
  organizationName: 'cupOJoseph',
  projectName: 'minemine',
  onBrokenLinks: 'throw',
  favicon: undefined,
  presets: [[
    'classic',
    {
      docs: { path: 'content', routeBasePath: '/', sidebarPath: './sidebars.js' },
      blog: false,
      theme: { customCss: './src/css/custom.css' }
    }
  ]],
  themeConfig: {
    colorMode: { defaultMode: 'dark', disableSwitch: false, respectPrefersColorScheme: false },
    navbar: {
      title: 'MineMine Docs',
      items: [
        { href: 'https://cupojoseph.github.io/minemine/', label: 'Home', position: 'right' },
        { href: 'https://cupojoseph.github.io/minemine/play/', label: 'Play now', position: 'right' }
      ]
    },
    footer: {
      style: 'dark',
      links: [{ title: 'Project', items: [
        { label: 'Source and roadmap', href: 'https://github.com/cupOJoseph/minemine' },
        { label: 'Luanti documentation', href: 'https://docs.luanti.org/' }
      ] }],
      copyright: 'MineMine is an independent Luanti project.'
    }
  }
};
