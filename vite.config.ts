import { defineConfig } from 'vite'
import { loadAtlas } from './scripts/atlas-data.mjs'

const atlasModule = 'virtual:atlas-data'

export default defineConfig({
  base: './',
  plugins: [{
    name: 'atlas-data',
    buildStart() {
      loadAtlas()
    },
    resolveId(id) {
      if (id === atlasModule) return `\0${atlasModule}`
    },
    load(id) {
      if (id === `\0${atlasModule}`) return `export default ${JSON.stringify(loadAtlas())}`
    },
    handleHotUpdate({ file, server }) {
      if (!/[/\\]data[/\\](?:volume-[^/\\]+[/\\])?[^/\\]+\.yaml$/.test(file)) return
      const module = server.moduleGraph.getModuleById(`\0${atlasModule}`)
      if (module) server.moduleGraph.invalidateModule(module)
      server.ws.send({ type: 'full-reload' })
    },
  }],
})
