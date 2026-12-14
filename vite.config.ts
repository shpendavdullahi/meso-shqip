import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const VIRTUAL_AUDIO_ID = 'virtual:audio-manifest';
const RESOLVED_VIRTUAL_AUDIO_ID = '\0' + VIRTUAL_AUDIO_ID;

function scanPublicAudio(publicAudioDir: string): Record<string, string> {
  const map: Record<string, string> = {};
  if (!fs.existsSync(publicAudioDir)) return map;

  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (ext === '.mp3' || ext === '.m4a') {
          const rel = path.relative(publicAudioDir, fullPath).replace(/\\/g, '/');
          const audioId = rel.slice(0, -ext.length);
          // Prefer .mp3 if both .mp3 and .m4a exist
          if (!map[audioId] || ext === '.mp3') {
            map[audioId] = `audio/${rel}`;
          }
        }
      }
    }
  };

  walk(publicAudioDir);
  return map;
}

function audioManifestPlugin(): Plugin {
  let publicAudioDir = '';
  return {
    name: 'meso-shqip-audio-manifest',
    configResolved(config) {
      publicAudioDir = path.join(config.publicDir, 'audio');
    },
    resolveId(id) {
      if (id === VIRTUAL_AUDIO_ID) return RESOLVED_VIRTUAL_AUDIO_ID;
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_AUDIO_ID) {
        const manifest = scanPublicAudio(publicAudioDir);
        return `export default ${JSON.stringify(manifest)};`;
      }
      return null;
    },
    configureServer(server) {
      if (fs.existsSync(publicAudioDir)) {
        server.watcher.add(publicAudioDir);
      }
      const invalidate = (file: string) => {
        if (file.startsWith(publicAudioDir)) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_AUDIO_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
          }
        }
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? './' : '/',
  plugins: [react(), audioManifestPlugin()],
  server: {
    host: true,
    port: 5173,
  },
}));
