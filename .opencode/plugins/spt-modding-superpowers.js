// spt-modding-superpowers - OpenCode V2 plugin entrypoint
//
// Wires three things:
//   1. bundled MCP servers (mo2 / spt / tarkov) into the host MCP catalog
//   2. the per-session bootstrap text into the first admitted prompt
//   3. a runtime-layout health check at load time
//
// Skills are no longer registered here: OpenCode V2 discovers project skills
// through the `skills` array in opencode.json (see the repository root).
//
// Ported from the V1 `config` + `experimental.chat.messages.transform` hooks to
// the V2 plugin definition (`{ id, setup(ctx) }`) and domain transforms.

import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// .opencode/plugins/<file>.js lives two dirs below the plugin root
const PLUGIN_ROOT = path.resolve(__dirname, '..', '..');

const SKILLS_DIR = path.join(PLUGIN_ROOT, 'skills');
const MO2_MCP_ENTRY = path.join(PLUGIN_ROOT, 'tools', 'mo2-mcp', 'dist', 'index.js');
const SPT_MCP_ENTRY = path.join(PLUGIN_ROOT, 'tools', 'spt-mcp', 'dist', 'index.js');
const TARKOV_MCP_ENTRY = path.join(
  PLUGIN_ROOT,
  'tools',
  'tarkov-runtime-mcp',
  'dist',
  'index.js',
);
const BOOTSTRAP_SKILL = path.join(SKILLS_DIR, 'using-spt-modding-superpowers', 'SKILL.md');

const PLUGIN_ID = 'spt-modding-superpowers';

// Sentinel used to detect an already-injected bootstrap so a session replayed
// or resumed in the same process does not receive it twice.
const BOOTSTRAP_MARKER = 'EXTREMELY_IMPORTANT_SPT_MODDING_SUPERPOWERS';

function readBootstrap() {
  try {
    return fs.readFileSync(BOOTSTRAP_SKILL, 'utf8');
  } catch {
    // Bootstrap skill not present yet; prompt injection is a no-op.
    return null;
  }
}

async function checkRuntimeLayout() {
  try {
    const layoutModule = await import('../../shared/runtime-layout.mjs').catch(() => null);
    if (!layoutModule) {
      console.error('[spt-modding-superpowers] runtime-layout 模块缺失，跳过健康检查');
      return;
    }
    const layout = layoutModule.resolveRuntimeLayout(PLUGIN_ROOT);
    if (layout.warnings.length > 0) {
      console.error(layoutModule.formatLayoutWarnings(layout));
    }
  } catch (err) {
    console.error(`[spt-modding-superpowers] 运行时布局检查失败：${err?.message ?? err}`);
  }
}

/** V2 local MCP config: `disabled` replaces V1 `enabled`, timeouts split by purpose. */
function mcpServers() {
  return {
    mo2: {
      type: 'local',
      command: ['node', MO2_MCP_ENTRY],
      environment: {},
      timeout: { startup: 15000, catalog: 60000, execution: 240000 },
    },
    spt: {
      type: 'local',
      command: ['node', SPT_MCP_ENTRY],
      environment: {},
      timeout: { startup: 15000, catalog: 60000, execution: 60000 },
    },
    tarkov: {
      type: 'local',
      command: ['node', TARKOV_MCP_ENTRY],
      environment: {},
      timeout: { startup: 15000, catalog: 60000, execution: 360000 },
    },
  };
}

export default {
  id: PLUGIN_ID,

  async setup(ctx) {
    const bootstrap = readBootstrap();
    await checkRuntimeLayout();

    // MCP servers: set only when the host has no user entry of that name, so
    // an explicit opencode.json entry keeps ownership of its key.
    await ctx.mcp.transform((editor) => {
      for (const [name, config] of Object.entries(mcpServers())) {
        if (!editor.get(name)) editor.set(name, config);
      }
    });

    // Bootstrap: V2's `prompt` hook runs before durable admission, so the
    // injected text is stored once with the first user message instead of
    // being re-sent on every request. `context` would be request-scoped.
    if (bootstrap) {
      const injectedSessions = new Set();
      await ctx.session.hook('prompt', (event) => {
        const sessionID = String(event.sessionID);
        if (injectedSessions.has(sessionID)) return;
        const prompt = event.prompt;
        if (!prompt || typeof prompt.text !== 'string') return;
        injectedSessions.add(sessionID);
        if (prompt.text.includes(BOOTSTRAP_MARKER)) return;
        prompt.text = `${bootstrap}\n\n${prompt.text}`;
      });
    }
  },
};
