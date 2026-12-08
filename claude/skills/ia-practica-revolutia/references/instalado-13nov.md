# Instalado el 13-nov-2026

Origen de cada skill y herramienta añadida a raíz de los reels. Para actualizar una: volver a clonar el repo, revisar el diff (sobre todo scripts y hooks) y copiar la carpeta de la skill encima.

| Repo | Commit | Licencia | Skills |
|---|---|---|---|
| emilkowalski/skills | f7ce8c0 | MIT | animate-expo, animate, animation-performance, animation-vocabulary, apple-design, ask-sonner, break-ui, choreograph, emil-design-eng, find-animation-opportunities, gestures, improve-animations, learn-taste, mobile-native, pick-ui-library, prototype, remove-animations, review-animations, write-swift |
| obra/superpowers | 22f0b46 | MIT | brainstorming, diagnosing-superpowers, dispatching-parallel-agents, executing-plans, finishing-a-development-branch, receiving-code-review, requesting-code-review, subagent-driven-development, systematic-debugging, test-driven-development, using-git-worktrees, using-superpowers, verification-before-completion, writing-plans, writing-skills |
| vercel-labs/agent-skills | 1a2c79d | sin-licencia | react-best-practices, web-design-guidelines, composition-patterns, react-view-transitions, react-native-skills, writing-guidelines |
| nidhinjs/prompt-master | 49b3a72 | MIT | prompt-master |
| blader/humanizer | b48c832 | MIT | humanizer |
| VoltAgent/awesome-design-md | fcc7028 | MIT | design-md-marcas |
| microsoft/markitdown | uv-tool | MIT | markitdown |
| github/spec-kit | uv-tool | MIT | spec-kit |

## Cambios locales sobre el original

- `brainstorming` (superpowers): descripción reescrita para que solo salte cuando se pide; la original obligaba a usarla antes de cualquier trabajo creativo.
- Quitadas `using-superpowers` y `diagnosing-superpowers`: la primera forzaba usar skills en cada conversación y la segunda solo sirve con el plugin.
- De vercel-labs/agent-skills no se copiaron `deploy-to-vercel`, `vercel-cli-with-tokens` ni `vercel-optimize` (no usamos Vercel y manejan tokens). Ese repo no declara licencia: sus skills van solo a la capa privada del cerebro, no al GitHub público.
- `design-md-marcas`: skill nuestra hecha con los 84 DESIGN.md de VoltAgent/awesome-design-md.

## Descartado

- Plugin `obra/superpowers` completo (hook de SessionStart en todas las sesiones).
- `garrytan/gstack` (120 MB, ~2.900 scripts, reconfigura Claude).
- `VoltAgent/awesome-claude-code-subagents` (100+ agentes más sobre los 150 que ya hay; inflan el contexto).
- `thedotmack/claude-mem` (duplica la memoria y añade hooks).
- `czlonkowski/n8n-mcp` (no usamos n8n; la automatización va por GHL y el OS). Si algún cliente usa n8n, es el primero que instalar.
- `microsoft/playwright-mcp` (lo cubren Claude in Chrome y webapp-testing).
- `firecrawl` (necesita clave de pago; ya está seo-firecrawl), `ScrapeGraphAI` y Agent-Reach (scraping de redes contra sus términos).
- `x1xhlol/system-prompts-and-models-of-ai-tools` (prompts filtrados, GPL, zona gris).
- `harry0703/MoneyPrinterTurbo` (vídeos de stock con voz sintética: choca con la regla de motion 3D y corte limpio, nunca UGC genérico).

## 4-dic-2026: skills de SEO de la lista de Claura (claura-ai.com, agencia que vende SEO; la lista promociona una suya)
Revisadas antes de instalar: solo Markdown, sin scripts ni hooks. Copia de lo reemplazado en ~/.claude/skills-backups/2026-12-04-seo/.
- Nuevas: `keyword-research` (OpenClaudia, 757★; necesita SEMRUSH_API_KEY, sin clave no hace nada), `web-seo-checklist` (Claura, 0★; 107 controles de SEO/AEO, pensada para Next.js; menciona su MCP de pago, opcional), `aeo-operator-2026` e `international-aeo-strategist` (repo de Profound, 3★; datos de sus propios estudios, grado C).
- Actualizadas (Corey Haines, marketingskills): `ai-seo` 1.2.0 → 2.12.7, `site-architecture` 1.1.0 → 2.1.3, `schema-markup` 1.1.0 → `schema` 2.0.5 (renombrada upstream; quitado el enlace viejo para que no se disparen las dos).
- Ya estaban y no se tocan: `seo-audit`, `seo-sxo`, `seo-local` (plugin Claude SEO de AgriciDaniel, 2.2.0).

## 5-dic-2026
- `seo-agentic` (claude-seo v2.7.1, MIT, AgriciDaniel): copiada SOLO la carpeta de la skill + 8 scripts a ~/.claude/skills/seo-agentic, rutas cambiadas a `python3 ~/.claude/skills/seo-agentic/scripts/…`. Sin hooks, sin plugin, sin tocar settings.json ni las otras seo-*. Actualización completa de claude-seo 2.2.0→2.7.1 APLAZADA (pisa el enlace seo-audit y las descripciones de agents/seo-*.md). Informe: ~/Claude/deliverables/skills-seo-nuevas-5dic/INFORME.md.
