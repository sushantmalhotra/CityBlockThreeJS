import { defineConfig } from 'vite'

// Puts the built JavaScript and CSS inside dist/index.html, so that
// file can be opened by double-clicking it (no server needed).
function singleFile() {
  return {
    name: 'single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const html = bundle['index.html']
      for (const [name, file] of Object.entries(bundle)) {
        if (name.endsWith('.js')) {
          const code = file.code.replace(/<\/script/gi, '<\\/script')
          html.source = html.source.replace(
            new RegExp(`<script[^>]*src="[^"]*${name}"[^>]*></script>`),
            () => `<script type="module">${code}</script>`,
          )
          delete bundle[name]
        } else if (name.endsWith('.css')) {
          html.source = html.source.replace(
            new RegExp(`<link[^>]*href="[^"]*${name}"[^>]*>`),
            () => `<style>${file.source}</style>`,
          )
          delete bundle[name]
        }
      }
    },
  }
}

// "npm run build" makes one file to double-click.
// "npm run build:web" makes separate files, which load faster from a website.
export default defineConfig(({ mode }) => mode === 'web' ? { base: './', build: { outDir: 'dist-web', assetsInlineLimit: 0, chunkSizeWarningLimit: 20_000 } } : {
  base: './', // use relative paths
  plugins: [singleFile()],
  build: {
    assetsInlineLimit: 100_000_000, // put the 3D models inside the file too
    chunkSizeWarningLimit: 20_000,
  },
})
