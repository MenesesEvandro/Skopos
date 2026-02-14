import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const docsDir = path.resolve(rootDir, 'docs');
const configPath = path.resolve(rootDir, 'skopos.config.js');
const distCssPath = path.resolve(rootDir, 'dist/skopos.min.css');
const runtimeFile = 'docs-runtime.js';

const cssVersion = (() => {
    try {
        return fs.statSync(distCssPath).mtimeMs.toString(36);
    } catch {
        return Date.now().toString(36);
    }
})();

function escapeHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeCode(value = '') {
    return String(value)
        .replace(/^\n+/, '')
        .replace(/\n+$/, '')
        .split('\n')
        .map((line) => line.replace(/\s+$/g, ''))
        .join('\n');
}

function toClassToken(value = '') {
    return String(value)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function toLabel(value = '') {
    const token = String(value);
    if (!token) return '';
    return token
        .split(/[-_\s]+/g)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function normalizePrefix(rawPrefix = '') {
    const clean = toClassToken(rawPrefix);
    return clean ? `${clean}-` : '';
}

function collectColors(config = {}) {
    const preferred = ['brand', 'secondary', 'success', 'warning', 'danger', 'info', 'neutral'];
    const set = new Set();

    Object.keys(config?.seeds || {}).forEach((key) => set.add(key));

    Object.values(config?.themes || {}).forEach((themeConfig) => {
        Object.keys(themeConfig?.seeds || {}).forEach((key) => set.add(key));
    });

    const rest = Array.from(set)
        .filter((key) => !preferred.includes(key))
        .sort((a, b) => a.localeCompare(b));

    const ordered = [...preferred.filter((key) => set.has(key)), ...rest];

    return ordered
        .map((raw) => ({ raw, token: toClassToken(raw), label: toLabel(raw) }))
        .filter((entry) => entry.token.length > 0);
}

function collectThemes(config = {}) {
    const names = ['default', ...Object.keys(config?.themes || {})]
        .map(toClassToken)
        .filter(Boolean);
    return Array.from(new Set(names));
}

function pickColor(colors, candidates, fallback = 'brand') {
    const available = new Set(colors.map((item) => item.token));
    const candidateList = Array.isArray(candidates) ? candidates : [candidates];

    for (const candidate of candidateList) {
        if (available.has(candidate)) return candidate;
    }

    if (available.has(fallback)) return fallback;
    return colors[0]?.token || fallback;
}

async function loadConfig() {
    try {
        const url = pathToFileURL(configPath).href;
        const mod = await import(`${url}?v=${Date.now()}`);
        return mod.default || {};
    } catch {
        return {};
    }
}

function renderLinks(pages, currentSlug, c) {
    return pages
        .map((page) => {
            const active =
                page.slug === currentSlug
                    ? ` class="${c('btn', 'bg-accent')}" aria-current="page"`
                    : ` class="${c('btn')}"`;
            return `<a href="./${page.slug}.html"${active}>${escapeHtml(page.nav)}</a>`;
        })
        .join('\n');
}

function renderList(items = []) {
    return items.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n');
}

function renderProps(rows = []) {
    return rows
        .map(
            (row) => `<tr>
  <th scope="row"><code>${escapeHtml(row.property)}</code></th>
  <td>${escapeHtml(row.when)}</td>
  <td>${escapeHtml(row.effect)}</td>
  <td><code>${escapeHtml(row.example)}</code></td>
</tr>`,
        )
        .join('\n');
}

function renderVariations(rows = []) {
    return rows
        .map((row) => {
            const code = normalizeCode(row.code || row.demo || '');
            return `<article class="doc-card">
  <header class="doc-card-head">
    <h3>${escapeHtml(row.title)}</h3>
    <p>${escapeHtml(row.description)}</p>
  </header>
  <div class="doc-stage">
${row.demo}
  </div>
  <pre class="doc-code"><code>${escapeHtml(code)}</code></pre>
</article>`;
        })
        .join('\n');
}

function colorMatrix(context, options = {}) {
    const { c, colors } = context;
    const limit = Number.isFinite(options.limit) ? options.limit : colors.length;
    const list = colors.slice(0, Math.max(1, limit));

    return `<div class="doc-color-grid">
${list
    .map(
        (item) => `<article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
  <strong>${escapeHtml(item.label)}</strong>
  <div class="${c('cluster')}">
    <span class="doc-pill ${c(`bg-${item.token}`)} ${c(`border-${item.token}`)}">.bg-${escapeHtml(item.token)}</span>
    <span class="doc-pill ${c(`text-${item.token}`)} ${c(`border-${item.token}`)}">.text-${escapeHtml(item.token)}</span>
    <span class="doc-pill ${c(`btn-${item.token}`)}">.btn-${escapeHtml(item.token)}</span>
  </div>
  <code>bg/text/border/btn/intent + ${escapeHtml(item.token)}</code>
</article>`,
    )
    .join('\n')}
</div>`;
}

function createPages(context) {
    const { c, colors, themes, tokens } = context;
    const { primary, secondary, success, warning, danger, info, neutral, altTheme } = tokens;

    return [
        {
            slug: 'index',
            nav: 'Início',
            title: 'Skopos CORE',
            category: 'Guia',
            summary:
                'Documentação oficial do CORE semântico: apenas o necessário para construir interfaces completas com intents, roles, layout, motion, atmosphere e themes.',
            functionalDemo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'atmosphere-aurora')}">
  <header class="${c('spread')}">
    <h2>Semântica por padrão</h2>
    <span class="doc-pill ${c(`btn-${secondary}`)}">tema ativo</span>
  </header>
  <p class="${c('text-content-muted')}">Padrões nativos, token-driven e orientados por intenção.</p>
  <div class="${c('cluster')}">
    <button class="${c('btn', 'bg-accent')}" type="button">Ação principal</button>
    <button class="${c('btn', `btn-${secondary}`)}" type="button">Ação secundária</button>
    <button class="${c('btn', `btn-${danger}`)}" type="button">Ação crítica</button>
  </div>
  <label class="${c('stack', 'stack-tight')}">
    <span class="${c('text-content-muted')}">Tema da página</span>
    <select class="${c('field')}" data-doc-theme-select>
${themes.map((theme) => `      <option value="${theme}">${toLabel(theme)}</option>`).join('\n')}
    </select>
  </label>
</section>`,
            functionalCode: `<button class="${c('btn', 'bg-accent')}" type="button">Ação principal</button>
<button class="${c('btn', `btn-${secondary}`)}" type="button">Ação secundária</button>
<select class="${c('field')}" data-doc-theme-select>...</select>`,
            variations: [
                {
                    title: 'Pilares do CORE',
                    description: 'As seis frentes que sustentam toda composição semântica.',
                    demo: `<div class="doc-color-grid">
  <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h4>Intents</h4>
    <p class="${c('text-content-muted')}">Cor e contraste por propósito.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h4>Roles</h4>
    <p class="${c('text-content-muted')}">Comportamento de botão, campo, superfície e feedback.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h4>Layout</h4>
    <p class="${c('text-content-muted')}">Stack, cluster, spread e centered.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h4>Motion</h4>
    <p class="${c('text-content-muted')}">Animações semânticas com reduce-motion.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h4>Atmosphere</h4>
    <p class="${c('text-content-muted')}">Contexto visual em camadas.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h4>Themes</h4>
    <p class="${c('text-content-muted')}">Escopo por atributo ou classe.</p>
  </article>
</div>`,
                },
                {
                    title: 'Seeds disponíveis',
                    description: 'Classes de cor e aliases gerados automaticamente a partir do config.',
                    demo: colorMatrix(context, { limit: 6 }),
                },
                {
                    title: 'Composição rápida',
                    description: 'Estrutura mínima para um bloco real de interface.',
                    demo: `<article class="${c('surface', 'bg-surface-elevated', 'border-stroke-dim', 'stack')}">
  <header class="${c('spread')}">
    <h3>Relatório semanal</h3>
    <span class="doc-pill ${c(`feedback-${success}`)}">Atualizado</span>
  </header>
  <p class="${c('text-content-muted')}">Use roles + intents sem criar classes ad-hoc.</p>
  <div class="${c('cluster')}">
    <button class="${c('btn', 'bg-accent')}" type="button">Publicar</button>
    <button class="${c('btn')}" type="button">Salvar rascunho</button>
  </div>
</article>`,
                },
            ],
            properties: [
                {
                    property: '.bg-* / .text-* / .border-*',
                    when: 'Aplicar intenção visual por token.',
                    effect: 'Plano, conteúdo e contorno sincronizados.',
                    example: `class="${c(`bg-${primary}`, `text-on-${primary}`, `border-${primary}`)}"`,
                },
                {
                    property: '.btn / .field / .surface / .layer / .feedback',
                    when: 'Definir o papel semântico do elemento.',
                    effect: 'Comportamento base e estados nativos consistentes.',
                    example: `class="${c('btn')}"`,
                },
                {
                    property: '.intent-{seed} / .btn-{seed} / .field-{seed}',
                    when: 'Aplicar variação de cor por contexto ou role.',
                    effect: 'Mesma semântica de token em qualquer componente.',
                    example: `class="${c(`intent-${secondary}`)}"`,
                },
                {
                    property: `[${context.themeAttr}] / .theme-{nome}`,
                    when: 'Trocar paleta por escopo.',
                    effect: 'Permite múltiplos temas na mesma tela.',
                    example: `class="${c(`theme-${altTheme}`)}"`,
                },
            ],
            usage: [
                'Comece por role e acrescente intent depois.',
                'Use aliases de seed para manter consistência entre componentes.',
                'Mantenha estados de interação em atributos nativos.',
            ],
            avoid: [
                'Evite estilos inline para cor/estado quando houver token semântico.',
                'Evite classes puramente visuais sem papel de interface.',
                'Evite páginas de docs fora do escopo do CORE atual.',
            ],
            accessibility: [
                'Use :focus-visible como foco principal de teclado.',
                'Use texto de suporte junto com estados por cor.',
                'Mantenha botões para ação e links para navegação.',
            ],
            snippet: `<main class="${c('stack', 'atmosphere-paper')}">
  <section class="${c('surface', 'bg-surface', 'border-stroke-dim', `intent-${info}`, 'stack')}">
    <h2>Título</h2>
    <p class="${c('text-content-muted')}">Descrição.</p>
    <button class="${c('btn')}" type="button">Executar</button>
  </section>
</main>`,
        },
        {
            slug: 'intents',
            nav: 'Intents',
            title: 'Intents e Tokens',
            category: 'Fundação',
            summary:
                'As seeds em `skopos.config.js` geram utilitários de cor e aliases semânticos automaticamente para todo o sistema.',
            functionalDemo: colorMatrix(context),
            functionalCode: `<span class="${c(`bg-${primary}`, `text-on-${primary}`, `border-${primary}`)}">.bg-${primary}</span>
<section class="${c(`intent-${warning}`, 'surface')}">...</section>`,
            variations: [
                {
                    title: 'Intent por container',
                    description: 'Uma intenção aplicada no container coordena os papéis internos.',
                    demo: `<section class="${c('surface', `intent-${warning}`, 'border-stroke-dim', 'stack', 'stack-tight')}">
  <h3>intent-${warning}</h3>
  <p class="${c('text-content-muted')}">Conteúdo interno recebe a mesma direção de cor.</p>
  <div class="${c('cluster')}">
    <button class="${c('btn')}" type="button">Ação herdada</button>
    <p class="${c('feedback')}" role="status">Feedback herdado</p>
  </div>
</section>`,
                },
                {
                    title: 'Aliases por role',
                    description: 'Mesma seed aplicada em diferentes papéis.',
                    demo: `<div class="${c('cluster')}">
  <button class="${c('btn', `btn-${secondary}`)}" type="button">btn-${secondary}</button>
  <input class="${c('field', `field-${info}`)}" value="field-${info}" aria-label="Campo semântico" />
  <span class="${c('feedback', `feedback-${success}`)}" role="status">feedback-${success}</span>
</div>`,
                },
                {
                    title: 'Seeds customizadas',
                    description: 'Qualquer seed adicional também gera classes utilitárias e aliases.',
                    demo: `<div class="${c('cluster')}">
${colors
    .slice(0, Math.min(colors.length, 8))
    .map((entry) => `  <span class="doc-pill ${c(`border-${entry.token}`, `text-${entry.token}`)}">${escapeHtml(entry.token)}</span>`)
    .join('\n')}
</div>`,
                },
            ],
            properties: [
                {
                    property: '.bg-{seed}',
                    when: 'Plano principal do bloco.',
                    effect: 'Aplica cor de fundo e atualiza contexto de intent.',
                    example: `class="${c(`bg-${primary}`)}"`,
                },
                {
                    property: '.text-{seed} / .text-on-{seed}',
                    when: 'Cor de conteúdo orientada por token.',
                    effect: 'Texto legível em superfícies neutras e coloridas.',
                    example: `class="${c(`text-${secondary}`)}"`,
                },
                {
                    property: '.border-{seed}',
                    when: 'Delimitar sem mudar o fundo.',
                    effect: 'Contorno com intenção semântica.',
                    example: `class="${c(`border-${info}`)}"`,
                },
                {
                    property: '.intent-{seed}',
                    when: 'Contexto de cor em container.',
                    effect: 'Papéis internos herdam variações coerentes.',
                    example: `class="${c(`intent-${warning}`)}"`,
                },
            ],
            usage: [
                'Nomeie seeds por significado de negócio.',
                'Aplique text-on-* quando o fundo for colorido.',
                'Prefira aliases semânticos em vez de hex hardcoded.',
            ],
            avoid: [
                'Evite usar cor como único sinal para erro ou sucesso.',
                'Evite combinar várias intents conflitantes no mesmo eixo.',
            ],
            accessibility: [
                'Garanta contraste mínimo AA em todos os temas.',
                'Combine cor com label textual ou ícone com nome acessível.',
            ],
            snippet: `<div class="${c('cluster')}">
  <button class="${c('btn', `btn-${secondary}`)}" type="button">Secundário</button>
  <button class="${c('btn', `btn-${success}`)}" type="button">Sucesso</button>
</div>
<section class="${c('surface', `intent-${warning}`)}">...</section>`,
        },
        {
            slug: 'roles',
            nav: 'Roles',
            title: 'Roles Semânticos',
            category: 'Fundação',
            summary:
                'Roles definem comportamento base de interação e estrutura visual: botão, campo, superfície, camada e feedback.',
            functionalDemo: `<section class="${c('stack')}">
  <div class="${c('cluster')}">
    <button class="${c('btn', 'bg-accent')}" type="button">.btn</button>
    <input class="${c('field')}" aria-label="Campo" placeholder=".field" />
  </div>
  <article class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h3>.surface</h3>
    <p class="${c('text-content-muted')}">Container padrão de conteúdo.</p>
  </article>
  <article class="${c('layer', 'stack', 'stack-tight')}">
    <h3>.layer</h3>
    <p class="${c('text-content-muted')}">Camada de destaque e sobreposição leve.</p>
  </article>
  <p class="${c('feedback', `feedback-${info}`)}" role="status">.feedback para resposta contextual</p>
</section>`,
            functionalCode: `<button class="${c('btn')}" type="button">Ação</button>
<input class="${c('field')}" />
<section class="${c('surface')}">Conteúdo</section>`,
            variations: [
                {
                    title: 'Estados de botão',
                    description: 'Suporte nativo para aria-pressed e disabled.',
                    demo: `<div class="${c('cluster')}">
  <button class="${c('btn')}" type="button" data-doc-toggle-pressed aria-pressed="false">aria-pressed</button>
  <button class="${c('btn')}" type="button" disabled>disabled</button>
  <button class="${c('btn')}" type="button" aria-disabled="true">aria-disabled</button>
</div>`,
                },
                {
                    title: 'Validação de campo',
                    description: 'Erro e foco visível com estados nativos.',
                    demo: `<div class="${c('stack', 'stack-tight')}">
  <input class="${c('field')}" required aria-label="Obrigatório" placeholder="Obrigatório" />
  <input class="${c('field')}" aria-invalid="true" value="Valor inválido" aria-label="Inválido" />
</div>`,
                },
                {
                    title: 'Feedback com busy',
                    description: 'Status assíncrono sem classe JS-only.',
                    demo: `<p class="${c('feedback', `feedback-${warning}`)}" role="status" aria-busy="true">Sincronizando dados...</p>`,
                },
            ],
            properties: [
                {
                    property: '.btn',
                    when: 'Ações clicáveis.',
                    effect: 'Foco visível, estados ativos e ergonomia mínima.',
                    example: `class="${c('btn')}"`,
                },
                {
                    property: '.field',
                    when: 'Inputs, selects e textareas.',
                    effect: 'Borda, foco e estados inválidos padronizados.',
                    example: `class="${c('field')}"`,
                },
                {
                    property: '.surface / .layer',
                    when: 'Estruturar blocos visuais.',
                    effect: 'Hierarquia por elevação e contraste.',
                    example: `class="${c('surface')}"`,
                },
                {
                    property: '.feedback',
                    when: 'Mensagens de retorno.',
                    effect: 'Caixa de status consistente com intents.',
                    example: `class="${c('feedback')}"`,
                },
            ],
            usage: [
                'Defina sempre `type` em button dentro de forms.',
                'Associe label com cada `.field`.',
                'Use feedback com role="status" para mensagens dinâmicas.',
            ],
            avoid: [
                'Evite criar role visual paralela para algo que já existe.',
                'Evite remover foco nativo de teclado.',
            ],
            accessibility: [
                'Sincronize estado visual com aria-*.',
                'Use `disabled` real quando o controle não puder ser acionado.',
            ],
            snippet: `<button class="${c('btn', `btn-${secondary}`)}" type="button">Executar</button>
<input class="${c('field', `field-${info}`)}" aria-label="Pesquisa" />
<p class="${c('feedback', `feedback-${success}`)}" role="status">Concluído.</p>`,
        },
        {
            slug: 'button',
            nav: 'Button',
            title: 'Componente Button',
            category: 'Componente',
            summary:
                'Button é uma composição de role + intent. Use a role `.btn` e aplique intenção com `.bg-accent` ou `.btn-{seed}`.',
            functionalDemo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}">
  <div class="${c('cluster')}">
    <button class="${c('btn', 'bg-accent')}" type="button">Primário</button>
    <button class="${c('btn', `btn-${secondary}`)}" type="button">Secundário</button>
    <button class="${c('btn', `btn-${danger}`)}" type="button">Perigo</button>
    <button class="${c('btn')}" type="button" disabled>Desabilitado</button>
  </div>
  <p class="${c('feedback', `feedback-${neutral}`)}" role="status">Role <code>.btn</code> com variações semânticas por seed.</p>
</section>`,
            functionalCode: `<button class="${c('btn', 'bg-accent')}" type="button">Primário</button>
<button class="${c('btn', `btn-${secondary}`)}" type="button">Secundário</button>
<button class="${c('btn')}" type="button" disabled>Desabilitado</button>`,
            variations: [
                {
                    title: 'Toolbar com toggle',
                    description: 'aria-pressed para seleção persistente.',
                    demo: `<div role="toolbar" class="${c('cluster')}">
  <button class="${c('btn')}" type="button" data-doc-toggle-pressed aria-pressed="false">Negrito</button>
  <button class="${c('btn')}" type="button" data-doc-toggle-pressed aria-pressed="false">Itálico</button>
  <button class="${c('btn', 'bg-accent')}" type="button">Aplicar</button>
</div>`,
                },
                {
                    title: 'Botão com ícone',
                    description: 'Ícone decorativo com texto visível.',
                    demo: `<button class="${c('btn', `btn-${info}`)}" type="button">
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 3a1 1 0 0 1 1 1v7h7a1 1 0 1 1 0 2h-7v7a1 1 0 1 1-2 0v-7H4a1 1 0 1 1 0-2h7V4a1 1 0 0 1 1-1Z"/></svg>
  Novo item
</button>`,
                },
                {
                    title: 'Botão como link',
                    description: 'Navegação com aparência de ação.',
                    demo: `<a href="#" class="${c('btn', `btn-${success}`)}">Ir para detalhes</a>`,
                },
            ],
            properties: [
                {
                    property: '.btn',
                    when: 'Base de qualquer botão.',
                    effect: 'Forma, foco, elevação e transição.',
                    example: `class="${c('btn')}"`,
                },
                {
                    property: '.bg-accent',
                    when: 'CTA principal.',
                    effect: 'Intento acentuado com contraste automático.',
                    example: `class="${c('btn', 'bg-accent')}"`,
                },
                {
                    property: '.btn-{seed}',
                    when: 'Variações por token.',
                    effect: 'Tema de cor por seed do config.',
                    example: `class="${c('btn', `btn-${secondary}`)}"`,
                },
                {
                    property: '[aria-pressed="true"] / :disabled',
                    when: 'Estados nativos de interação.',
                    effect: 'Feedback visual e semântico sem hacks.',
                    example: 'aria-pressed="true"',
                },
            ],
            usage: [
                'Use texto curto e orientado por ação.',
                'Escolha uma seed semântica para cada contexto.',
                'Para toggle, use aria-pressed e mantenha valor sincronizado.',
            ],
            avoid: [
                'Evite criar botão com `div` clicável.',
                'Evite múltiplas classes de cor conflitantes no mesmo botão.',
            ],
            accessibility: [
                'Use `disabled` real quando a ação não puder ser executada.',
                'Mantenha contraste legível em qualquer tema.',
            ],
            snippet: `<button class="${c('btn', 'bg-accent')}" type="button">Salvar</button>
<button class="${c('btn', `btn-${secondary}`)}" type="button">Cancelar</button>`,
        },
        {
            slug: 'forms',
            nav: 'Forms',
            title: 'Componente Forms',
            category: 'Componente',
            summary:
                'Formulários semânticos com `.field`, intents por seed e feedback acessível para sucesso, aviso e erro.',
            functionalDemo: `<form class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}" novalidate>
  <label class="${c('stack', 'stack-tight')}">
    <span>Nome completo</span>
    <input class="${c('field')}" required placeholder="Obrigatório" />
  </label>
  <label class="${c('stack', 'stack-tight')}">
    <span>E-mail</span>
    <input class="${c('field', `field-${info}`)}" type="email" placeholder="voce@empresa.com" />
  </label>
  <label class="${c('stack', 'stack-tight')}">
    <span>Plano</span>
    <select class="${c('field')}">
      <option>Starter</option>
      <option>Pro</option>
      <option>Enterprise</option>
    </select>
  </label>
  <p class="${c('feedback', `feedback-${success}`)}" role="status">Dados válidos e prontos para envio.</p>
  <div class="${c('cluster')}">
    <button class="${c('btn')}" type="reset">Limpar</button>
    <button class="${c('btn', 'bg-accent')}" type="submit">Enviar</button>
  </div>
</form>`,
            functionalCode: `<input class="${c('field')}" required />
<select class="${c('field')}">...</select>
<p class="${c('feedback', `feedback-${success}`)}" role="status">...</p>`,
            variations: [
                {
                    title: 'Validação nativa',
                    description: 'required + aria-invalid para estados reais do campo.',
                    demo: `<div class="${c('stack', 'stack-tight')}">
  <input class="${c('field')}" type="email" required placeholder="email@dominio.com" aria-label="Email" />
  <input class="${c('field')}" aria-invalid="true" value="email-invalido" aria-label="Email inválido" />
</div>`,
                },
                {
                    title: 'Status de envio',
                    description: 'Mensagens de sucesso, aviso e erro com o mesmo role.',
                    demo: `<div class="${c('stack', 'stack-tight')}">
  <p class="${c('feedback', `feedback-${success}`)}" role="status">Sucesso: formulário enviado.</p>
  <p class="${c('feedback', `feedback-${warning}`)}" role="status">Aviso: revise os dados.</p>
  <p class="${c('feedback', `feedback-${danger}`)}" role="status">Erro: tente novamente.</p>
</div>`,
                },
                {
                    title: 'Campos bloqueados',
                    description: 'disabled e aria-disabled com semântica explícita.',
                    demo: `<div class="${c('cluster')}">
  <input class="${c('field')}" value="Bloqueado" disabled aria-label="Bloqueado" />
  <input class="${c('field')}" value="Somente leitura" aria-disabled="true" aria-label="Somente leitura" />
</div>`,
                },
            ],
            properties: [
                {
                    property: '.field',
                    when: 'Controle de entrada padrão.',
                    effect: 'Estrutura visual, foco e inválido consistentes.',
                    example: `class="${c('field')}"`,
                },
                {
                    property: '.field-{seed}',
                    when: 'Contextualizar campo por intenção.',
                    effect: 'Campo herda token semântico da seed.',
                    example: `class="${c(`field-${info}`)}"`,
                },
                {
                    property: '.feedback / .feedback-{seed}',
                    when: 'Status do processo de formulário.',
                    effect: 'Mensagem padronizada com contraste e borda.',
                    example: `class="${c(`feedback-${success}`)}"`,
                },
                {
                    property: ':user-invalid / [aria-invalid="true"]',
                    when: 'Erro de entrada.',
                    effect: 'Realça estado inválido sem JS adicional.',
                    example: 'aria-invalid="true"',
                },
            ],
            usage: [
                'Use labels explícitos e claros para todo campo.',
                'Prefira validação nativa antes de lógica custom.',
                'Mantenha feedback perto da ação de submit.',
            ],
            avoid: [
                'Evite placeholder como único rótulo.',
                'Evite bloquear submit sem aviso de erro acessível.',
            ],
            accessibility: [
                'Associe instruções de erro ao campo correspondente.',
                'Use role="status" para mensagens que surgem após ação.',
            ],
            snippet: `<label class="${c('stack', 'stack-tight')}">
  <span>E-mail</span>
  <input class="${c('field')}" type="email" required />
</label>
<button class="${c('btn', 'bg-accent')}" type="submit">Salvar</button>`,
        },
        {
            slug: 'disclosure',
            nav: 'Disclosure',
            title: 'Componente Disclosure',
            category: 'Componente',
            summary: 'Use `details` e `summary` para conteúdo expansível com estado nativo `[open]` e foco acessível.',
            functionalDemo: `<section class="${c('stack')}">
  <details class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}" open>
    <summary class="${c('btn')}">Pergunta 1</summary>
    <p class="${c('text-content-muted')}">Conteúdo aberto por padrão com atributo <code>open</code>.</p>
  </details>
  <details class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <summary class="${c('btn')}">Pergunta 2</summary>
    <p class="${c('text-content-muted')}">Expansão controlada pelo próprio elemento.</p>
  </details>
</section>`,
            functionalCode: `<details class="${c('surface')}">
  <summary class="${c('btn')}">Título</summary>
  <p>Conteúdo</p>
</details>`,
            variations: [
                {
                    title: 'FAQ em série',
                    description: 'Lista de perguntas com leitura simples.',
                    demo: `<section class="${c('stack')}">
  <details class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <summary class="${c('btn')}">Como trocar o tema?</summary>
    <p>Use <code>${context.themeAttr}</code> na raiz ou <code>.theme-{nome}</code> em escopo local.</p>
  </details>
  <details class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <summary class="${c('btn')}">Como criar botão secundário?</summary>
    <p>Use <code>.btn</code> junto de <code>.btn-${secondary}</code>.</p>
  </details>
</section>`,
                },
                {
                    title: 'Estrutura em árvore',
                    description: 'Details aninhados para hierarquia visual e semântica.',
                    demo: `<details class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}" open>
  <summary class="${c('btn')}">/src</summary>
  <details class="${c('surface', 'bg-surface-elevated', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <summary class="${c('btn')}">/templates</summary>
    <p class="${c('text-content-muted')}">roles.css</p>
  </details>
</details>`,
                },
                {
                    title: 'Disclosure com ação',
                    description: 'Conteúdo expandido pode conter CTA e feedback.',
                    demo: `<details class="${c('surface', `intent-${info}`, 'border-stroke-dim', 'stack', 'stack-tight')}">
  <summary class="${c('btn')}">Configuração avançada</summary>
  <p class="${c('text-content-muted')}">Ative recursos extras.</p>
  <button class="${c('btn', 'bg-accent')}" type="button">Aplicar</button>
</details>`,
                },
            ],
            properties: [
                {
                    property: '<details> + <summary>',
                    when: 'Conteúdo expandível.',
                    effect: 'Interação nativa com teclado e leitor de tela.',
                    example: '<details open>',
                },
                {
                    property: '[open]',
                    when: 'Estado inicial aberto.',
                    effect: 'Conteúdo visível desde o primeiro render.',
                    example: 'open',
                },
                {
                    property: '.btn no summary',
                    when: 'Uniformizar visual de gatilho.',
                    effect: 'Mesma linguagem visual dos controles de ação.',
                    example: `class="${c('btn')}"`,
                },
            ],
            usage: [
                'Escreva `summary` curto e direto.',
                'Use stack no conteúdo interno para ritmo visual.',
            ],
            avoid: [
                'Evite recriar accordion com checkbox hack.',
                'Evite esconder informação crítica em disclosure obrigatório.',
            ],
            accessibility: [
                'Summary já é foco nativo e deve permanecer visível.',
                'Use heading interno quando o conteúdo expandido for longo.',
            ],
            snippet: `<details class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight')}">
  <summary class="${c('btn')}">Mais opções</summary>
  <p>Detalhes adicionais.</p>
</details>`,
        },
        {
            slug: 'overlay',
            nav: 'Overlay',
            title: 'Componente Overlay',
            category: 'Componente',
            summary:
                'Use elementos nativos para sobreposição: `dialog` para fluxo bloqueante e `[popover]` para interações leves.',
            functionalDemo: `<section class="${c('stack')}">
  <div class="${c('cluster')}">
    <button class="${c('btn', 'bg-accent')}" type="button" data-doc-open-dialog="docs-dialog">Abrir dialog</button>
    <button class="${c('btn')}" type="button" popovertarget="docs-popover" data-doc-open-popover="docs-popover" aria-controls="docs-popover">Abrir popover</button>
    <button
      class="${c('btn', `btn-${success}`)}"
      type="button"
      data-doc-toast
      data-doc-toast-type="success"
      data-doc-toast-title="Ação concluída"
      data-doc-toast-description="As alterações foram aplicadas com sucesso."
      data-doc-toast-position="top-right"
    >
      Toast sucesso
    </button>
  </div>
  <dialog id="docs-dialog" class="doc-dialog ${c('stack')}" data-close-on-backdrop>
    <header class="${c('spread')}">
      <h3>Dialog nativo</h3>
      <button class="${c('btn')}" type="button" data-doc-close-dialog aria-label="Fechar">Fechar</button>
    </header>
    <p class="${c('text-content-muted')}"><code>dialog.showModal()</code> com foco gerenciado pelo browser.</p>
    <div class="${c('cluster')}">
      <button class="${c('btn')}" type="button" data-doc-close-dialog>Cancelar</button>
      <button class="${c('btn', 'bg-accent')}" type="button" data-doc-close-dialog>Confirmar</button>
    </div>
  </dialog>
  <section id="docs-popover" popover class="doc-popover ${c('stack', 'stack-tight')}" aria-hidden="true">
    <strong>Popover nativo</strong>
    <p class="${c('text-content-muted')}">Aparece apenas por clique/contexto.</p>
    <button class="${c('btn')}" type="button" data-doc-close-popover="docs-popover">Fechar</button>
  </section>
</section>`,
            functionalCode: `<button data-doc-open-dialog="docs-dialog" class="${c('btn')}">Abrir</button>
<button data-doc-open-popover="docs-popover" popovertarget="docs-popover" class="${c('btn')}">Popover</button>
<button data-doc-toast data-doc-toast-type="success" data-doc-toast-position="top-right" class="${c('btn', `btn-${success}`)}">Toast</button>`,
            variations: [
                {
                    title: 'Confirmação com form dialog',
                    description: 'Use `method="dialog"` para retorno imediato.',
                    demo: `<div class="${c('stack', 'stack-tight')}">
  <button class="${c('btn')}" type="button" data-doc-open-dialog="confirm-dialog">Abrir confirmação</button>
  <dialog id="confirm-dialog" class="doc-dialog ${c('stack')}" data-close-on-backdrop>
    <h3>Confirmar exclusão</h3>
    <p class="${c('text-content-muted')}">Esta ação não pode ser desfeita.</p>
    <form method="dialog" class="${c('cluster')}">
      <button class="${c('btn')}" type="submit" value="cancel">Cancelar</button>
      <button class="${c('btn', `btn-${danger}`)}" type="submit" value="confirm">Excluir</button>
    </form>
  </dialog>
</div>`,
                },
                {
                    title: 'Sheet inferior',
                    description: 'Dialog com alinhamento ao final do viewport.',
                    demo: `<div class="${c('stack', 'stack-tight')}">
  <button class="${c('btn')}" type="button" data-doc-open-dialog="sheet-dialog">Abrir sheet</button>
  <dialog id="sheet-dialog" class="doc-dialog doc-sheet ${c('stack')}" data-close-on-backdrop>
    <header class="${c('spread')}">
      <h3>Filtros</h3>
      <button class="${c('btn')}" type="button" data-doc-close-dialog aria-label="Fechar">Fechar</button>
    </header>
    <label class="${c('stack', 'stack-tight')}"><span>Busca</span><input class="${c('field')}" /></label>
    <button class="${c('btn', 'bg-accent')}" type="button" data-doc-close-dialog>Aplicar</button>
  </dialog>
</div>`,
                },
                {
                    title: 'Tooltip por hover/focus',
                    description: 'Dica aparece apenas em contexto de foco ou hover.',
                    demo: `<div class="doc-hover-tip">
  <button class="${c('btn')}" aria-describedby="tip-save">Salvar</button>
  <p id="tip-save" role="tooltip" class="doc-tooltip ${c('surface', 'bg-surface-elevated', 'border-stroke-dim')}">Atalho: Ctrl + S</p>
</div>`,
                },
                {
                    title: 'Toasts personalizados',
                    description: 'Notificações custom com título, descrição e ação.',
                    demo: `<div class="${c('cluster')}">
  <button
    class="${c('btn', `btn-${info}`)}"
    type="button"
    data-doc-toast
    data-doc-toast-type="info"
    data-doc-toast-title="Build iniciado"
    data-doc-toast-description="Pipeline de deploy em execução."
    data-doc-toast-position="top-center"
    data-doc-toast-duration="3200"
  >
    Topo centro
  </button>
  <button
    class="${c('btn', `btn-${warning}`)}"
    type="button"
    data-doc-toast
    data-doc-toast-type="warning"
    data-doc-toast-title="Atenção"
    data-doc-toast-description="Existem campos pendentes."
    data-doc-toast-action-label="Revisar"
    data-doc-toast-action-align="left"
    data-doc-toast-position="right-top"
  >
    Topo direita
  </button>
  <button
    class="${c('btn', `btn-${danger}`)}"
    type="button"
    data-doc-toast
    data-doc-toast-type="error"
    data-doc-toast-title="Falha de publicação"
    data-doc-toast-description="Não foi possível enviar para produção."
    data-doc-toast-position="left-bottom"
    data-doc-toast-duration="-1"
    data-doc-toast-action-label="Abrir logs"
    data-doc-toast-action-align="right"
  >
    Base esquerda
  </button>
</div>`,
                },
            ],
            properties: [
                {
                    property: '<dialog>',
                    when: 'Fluxo modal e confirmação.',
                    effect: 'Gerência nativa de foco e backdrop.',
                    example: 'dialog.showModal()',
                },
                {
                    property: '[popover] + popovertarget',
                    when: 'Ações contextuais leves.',
                    effect: 'Overlay sem script custom de estado.',
                    example: 'popovertarget="docs-popover"',
                },
                {
                    property: 'role="tooltip" + aria-describedby',
                    when: 'Descrição curta de controle.',
                    effect: 'Vínculo semântico entre gatilho e dica.',
                    example: 'aria-describedby="tip-id"',
                },
                {
                    property: 'notify(type, message, options)',
                    when: 'Notificações rápidas e customizadas.',
                    effect: 'Toast com título, descrição, ação, posição e duração.',
                    example: `notify('success', 'Concluído', { duration: -1, actionAlign: 'left', action: { label: 'Desfazer' } })`,
                },
            ],
            usage: [
                'Inclua ação de fechar em todo dialog.',
                'Use popover para conteúdo curto e contextual.',
                'Para toast persistente, use duração -1.',
            ],
            avoid: [
                'Evite overlays baseados só em `div` com classes de estado.',
                'Evite overlays com `open` hardcoded no markup.',
                'Evite foco manual quando o elemento nativo já resolve.',
            ],
            accessibility: [
                'Todo dialog precisa de título claro.',
                'Conecte gatilho e popover com aria-controls quando possível.',
                'Dica de tooltip deve complementar e não substituir label.',
            ],
            snippet: `<button class="${c('btn')}" type="button" data-doc-open-dialog="confirm-dialog">Remover</button>
<dialog id="confirm-dialog" class="doc-dialog">
  <p>Confirma?</p>
  <button class="${c('btn')}" type="button" data-doc-close-dialog>Fechar</button>
</dialog>`,
        },
        {
            slug: 'layout',
            nav: 'Layout',
            title: 'Layout Semântico',
            category: 'Fundação',
            summary:
                'Primitivas de layout do CORE: stack, stack-tight, stack-loose, cluster, spread e centered.',
            functionalDemo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}">
  <header class="${c('spread')}">
    <h3>spread</h3>
    <button class="${c('btn')}" type="button">Ação</button>
  </header>
  <div class="${c('cluster')}">
    <span class="doc-pill ${c('surface', 'bg-surface-elevated', 'border-stroke-dim')}">cluster item 1</span>
    <span class="doc-pill ${c('surface', 'bg-surface-elevated', 'border-stroke-dim')}">cluster item 2</span>
    <span class="doc-pill ${c('surface', 'bg-surface-elevated', 'border-stroke-dim')}">cluster item 3</span>
  </div>
  <div class="${c('centered', 'surface', 'bg-surface-sunken', 'border-stroke-dim')} doc-min-block">
    centered
  </div>
</section>`,
            functionalCode: `<section class="${c('stack')}">
  <header class="${c('spread')}">...</header>
  <div class="${c('cluster')}">...</div>
</section>`,
            variations: [
                {
                    title: 'Ritmo vertical',
                    description: 'stack-tight para blocos compactos e stack-loose para áreas amplas.',
                    demo: `<div class="${c('stack')}" style="--${context.varPrefix}layout-gap: calc(var(--${context.varPrefix}base-unit) * 4)">
  <article class="${c('surface', 'bg-surface-elevated', 'border-stroke-dim', 'stack', 'stack-tight')}"><h4>Bloco A</h4><p>Detalhe curto.</p></article>
  <article class="${c('surface', 'bg-surface-elevated', 'border-stroke-dim', 'stack', 'stack-loose')}"><h4>Bloco B</h4><p>Área com respiro maior.</p></article>
</div>`,
                },
                {
                    title: 'Toolbar responsiva',
                    description: 'Cluster mantém wrap sem hacks de media query.',
                    demo: `<div role="toolbar" class="${c('cluster')}">
  <button class="${c('btn')}" type="button">Negrito</button>
  <button class="${c('btn')}" type="button">Itálico</button>
  <button class="${c('btn', `btn-${info}`)}" type="button">Compartilhar</button>
  <button class="${c('btn', 'bg-accent')}" type="button">Publicar</button>
</div>`,
                },
                {
                    title: 'Estado vazio central',
                    description: 'Centered para mensagens de fallback.',
                    demo: `<section class="${c('centered', 'surface', 'bg-surface', 'border-stroke-dim')} doc-empty">
  <h4>Nenhum resultado</h4>
  <p class="${c('text-content-muted')}">Ajuste os filtros para continuar.</p>
</section>`,
                },
            ],
            properties: [
                {
                    property: '.stack / .stack-tight / .stack-loose',
                    when: 'Fluxo vertical entre blocos.',
                    effect: 'Ritmo consistente sem margin manual.',
                    example: `class="${c('stack')}"`,
                },
                {
                    property: '.cluster',
                    when: 'Itens alinhados em linha com quebra.',
                    effect: 'Distribuição fluida e responsiva.',
                    example: `class="${c('cluster')}"`,
                },
                {
                    property: '.spread',
                    when: 'Extremos de uma linha.',
                    effect: 'Separa título e ação no mesmo eixo.',
                    example: `class="${c('spread')}"`,
                },
                {
                    property: '.centered',
                    when: 'Conteúdo focal em eixo duplo.',
                    effect: 'Centraliza e mantém legibilidade.',
                    example: `class="${c('centered')}"`,
                },
            ],
            usage: [
                'Use stack como layout padrão de seção.',
                'Reserve spread para cabeçalhos e barras de ação.',
                'Use centered só para estados focais.',
            ],
            avoid: [
                'Evite wrappers extras só para adicionar gap.',
                'Evite combinação de layout que inverte ordem semântica.',
            ],
            accessibility: [
                'Mantenha a ordem lógica do DOM.',
                'Preserve headings hierárquicos dentro de blocos de layout.',
            ],
            snippet: `<section class="${c('stack')}">
  <header class="${c('spread')}"><h2>Título</h2><button class="${c('btn')}">Ação</button></header>
  <div class="${c('cluster')}"><span>Tag A</span><span>Tag B</span></div>
</section>`,
        },
        {
            slug: 'motion',
            nav: 'Motion',
            title: 'Motion Semântico',
            category: 'Fundação',
            summary:
                'As classes de motion comunicam mudança de estado e respeitam `prefers-reduced-motion` automaticamente.',
            functionalDemo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}">
  <div class="${c('cluster')}">
    <button class="${c('btn', 'bg-accent', 'motion-emphasis')}" type="button">motion-emphasis</button>
    <button class="${c('btn', 'motion-feedback')}" type="button">motion-feedback</button>
    <button class="${c('btn', 'motion-enter')}" type="button">motion-enter</button>
  </div>
  <p class="${c('feedback', `feedback-${info}`, 'motion-feedback')}" role="status">Mudança aplicada com feedback visual.</p>
</section>`,
            functionalCode: `<button class="${c('btn', 'motion-emphasis')}">Aplicar</button>
<p class="${c('feedback', 'motion-feedback')}" role="status">OK</p>`,
            variations: [
                {
                    title: 'Entrada de bloco',
                    description: 'Aparecimento suave para novo conteúdo.',
                    demo: `<article class="${c('surface', 'bg-surface-elevated', 'border-stroke-dim', 'motion-enter')}">Novo bloco carregado.</article>`,
                },
                {
                    title: 'Saída de bloco',
                    description: 'Encerramento visual sem dependência de `max-height`.',
                    demo: `<article class="${c('surface', 'bg-surface-elevated', 'border-stroke-dim', 'motion-exit')}">Bloco em saída.</article>`,
                },
                {
                    title: 'Preferência do usuário',
                    description: 'Quando `prefers-reduced-motion` está ativo, as animações são removidas.',
                    demo: `<p class="${c('text-content-muted')}">As classes permanecem, mas o media query do CORE desativa a animação.</p>`,
                },
            ],
            properties: [
                {
                    property: '.motion-enter',
                    when: 'Elementos que entram em cena.',
                    effect: 'Fade + translate + scale leve.',
                    example: `class="${c('motion-enter')}"`,
                },
                {
                    property: '.motion-exit',
                    when: 'Elementos removidos.',
                    effect: 'Saída curta com `forwards`.',
                    example: `class="${c('motion-exit')}"`,
                },
                {
                    property: '.motion-feedback',
                    when: 'Confirmar ação rápida.',
                    effect: 'Pulso breve de reforço.',
                    example: `class="${c('motion-feedback')}"`,
                },
                {
                    property: '.motion-emphasis',
                    when: 'Destaque em CTA.',
                    effect: 'Saturação contextual sem ruído.',
                    example: `class="${c('motion-emphasis')}"`,
                },
            ],
            usage: [
                'Use motion para explicar transição de estado.',
                'Prefira durações curtas em feedback de ação.',
            ],
            avoid: [
                'Evite motion puramente decorativo.',
                'Evite depender só da animação para comunicar informação crítica.',
            ],
            accessibility: [
                'Respeite `prefers-reduced-motion` como padrão.',
                'Mantenha feedback textual junto ao motion.',
            ],
            snippet: `<button class="${c('btn', 'bg-accent', 'motion-emphasis')}" type="button">Salvar</button>
<div class="${c('feedback', 'motion-feedback')}" role="status">Configuração aplicada.</div>`,
        },
        {
            slug: 'atmosphere',
            nav: 'Atmosphere',
            title: 'Atmosphere e Contexto',
            category: 'Fundação',
            summary:
                'Atmosphere adiciona contexto visual em camadas sem romper a semântica dos roles e intents.',
            functionalDemo: `<section class="doc-color-grid">
  <article class="doc-color-card ${c('surface', 'atmosphere-paper', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h3>atmosphere-paper</h3>
    <p class="${c('text-content-muted')}">Leitura principal e conteúdo editorial.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'atmosphere-depth', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h3>atmosphere-depth</h3>
    <p class="${c('text-content-muted')}">Áreas densas de ferramenta.</p>
  </article>
  <article class="doc-color-card ${c('surface', 'atmosphere-aurora', 'border-stroke-dim', 'stack', 'stack-tight')}">
    <h3>atmosphere-aurora</h3>
    <p class="${c('text-content-muted')}">Destaques e zonas de conversão.</p>
  </article>
</section>`,
            functionalCode: `<section class="${c('surface', 'atmosphere-paper')}">...</section>`,
            variations: [
                {
                    title: 'Painel de conteúdo',
                    description: 'Atmosphere paper com ações de edição.',
                    demo: `<article class="${c('surface', 'atmosphere-paper', 'border-stroke-dim', 'stack')}">
  <h3>Documento</h3>
  <p class="${c('text-content-muted')}">Estrutura com legibilidade alta.</p>
  <button class="${c('btn', 'bg-accent')}" type="button">Editar</button>
</article>`,
                },
                {
                    title: 'Card de destaque',
                    description: 'Aurora para promover ação principal.',
                    demo: `<article class="${c('surface', 'atmosphere-aurora', 'border-stroke-dim', 'stack')}">
  <h3>Lançamento</h3>
  <p class="${c('text-content-muted')}">Nova coleção disponível.</p>
  <button class="${c('btn', `btn-${secondary}`)}" type="button">Explorar</button>
</article>`,
                },
                {
                    title: 'Área técnica',
                    description: 'Depth para painel de monitoramento.',
                    demo: `<article class="${c('surface', 'atmosphere-depth', 'border-stroke-dim', 'stack')}">
  <h3>Diagnóstico</h3>
  <p class="${c('text-content-muted')}">Logs de produção e métricas em tempo real.</p>
</article>`,
                },
            ],
            properties: [
                {
                    property: '.atmosphere-paper',
                    when: 'Conteúdo editorial e documentação.',
                    effect: 'Gradiente leve para leitura.',
                    example: `class="${c('atmosphere-paper')}"`,
                },
                {
                    property: '.atmosphere-depth',
                    when: 'Painéis de alta densidade.',
                    effect: 'Profundidade com radial sutil.',
                    example: `class="${c('atmosphere-depth')}"`,
                },
                {
                    property: '.atmosphere-aurora',
                    when: 'Chamadas de destaque.',
                    effect: 'Realce cromático contextual.',
                    example: `class="${c('atmosphere-aurora')}"`,
                },
            ],
            usage: [
                'Combine atmosphere com role `.surface` para melhor resultado.',
                'Escolha uma atmosfera dominante por seção.',
            ],
            avoid: [
                'Evite misturar duas atmosferas no mesmo bloco.',
                'Evite usar atmosphere como substituto de hierarchy de layout.',
            ],
            accessibility: [
                'Valide contraste em cada atmosfera e tema.',
                'Mantenha ordem semântica independente do efeito visual.',
            ],
            snippet: `<section class="${c('surface', 'atmosphere-aurora', 'border-stroke-dim', 'stack')}">
  <h3>Promoção</h3>
  <button class="${c('btn', 'bg-accent')}" type="button">Ver oferta</button>
</section>`,
        },
        {
            slug: 'themes',
            nav: 'Themes',
            title: 'Themes e Aliases',
            category: 'Fundação',
            summary:
                `Troca de tema por \`${context.themeAttr}\` no escopo desejado e alias \`.theme-{nome}\` para aplicação rápida em blocos específicos.`,
            functionalDemo: `<section class="${c('stack')}">
  <label class="${c('stack', 'stack-tight')}">
    <span class="${c('text-content-muted')}">Tema global da página</span>
    <select class="${c('field')}" data-doc-theme-select>
${themes.map((theme) => `      <option value="${theme}">${toLabel(theme)}</option>`).join('\n')}
    </select>
  </label>
  <div class="doc-color-grid">
    <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight', 'theme-default')}">
      <h3>theme-default</h3>
      <button class="${c('btn', 'bg-accent')}" type="button">Ação</button>
    </article>
    <article class="doc-color-card ${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', 'stack-tight', `theme-${altTheme}`)}">
      <h3>theme-${altTheme}</h3>
      <button class="${c('btn', 'bg-accent')}" type="button">Ação</button>
    </article>
  </div>
</section>`,
            functionalCode: `<html ${context.themeAttr}="default" ${context.modeAttr}="light">...</html>
<article class="${c(`theme-${altTheme}`)}">...</article>`,
            variations: [
                {
                    title: 'Escopo por atributo',
                    description: 'O tema pode ser aplicado em qualquer container.',
                    demo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}" ${context.themeAttr}="${altTheme}">
  <h3>${context.themeAttr}="${altTheme}"</h3>
  <button class="${c('btn', 'bg-accent')}" type="button">Ação local</button>
</section>`,
                },
                {
                    title: 'Escopo por classe',
                    description: 'Alias `.theme-*` com mesma semântica de tokens.',
                    demo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack', `theme-${altTheme}`)}">
  <h3>theme-${altTheme}</h3>
  <button class="${c('btn', 'bg-accent')}" type="button">Ação local</button>
</section>`,
                },
                {
                    title: 'Modo escuro',
                    description: 'Forçar dark mode local com o tema ativo.',
                    demo: `<section class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}" ${context.themeAttr}="${altTheme}" ${context.modeAttr}="dark">
  <h3>${context.modeAttr}="dark"</h3>
  <p class="${c('text-content-muted')}">Tema e modo podem coexistir no mesmo escopo.</p>
</section>`,
                },
            ],
            properties: [
                {
                    property: `[${context.themeAttr}="nome"]`,
                    when: 'Tema por escopo de atributo.',
                    effect: 'Troca tokens para aquele contexto.',
                    example: `${context.themeAttr}="${altTheme}"`,
                },
                {
                    property: '.theme-{nome}',
                    when: 'Tema por classe semântica.',
                    effect: 'Aplica o mesmo conjunto de tokens do atributo.',
                    example: `class="${c(`theme-${altTheme}`)}"`,
                },
                {
                    property: `[${context.modeAttr}="dark"] / .dark`,
                    when: 'Forçar modo escuro.',
                    effect: 'Ativa variantes dark do tema corrente.',
                    example: `${context.modeAttr}="dark"`,
                },
                {
                    property: '.theme-transition',
                    when: 'Troca visual suave entre temas.',
                    effect: 'Transição coordenada de cor e borda.',
                    example: `class="${c('theme-transition')}"`,
                },
            ],
            usage: [
                `Use ${context.themeAttr} na raiz para mudança global.`,
                'Use theme-* para áreas específicas com identidade própria.',
                'Persistir preferência de tema melhora continuidade da experiência.',
            ],
            avoid: [
                'Evite duplicar tokens por CSS custom em cada tela.',
                'Evite tema global quando apenas um container precisa variar.',
            ],
            accessibility: [
                'Valide contraste em modo claro e escuro.',
                'Evite ligar semântica de conteúdo a uma única cor de tema.',
            ],
            snippet: `<div ${context.themeAttr}="${altTheme}" ${context.modeAttr}="light" class="${c('surface', 'bg-surface', 'border-stroke-dim', 'stack')}">
  <h3>Tema local</h3>
  <button class="${c('btn', 'bg-accent')}" type="button">Executar</button>
</div>`,
        },
    ];
}

function buildPage(page, pages, context) {
    const pageAccentMap = {
        index: context.tokens.primary,
        intents: context.tokens.info,
        roles: context.tokens.secondary,
        button: context.tokens.success,
        forms: context.tokens.warning,
        disclosure: context.tokens.neutral,
        overlay: context.tokens.primary,
        layout: context.tokens.secondary,
        motion: context.tokens.info,
        atmosphere: context.tokens.success,
        themes: context.tokens.danger,
    };
    const pageAccent = pageAccentMap[page.slug] || context.tokens.primary;
    const quickCode = normalizeCode(page.functionalCode || page.functionalDemo || '');
    const snippet = normalizeCode(page.snippet || page.functionalCode || page.functionalDemo || '');

    return `<!DOCTYPE html>
<html lang="pt-BR" ${context.themeAttr}="default" ${context.modeAttr}="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.title)} - Skopos CORE Docs</title>
  <link rel="stylesheet" href="../dist/skopos.min.css?v=${cssVersion}" />
  <style>
    :root {
      --doc-space-1: calc(var(--${context.varPrefix}base-unit, 0.25rem) * 2);
      --doc-space-2: calc(var(--${context.varPrefix}base-unit, 0.25rem) * 3);
      --doc-space-3: calc(var(--${context.varPrefix}base-unit, 0.25rem) * 5);
      --doc-space-4: calc(var(--${context.varPrefix}base-unit, 0.25rem) * 7);
      --doc-max-inline: 88rem;
      --doc-page-accent: var(--${context.varPrefix}${context.tokens.primary});
      --doc-ring: color-mix(in srgb, var(--${context.varPrefix}brand), var(--${context.varPrefix}canvas) 20%);
      --doc-bg-gradient:
        radial-gradient(140% 120% at 0% 0%, color-mix(in srgb, var(--${context.varPrefix}brand), transparent 92%), transparent 65%),
        radial-gradient(140% 120% at 100% 100%, color-mix(in srgb, var(--${context.varPrefix}info), transparent 92%), transparent 65%),
        var(--${context.varPrefix}canvas);
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      min-block-size: 100vb;
      background: var(--doc-bg-gradient);
    }

    .doc-shell {
      inline-size: min(var(--doc-max-inline), 100% - (var(--doc-space-2) * 2));
      margin-inline: auto;
      padding-block: var(--doc-space-4);
      display: grid;
      gap: var(--doc-space-2);
    }

    .doc-nav {
      position: sticky;
      inset-block-start: 0;
      z-index: 10;
      padding: var(--doc-space-2);
      border: 1px solid var(--${context.varPrefix}stroke-dim);
      border-radius: var(--${context.varPrefix}radius);
      background: color-mix(in srgb, var(--${context.varPrefix}surface), transparent 12%);
      backdrop-filter: blur(10px);
      display: grid;
      gap: var(--doc-space-2);
      box-shadow: 0 12px 28px color-mix(in srgb, var(--${context.varPrefix}canvas), transparent 70%);
    }

    .doc-nav-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--doc-space-1);
    }

    .doc-nav-links {
      display: flex;
      flex-wrap: wrap;
      gap: var(--doc-space-1);
    }

    .doc-nav-links .${context.classPrefix}btn[aria-current='page'] {
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--doc-page-accent), transparent 20%);
    }

    .doc-hero,
    .doc-section {
      padding: var(--doc-space-3);
      border: 1px solid var(--${context.varPrefix}stroke-dim);
      border-radius: var(--${context.varPrefix}radius);
      background: color-mix(in srgb, var(--${context.varPrefix}surface), transparent 6%);
      display: grid;
      gap: var(--doc-space-2);
    }

    .doc-hero {
      position: relative;
      isolation: isolate;
      overflow: clip;
    }

    .doc-hero::before {
      content: '';
      position: absolute;
      inset: -18% -6% auto -6%;
      block-size: 75%;
      background:
        radial-gradient(70% 90% at 15% 10%, color-mix(in srgb, var(--doc-page-accent), transparent 76%), transparent 72%),
        radial-gradient(90% 120% at 100% 0%, color-mix(in srgb, var(--${context.varPrefix}brand), transparent 90%), transparent 72%);
      z-index: -1;
      pointer-events: none;
    }

    .doc-hero h1,
    .doc-section h2,
    .doc-card h3 {
      margin: 0;
      line-height: 1.15;
    }

    .doc-grid {
      display: grid;
      gap: var(--doc-space-2);
      grid-template-columns: repeat(1, minmax(0, 1fr));
    }

    .doc-card {
      padding: var(--doc-space-2);
      border: 1px solid var(--${context.varPrefix}stroke-dim);
      border-radius: var(--${context.varPrefix}radius);
      background: color-mix(in srgb, var(--${context.varPrefix}surface-elevated), transparent 10%);
      display: grid;
      gap: var(--doc-space-2);
      box-shadow: 0 8px 22px color-mix(in srgb, var(--${context.varPrefix}canvas), transparent 82%);
      transition: border-color 0.2s ease, translate 0.2s var(--${context.varPrefix}ease-spring);
    }

    .doc-card:hover {
      border-color: color-mix(in srgb, var(--doc-page-accent), var(--${context.varPrefix}stroke-dim) 60%);
      translate: 0 -1px;
    }

    .doc-card-head {
      display: grid;
      gap: calc(var(--doc-space-1) * 0.5);
    }

    .doc-card-head p {
      margin: 0;
      color: var(--${context.varPrefix}content-muted);
    }

    .doc-stage {
      display: grid;
      gap: var(--doc-space-2);
      padding: var(--doc-space-2);
      border: 1px dashed
        color-mix(in srgb, var(--doc-page-accent), var(--${context.varPrefix}stroke-dim) 65%);
      border-radius: var(--${context.varPrefix}radius);
      overflow: clip;
      background:
        linear-gradient(
          180deg,
          color-mix(in srgb, var(--doc-page-accent), transparent 96%),
          color-mix(in srgb, var(--${context.varPrefix}surface-sunken), var(--${context.varPrefix}canvas) 50%)
        );
    }

    .doc-code {
      margin: 0;
      border-radius: var(--${context.varPrefix}radius);
      border: 1px solid var(--${context.varPrefix}stroke-dim);
      padding: var(--doc-space-2);
      background: color-mix(in srgb, var(--${context.varPrefix}surface-sunken), transparent 8%);
      overflow-x: auto;
      white-space: pre-wrap;
    }

    .doc-code code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.875rem;
    }

    .doc-table-wrap {
      overflow-x: auto;
    }

    .doc-table {
      inline-size: 100%;
      border-collapse: collapse;
      border: 1px solid var(--${context.varPrefix}stroke-dim);
      border-radius: var(--${context.varPrefix}radius);
      overflow: hidden;
      background: var(--${context.varPrefix}surface);
    }

    .doc-table th,
    .doc-table td {
      text-align: left;
      padding: var(--doc-space-1) var(--doc-space-2);
      border-block-end: 1px solid var(--${context.varPrefix}stroke-dim);
      vertical-align: top;
    }

    .doc-table thead th {
      background: var(--${context.varPrefix}surface-elevated);
      color: var(--${context.varPrefix}content-main);
    }

    .doc-table tbody tr:last-child th,
    .doc-table tbody tr:last-child td {
      border-block-end: 0;
    }

    .doc-list {
      margin: 0;
      padding-inline-start: 1.15rem;
      display: grid;
      gap: 0.35rem;
      list-style: disc;
    }

    .doc-color-grid {
      display: grid;
      gap: var(--doc-space-2);
      grid-template-columns: repeat(1, minmax(0, 1fr));
    }

    .doc-color-card {
      min-inline-size: 0;
    }

    .doc-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-block-size: 2rem;
      padding-inline: 0.7rem;
      border: 1px solid currentColor;
      border-radius: 999px;
      font-size: 0.875rem;
      line-height: 1;
      white-space: nowrap;
    }

    .doc-dialog,
    .doc-popover,
    .doc-tooltip {
      color: var(--${context.varPrefix}content-main);
    }

    .doc-dialog {
      inline-size: min(34rem, 92vi);
      border: 1px solid var(--${context.varPrefix}stroke-strong);
      border-radius: var(--${context.varPrefix}radius);
      padding: var(--doc-space-3);
      background: var(--${context.varPrefix}surface-elevated);
      position: fixed;
      inset: 0;
      margin: auto;
      max-block-size: calc(100vb - (var(--doc-space-2) * 2));
      overflow: auto;
      z-index: 72;
    }

    dialog.doc-dialog:not([open]) {
      display: none;
    }

    body::before {
      content: '';
      position: fixed;
      inset: 0;
      z-index: 68;
      opacity: 0;
      pointer-events: none;
      background: color-mix(in srgb, var(--${context.varPrefix}canvas), transparent 45%);
      backdrop-filter: blur(0);
      transition: opacity 0.2s ease, backdrop-filter 0.2s ease;
    }

    body:has(dialog.doc-dialog[data-sk-state='open'])::before {
      opacity: 1;
      backdrop-filter: blur(4px);
    }

    .doc-dialog::backdrop {
      background: color-mix(in srgb, var(--${context.varPrefix}canvas), transparent 25%);
      backdrop-filter: blur(2px);
    }

    .doc-sheet {
      inset-inline: 0;
      inset-block-start: auto;
      inset-block-end: 0;
      margin-inline: auto;
      margin-block: 0;
      inline-size: min(40rem, 100%);
      border-end-start-radius: 0;
      border-end-end-radius: 0;
      max-block-size: min(90vb, 32rem);
    }

    .doc-popover {
      inline-size: min(22rem, 92vi);
      margin: 0;
      padding: var(--doc-space-2);
      border: 1px solid var(--${context.varPrefix}stroke-strong);
      border-radius: var(--${context.varPrefix}radius);
      background: var(--${context.varPrefix}surface-elevated);
    }

    .doc-popover[popover] {
      display: none;
      position: fixed;
      inset-block-start: var(--doc-popover-top, 20%);
      inset-inline-start: var(--doc-popover-left, 50%);
      translate: var(--doc-popover-translate-x, -50%) 0;
      box-shadow: var(--${context.varPrefix}elevation-4);
      z-index: 74;
      max-inline-size: min(24rem, calc(100vi - (var(--doc-space-2) * 2)));
    }

    .doc-popover[data-sk-popover-open='true'] {
      display: grid;
    }

    .doc-popover[popover]:popover-open {
      display: grid;
    }

    .doc-tooltip {
      inline-size: fit-content;
      max-inline-size: min(24rem, 100%);
      padding: 0.45rem 0.65rem;
      border-radius: calc(var(--${context.varPrefix}radius) * 0.75);
    }

    .doc-hover-tip {
      position: relative;
      inline-size: fit-content;
      display: inline-flex;
      align-items: center;
    }

    .doc-hover-tip .doc-tooltip {
      position: absolute;
      inset-block-start: calc(100% + 0.45rem);
      inset-inline-start: 0;
      opacity: 0;
      pointer-events: none;
      translate: 0 -0.25rem;
      transition: opacity 0.16s ease, translate 0.16s var(--${context.varPrefix}ease-spring);
      box-shadow: var(--${context.varPrefix}elevation-2);
    }

    .doc-hover-tip:hover .doc-tooltip,
    .doc-hover-tip:focus-within .doc-tooltip {
      opacity: 1;
      translate: 0 0;
    }

    .toast-container {
      position: fixed;
      z-index: 80;
      display: grid;
      gap: 0.65rem;
      pointer-events: none;
      inline-size: min(22rem, calc(100% - (var(--doc-space-2) * 2)));
    }

    .toast-top-right {
      inset-inline-end: var(--doc-space-2);
      inset-block-start: var(--doc-space-2);
    }

    .toast-top-left {
      inset-inline-start: var(--doc-space-2);
      inset-block-start: var(--doc-space-2);
    }

    .toast-bottom-right {
      inset-inline-end: var(--doc-space-2);
      inset-block-end: var(--doc-space-2);
    }

    .toast-bottom-left {
      inset-inline-start: var(--doc-space-2);
      inset-block-end: var(--doc-space-2);
    }

    .toast-top-center {
      inset-inline: 0;
      inset-block-start: var(--doc-space-2);
      margin-inline: auto;
    }

    .toast-bottom-center {
      inset-inline: 0;
      inset-block-end: var(--doc-space-2);
      margin-inline: auto;
    }

    .toast {
      pointer-events: auto;
      position: relative;
      display: grid;
      grid-template-columns: auto 1fr;
      align-items: start;
      gap: 0.7rem;
      padding: 0.9rem;
      padding-inline-end: 2.2rem;
      border: 1px solid var(--${context.varPrefix}stroke-strong);
      border-radius: var(--${context.varPrefix}radius);
      background: var(--${context.varPrefix}surface-elevated);
      color: var(--${context.varPrefix}content-main);
      box-shadow: var(--${context.varPrefix}elevation-3);
      opacity: 0;
      translate: 0 -0.4rem;
      transition: opacity 0.2s ease, translate 0.2s var(--${context.varPrefix}ease-spring);
    }

    .toast[data-sk-state='open'] {
      opacity: 1;
      translate: 0 0;
    }

    .toast-success {
      border-color: var(--${context.varPrefix}success);
      background: color-mix(in srgb, var(--${context.varPrefix}surface-elevated), var(--${context.varPrefix}success) 10%);
    }

    .toast-error {
      border-color: var(--${context.varPrefix}danger);
      background: color-mix(in srgb, var(--${context.varPrefix}surface-elevated), var(--${context.varPrefix}danger) 10%);
    }

    .toast-warning {
      border-color: var(--${context.varPrefix}warning);
      background: color-mix(in srgb, var(--${context.varPrefix}surface-elevated), var(--${context.varPrefix}warning) 10%);
    }

    .toast-info {
      border-color: var(--${context.varPrefix}info);
      background: color-mix(in srgb, var(--${context.varPrefix}surface-elevated), var(--${context.varPrefix}info) 10%);
    }

    .toast-icon {
      inline-size: 1.35rem;
      block-size: 1.35rem;
      display: grid;
      place-items: center;
      border-radius: 999px;
      background: color-mix(in srgb, currentColor, transparent 88%);
      font-size: 0.9rem;
      line-height: 1;
    }

    .toast-body {
      display: grid;
      gap: 0.28rem;
      min-inline-size: 0;
    }

    .toast:not(:has(.toast-icon)) {
      grid-template-columns: 1fr;
    }

    .toast-title {
      font-size: 0.94rem;
      line-height: 1.2;
    }

    .toast-message {
      font-size: 0.85rem;
      color: var(--${context.varPrefix}content-muted);
      line-height: 1.35;
    }

    .toast-footer {
      margin-block-start: 0.45rem;
      padding-block-start: 0.45rem;
      border-block-start: 1px solid
        color-mix(in srgb, var(--${context.varPrefix}stroke-dim), transparent 35%);
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .toast-footer-start {
      justify-content: flex-start;
    }

    .toast-footer-end {
      justify-content: flex-end;
    }

    .toast-action {
      font: inherit;
      font-size: 0.84rem;
      line-height: 1.25;
      color: var(--${context.varPrefix}brand);
      background: none;
      border: 0;
      padding: 0;
      margin: 0;
      text-decoration: underline;
      text-underline-offset: 0.2em;
      cursor: pointer;
    }

    .toast-action:hover,
    .toast-action:focus-visible {
      color: color-mix(
        in srgb,
        var(--${context.varPrefix}brand),
        var(--${context.varPrefix}content-main) 35%
      );
    }

    .toast-action-button {
      border: 1px solid var(--${context.varPrefix}stroke-dim);
      border-radius: calc(var(--${context.varPrefix}radius) * 0.75);
      background: var(--${context.varPrefix}surface);
      color: var(--${context.varPrefix}content-main);
      padding: 0.2rem 0.5rem;
      text-decoration: none;
    }

    .toast-action-link {
      display: inline-flex;
      align-items: center;
    }

    .toast-close {
      position: absolute;
      inset-inline-end: 0.4rem;
      inset-block-start: 0.4rem;
      inline-size: 1.5rem;
      block-size: 1.5rem;
      padding: 0;
      display: grid;
      place-items: center;
      font-size: 1.25rem;
      line-height: 1;
      border: 0;
      background: transparent;
      color: color-mix(in srgb, var(--${context.varPrefix}content-main), transparent 35%);
      box-shadow: none;
    }

    .toast-close:hover,
    .toast-close:focus-visible {
      color: var(--${context.varPrefix}content-main);
      background: color-mix(in srgb, var(--${context.varPrefix}surface), var(--${context.varPrefix}canvas) 30%);
    }

    .doc-min-block {
      min-block-size: 8rem;
    }

    .doc-empty {
      min-block-size: 10rem;
    }

    body[data-doc-page='index'] .doc-stage {
      border-style: solid;
    }

    body[data-doc-page='intents'] .doc-pill {
      font-weight: 600;
      letter-spacing: 0.01em;
    }

    body[data-doc-page='roles'] .doc-stage {
      background:
        linear-gradient(
          90deg,
          color-mix(in srgb, var(--doc-page-accent), transparent 97%),
          color-mix(in srgb, var(--${context.varPrefix}surface-sunken), var(--${context.varPrefix}canvas) 45%)
        );
    }

    body[data-doc-page='button'] .doc-stage .${context.classPrefix}btn {
      box-shadow: var(--${context.varPrefix}elevation-2);
    }

    body[data-doc-page='forms'] .doc-stage {
      align-items: start;
    }

    body[data-doc-page='forms'] .doc-stage form,
    body[data-doc-page='forms'] .doc-stage .${context.classPrefix}stack {
      inline-size: min(36rem, 100%);
    }

    body[data-doc-page='disclosure'] .doc-stage details {
      border-inline-start: 3px solid color-mix(in srgb, var(--doc-page-accent), transparent 30%);
      padding-inline-start: calc(var(--doc-space-1) + 0.1rem);
    }

    body[data-doc-page='overlay'] .doc-stage {
      align-items: start;
    }

    body[data-doc-page='layout'] .doc-stage .doc-empty,
    body[data-doc-page='layout'] .doc-stage .doc-min-block {
      border-style: dashed;
    }

    body[data-doc-page='motion'] .doc-stage [class*='motion-'] {
      transform-origin: 50% 60%;
    }

    body[data-doc-page='atmosphere'] .doc-card {
      overflow: clip;
    }

    body[data-doc-page='themes'] .doc-color-card {
      transition: transform 0.24s var(--${context.varPrefix}ease-spring);
    }

    body[data-doc-page='themes'] .doc-color-card:hover {
      transform: translateY(-2px);
    }

    @media (min-width: 50rem) {
      .doc-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .doc-color-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (min-width: 72rem) {
      .doc-color-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  </style>
</head>
<body
  class="${context.c('bg-canvas', 'text-content-main')}"
  data-doc-page="${page.slug}"
  style="--doc-page-accent: var(--${context.varPrefix}${pageAccent});"
>
  <main class="doc-shell">
    <nav class="doc-nav" aria-label="Navegação da documentação">
      <div class="doc-nav-head">
        <strong>Skopos CORE Docs</strong>
        <div class="${context.c('cluster')}">
          <button class="${context.c('btn')}" type="button" data-doc-mode-toggle>Alternar modo</button>
          <select class="${context.c('field')}" data-doc-theme-select aria-label="Tema global">
${context.themes.map((theme) => `            <option value="${theme}">${toLabel(theme)}</option>`).join('\n')}
          </select>
        </div>
      </div>
      <div class="doc-nav-links">
${renderLinks(pages, page.slug, context.c)}
      </div>
    </nav>

    <header class="doc-hero ${context.c('atmosphere-paper')}">
      <p class="${context.c('text-content-muted')}">${escapeHtml(page.category)}</p>
      <h1>${escapeHtml(page.title)}</h1>
      <p class="${context.c('text-content-muted')}">${escapeHtml(page.summary)}</p>
    </header>

    <section class="doc-section" aria-labelledby="demo-funcional">
      <h2 id="demo-funcional">Exemplo funcional</h2>
      <div class="doc-stage">
${page.functionalDemo}
      </div>
      <pre class="doc-code"><code>${escapeHtml(quickCode)}</code></pre>
    </section>

    <section class="doc-section" aria-labelledby="variacoes">
      <h2 id="variacoes">Variações</h2>
      <div class="doc-grid">
${renderVariations(page.variations)}
      </div>
    </section>

    <section class="doc-section" aria-labelledby="propriedades">
      <h2 id="propriedades">Propriedades</h2>
      <div class="doc-table-wrap">
        <table class="doc-table">
          <thead>
            <tr>
              <th scope="col">Propriedade</th>
              <th scope="col">Quando usar</th>
              <th scope="col">Efeito</th>
              <th scope="col">Exemplo</th>
            </tr>
          </thead>
          <tbody>
${renderProps(page.properties)}
          </tbody>
        </table>
      </div>
    </section>

    <section class="doc-section" aria-labelledby="boas-praticas">
      <h2 id="boas-praticas">Uso, Boas Práticas e O Que Evitar</h2>
      <div class="doc-grid">
        <article class="doc-card">
          <h3>Uso recomendado</h3>
          <ul class="doc-list">
${renderList(page.usage)}
          </ul>
        </article>
        <article class="doc-card">
          <h3>O que evitar</h3>
          <ul class="doc-list">
${renderList(page.avoid)}
          </ul>
        </article>
        <article class="doc-card">
          <h3>Acessibilidade</h3>
          <ul class="doc-list">
${renderList(page.accessibility)}
          </ul>
        </article>
      </div>
    </section>

    <section class="doc-section" aria-labelledby="snippet">
      <h2 id="snippet">Snippet de Referência</h2>
      <pre class="doc-code"><code>${escapeHtml(snippet)}</code></pre>
    </section>
  </main>

  <script src="./${runtimeFile}"></script>
</body>
</html>`;
}

function buildRuntimeScript(context) {
    return `(() => {
  const root = document.documentElement;
  const MODE_ATTR = '${context.modeAttr}';
  const THEME_ATTR = '${context.themeAttr}';
  const MODE_KEY = 'skopos-docs-mode';
  const THEME_KEY = 'skopos-docs-theme';
  const overlayControllers = new Map();
  let runtimeModule = null;
  let fallbackToastCounter = 0;
  const fallbackToastContainers = new Map();

  const modeToggles = () => Array.from(document.querySelectorAll('[data-doc-mode-toggle]'));
  const themeSelects = () => Array.from(document.querySelectorAll('[data-doc-theme-select]'));

  const readStorage = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const writeStorage = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage failures in restricted contexts.
    }
  };

  const applyMode = (mode) => {
    const next = mode === 'dark' ? 'dark' : 'light';
    root.setAttribute(MODE_ATTR, next);
    root.classList.toggle('dark', next === 'dark');
  };

  const applyTheme = (theme) => {
    if (!theme) return;
    root.setAttribute(THEME_ATTR, theme);
    themeSelects().forEach((select) => {
      select.value = theme;
    });
  };

  const isPopoverOpen = (element) => {
    if (!element) return false;
    try {
      if (typeof element.matches === 'function' && element.matches(':popover-open')) {
        return true;
      }
    } catch {
      // Ignore selector support issues.
    }
    return element.getAttribute('data-sk-popover-open') === 'true';
  };

  const popoverApiAvailable = (element) =>
    element && typeof element.showPopover === 'function' && typeof element.hidePopover === 'function';

  const ensureInitialOverlayState = () => {
    document.querySelectorAll('dialog.doc-dialog').forEach((dialog) => {
      dialog.removeAttribute('open');
      dialog.setAttribute('aria-hidden', 'true');
      dialog.removeAttribute('data-sk-state');
    });

    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      popover.setAttribute('aria-hidden', 'true');
      popover.setAttribute('data-sk-popover-open', 'false');
      popover.removeAttribute('data-sk-state');
    });
  };

  const wireNativeOverlaySync = () => {
    document.querySelectorAll('dialog.doc-dialog').forEach((dialog) => {
      dialog.addEventListener('close', () => {
        dialog.removeAttribute('data-sk-state');
        dialog.setAttribute('aria-hidden', 'true');
      });
    });

    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      popover.addEventListener('toggle', () => {
        const open = isPopoverOpen(popover);
        popover.setAttribute('aria-hidden', open ? 'false' : 'true');
        popover.setAttribute('data-sk-popover-open', open ? 'true' : 'false');
        if (open) popover.setAttribute('data-sk-state', 'open');
        else popover.removeAttribute('data-sk-state');
      });
    });
  };

  const createFallbackOverlay = (element) => {
    const isDialog = element.tagName.toLowerCase() === 'dialog';
    const isPopover = element.hasAttribute('popover');

    return {
      open() {
        element.setAttribute('data-sk-state', 'open');
        element.setAttribute('aria-hidden', 'false');

        if (isDialog) {
          element.setAttribute('open', '');
          return;
        }

        if (isPopover) {
          if (popoverApiAvailable(element) && !isPopoverOpen(element)) {
            try {
              element.showPopover();
              return;
            } catch {
              // Fallback to attribute-based state.
            }
          }
          element.setAttribute('data-sk-popover-open', 'true');
        }
      },
      close() {
        element.removeAttribute('data-sk-state');
        element.setAttribute('aria-hidden', 'true');

        if (isDialog) {
          if (typeof element.close === 'function') {
            try {
              element.close();
              return;
            } catch {
              // Continue with attribute fallback.
            }
          }
          element.removeAttribute('open');
          return;
        }

        if (isPopover) {
          if (popoverApiAvailable(element) && isPopoverOpen(element)) {
            try {
              element.hidePopover();
            } catch {
              // Continue with attribute fallback.
            }
          }
          element.setAttribute('data-sk-popover-open', 'false');
        }
      },
    };
  };

  const getOverlayController = (id) => {
    if (!id) return null;
    if (overlayControllers.has(id)) return overlayControllers.get(id);

    const element = document.getElementById(id);
    if (!element) return null;

    let controller = null;
    if (runtimeModule && typeof runtimeModule.Overlay === 'function') {
      const type = element.dataset.docOverlayType || (element.tagName.toLowerCase() === 'dialog' ? 'modal' : 'drawer');
      controller = new runtimeModule.Overlay(element, {
        type,
        closeOnBackdrop: element.hasAttribute('data-close-on-backdrop'),
      });
    } else {
      controller = createFallbackOverlay(element);
    }

    overlayControllers.set(id, controller);
    return controller;
  };

  const openDialogById = (id) => {
    const controller = getOverlayController(id);
    if (controller && typeof controller.open === 'function') {
      controller.open();
    }
  };

  const closeDialogByElement = (dialogElement) => {
    if (!dialogElement || !dialogElement.id) return;
    const controller = getOverlayController(dialogElement.id);
    if (controller && typeof controller.close === 'function') {
      controller.close();
    }
  };

  const positionPopoverNearTrigger = (trigger, popover) => {
    if (!trigger || !popover) return;

    const triggerRect = trigger.getBoundingClientRect();
    const viewportMargin = 12;
    const gap = 8;

    const wasOpen = isPopoverOpen(popover);
    if (!wasOpen) {
      popover.setAttribute('data-sk-popover-open', 'true');
      popover.style.visibility = 'hidden';
      popover.style.pointerEvents = 'none';
    }

    const popoverRect = popover.getBoundingClientRect();
    const fallbackWidth = Math.min(320, window.innerWidth - viewportMargin * 2);
    const fallbackHeight = 140;
    const popoverWidth = Math.max(220, popoverRect.width || fallbackWidth);
    const popoverHeight = Math.max(96, popoverRect.height || fallbackHeight);

    let left = triggerRect.left + triggerRect.width / 2;
    const minLeft = viewportMargin + popoverWidth / 2;
    const maxLeft = window.innerWidth - viewportMargin - popoverWidth / 2;
    left = Math.max(minLeft, Math.min(maxLeft, left));

    let top = triggerRect.bottom + gap;
    if (top + popoverHeight > window.innerHeight - viewportMargin) {
      top = Math.max(viewportMargin, triggerRect.top - popoverHeight - gap);
    }

    popover.style.setProperty('--doc-popover-left', left + 'px');
    popover.style.setProperty('--doc-popover-top', top + 'px');
    popover.style.setProperty('--doc-popover-translate-x', '-50%');

    if (!wasOpen) {
      popover.style.visibility = '';
      popover.style.pointerEvents = '';
      popover.setAttribute('data-sk-popover-open', 'false');
    }
  };

  const openPopoverById = (id, trigger) => {
    const popoverElement = document.getElementById(id);
    if (popoverElement) {
      positionPopoverNearTrigger(trigger, popoverElement);
    }

    const controller = getOverlayController(id);
    if (controller && typeof controller.open === 'function') {
      controller.open();
    }
  };

  const closePopoverById = (id) => {
    const controller = getOverlayController(id);
    if (controller && typeof controller.close === 'function') {
      controller.close();
    }
  };

  const closeAllPopovers = () => {
    document.querySelectorAll('.doc-popover[popover]').forEach((popover) => {
      closePopoverById(popover.id);
    });
  };

  const normalizeToastPosition = (position) => {
    const value = (position || 'top-right').trim().toLowerCase();
    const map = {
      'right-top': 'top-right',
      'center-top': 'top-center',
      'left-top': 'top-left',
      'right-bottom': 'bottom-right',
      'center-bottom': 'bottom-center',
      'left-bottom': 'bottom-left',
    };
    return map[value] || value;
  };

  const normalizeToastActionAlign = (align) => {
    const value = (align || 'end').trim().toLowerCase();
    if (value === 'left' || value === 'start') return 'start';
    return 'end';
  };

  const resolveToastDuration = (duration) => {
    if (!Number.isFinite(duration)) return 3200;
    if (duration === -1) return -1;
    return Math.max(0, Math.trunc(duration));
  };

  const shouldPrependToast = (_position) => true;

  const ensureFallbackToastContainer = (position) => {
    const existing = fallbackToastContainers.get(position);
    if (existing && existing.isConnected) {
      existing.className = 'toast-container toast-' + position;
      return existing;
    }

    const container = document.createElement('div');
    container.id = 'skopos-toast-container-' + position;
    container.setAttribute('aria-live', 'polite');
    container.setAttribute('aria-atomic', 'false');
    container.className = 'toast-container toast-' + position;
    document.body.appendChild(container);
    fallbackToastContainers.set(position, container);
    return container;
  };

  const fallbackNotify = (type, message, options = {}) => {
    const id = 'toast-fallback-' + ++fallbackToastCounter;
    const position = normalizeToastPosition(options.position || 'top-right');
    const duration = resolveToastDuration(options.duration);
    const dismissible = options.dismissible !== false;
    const actionAlign = normalizeToastActionAlign(options.actionAlign);
    const container = ensureFallbackToastContainer(position);

    const toast = document.createElement('div');
    toast.id = id;
    toast.className = 'toast toast-' + type + (options.className ? ' ' + options.className : '');
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');
    toast.setAttribute('aria-atomic', 'true');

    if (options.icon) {
      const icon = document.createElement('span');
      icon.className = 'toast-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = String(options.icon);
      toast.appendChild(icon);
    }

    const body = document.createElement('div');
    body.className = 'toast-body';

    if (options.title) {
      const title = document.createElement('strong');
      title.className = 'toast-title';
      title.textContent = String(options.title);
      body.appendChild(title);
    }

    const text = document.createElement('div');
    text.className = 'toast-message';
    text.textContent = String(options.description || message);
    body.appendChild(text);
    toast.appendChild(body);

    const dismiss = () => {
      toast.removeAttribute('data-sk-state');
      window.setTimeout(() => {
        toast.remove();
        if (container && !container.hasChildNodes()) {
          container.remove();
          fallbackToastContainers.delete(position);
        }
        if (typeof options.onDismiss === 'function') options.onDismiss(id);
      }, 260);
    };

    if (options.action && options.action.label) {
      const footer = document.createElement('div');
      footer.className = 'toast-footer toast-footer-' + actionAlign;

      const actionKind =
        options.action.kind === 'button' ? 'button' : 'link';
      const action =
        actionKind === 'button'
          ? document.createElement('button')
          : document.createElement('a');

      if (actionKind === 'button') {
        action.type = 'button';
        action.className = 'toast-action toast-action-button';
      } else {
        action.className = 'toast-action toast-action-link';
        action.href = options.action.href || '#';
        if (options.action.target) action.target = options.action.target;
        if (options.action.rel) action.rel = options.action.rel;
      }

      action.textContent = String(options.action.label);
      action.addEventListener('click', (event) => {
        if (
          actionKind === 'link' &&
          (!options.action.href || typeof options.action.onClick === 'function')
        ) {
          event.preventDefault();
        }

        if (typeof options.action.onClick === 'function') options.action.onClick(id);
        if (options.action.dismiss !== false) dismiss();
      });

      footer.appendChild(action);
      body.appendChild(footer);
    }

    if (dismissible) {
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'toast-close';
      close.setAttribute('aria-label', 'Close notification');
      close.textContent = '×';
      close.addEventListener('click', dismiss);
      toast.appendChild(close);
    }

    if (shouldPrependToast(position)) {
      container.prepend(toast);
    } else {
      container.appendChild(toast);
    }
    requestAnimationFrame(() => {
      toast.setAttribute('data-sk-state', 'open');
    });

    if (duration !== -1) {
      window.setTimeout(dismiss, duration);
    }

    return id;
  };

  const notify = (type, message, options = {}) => {
    if (runtimeModule && typeof runtimeModule.notify === 'function') {
      return runtimeModule.notify(type, message, options);
    }
    return fallbackNotify(type, message, options);
  };

  const readToastTriggerPayload = (trigger) => {
    const type = trigger.getAttribute('data-doc-toast-type') || 'info';
    const title = trigger.getAttribute('data-doc-toast-title');
    const description = trigger.getAttribute('data-doc-toast-description');
    const icon = trigger.getAttribute('data-doc-toast-icon');
    const actionLabel = trigger.getAttribute('data-doc-toast-action-label');
    const actionAlign = trigger.getAttribute('data-doc-toast-action-align');
    const actionKind = trigger.getAttribute('data-doc-toast-action-kind');
    const actionHref = trigger.getAttribute('data-doc-toast-action-href');
    const position = trigger.getAttribute('data-doc-toast-position');
    const durationRaw = Number(trigger.getAttribute('data-doc-toast-duration'));
    const duration = Number.isFinite(durationRaw) ? durationRaw : undefined;
    const message = description || title || 'Notificação';

    const options = {
      title: title || undefined,
      description: description || undefined,
      icon: icon || undefined,
      position: position || undefined,
      duration,
      actionAlign: actionAlign || undefined,
      action: actionLabel
        ? {
            label: actionLabel,
            kind: actionKind || undefined,
            href: actionHref || undefined,
            onClick: () =>
              notify('info', 'Ação executada', {
                title: 'Ação realizada',
                description: 'Você acionou: ' + actionLabel + '.',
                duration: 2000,
              }),
          }
        : undefined,
    };

    return { type, message, options };
  };

  const wireThemeControls = () => {
    const initialMode = readStorage(MODE_KEY);
    const initialTheme = readStorage(THEME_KEY);

    if (initialMode) applyMode(initialMode);
    if (initialTheme) applyTheme(initialTheme);

    modeToggles().forEach((button) => {
      button.addEventListener('click', () => {
        const current = root.getAttribute(MODE_ATTR) === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyMode(next);
        writeStorage(MODE_KEY, next);
      });
    });

    themeSelects().forEach((select) => {
      select.addEventListener('change', () => {
        applyTheme(select.value);
        writeStorage(THEME_KEY, select.value);
      });
    });
  };

  const wireInteractions = () => {
    document.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;

      const pressedToggle = target.closest('[data-doc-toggle-pressed]');
      if (pressedToggle) {
        const pressed = pressedToggle.getAttribute('aria-pressed') === 'true';
        pressedToggle.setAttribute('aria-pressed', String(!pressed));
        return;
      }

      const openDialogTrigger = target.closest('[data-doc-open-dialog]');
      if (openDialogTrigger) {
        const dialogId = openDialogTrigger.getAttribute('data-doc-open-dialog');
        if (dialogId) openDialogById(dialogId);
        return;
      }

      const closeDialogTrigger = target.closest('[data-doc-close-dialog]');
      if (closeDialogTrigger) {
        const dialog = closeDialogTrigger.closest('dialog');
        if (dialog) closeDialogByElement(dialog);
        return;
      }

      const openPopoverTrigger = target.closest('[data-doc-open-popover]');
      if (openPopoverTrigger) {
        const popoverId = openPopoverTrigger.getAttribute('data-doc-open-popover');
        if (popoverId) {
          const popoverElement = document.getElementById(popoverId);
          if (popoverElement) {
            positionPopoverNearTrigger(openPopoverTrigger, popoverElement);
          }
          const shouldUseNativeToggle =
            !!popoverElement &&
            popoverApiAvailable(popoverElement) &&
            openPopoverTrigger.hasAttribute('popovertarget');

          if (!shouldUseNativeToggle) {
            openPopoverById(popoverId, openPopoverTrigger);
          }
        }
        return;
      }

      const closePopoverTrigger = target.closest('[data-doc-close-popover]');
      if (closePopoverTrigger) {
        const popoverId = closePopoverTrigger.getAttribute('data-doc-close-popover');
        if (popoverId) closePopoverById(popoverId);
        return;
      }

      const toastTrigger = target.closest('[data-doc-toast]');
      if (toastTrigger) {
        const payload = readToastTriggerPayload(toastTrigger);
        notify(payload.type, payload.message, payload.options);
        return;
      }

      if (!target.closest('.doc-popover[popover]')) {
        closeAllPopovers();
      }
    });
  };

  const bootRuntime = async () => {
    try {
      runtimeModule = await import('../../runtime/dist/index.js');
      overlayControllers.clear();
    } catch {
      runtimeModule = null;
    }
  };

  ensureInitialOverlayState();
  wireNativeOverlaySync();
  wireThemeControls();
  wireInteractions();
  bootRuntime();
})();
`;
}

function cleanDocsDirectory(keepSet) {
    const entries = fs.readdirSync(docsDir, { withFileTypes: true });

    entries.forEach((entry) => {
        if (!entry.isFile()) return;
        const file = entry.name;
        if (file === '.DS_Store') return;

        const ext = path.extname(file).toLowerCase();
        const isDocArtifact = ext === '.html' || ext === '.js';
        if (!isDocArtifact) return;
        if (keepSet.has(file)) return;

        fs.unlinkSync(path.join(docsDir, file));
    });
}

async function generateDocs() {
    if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir, { recursive: true });

    const config = await loadConfig();
    const classPrefix = normalizePrefix(config?.components?.prefix || '');
    const varPrefix = classPrefix;
    const attrPrefix = classPrefix;
    const themeAttr = `data-${attrPrefix}theme`;
    const modeAttr = `data-${attrPrefix}mode`;
    const colors = collectColors(config);
    const themes = collectThemes(config);

    const tokens = {
        primary: pickColor(colors, ['brand', 'primary'], 'brand'),
        secondary: pickColor(colors, ['secondary'], 'brand'),
        success: pickColor(colors, ['success'], 'brand'),
        warning: pickColor(colors, ['warning'], 'brand'),
        danger: pickColor(colors, ['danger'], 'brand'),
        info: pickColor(colors, ['info'], 'brand'),
        neutral: pickColor(colors, ['neutral'], 'brand'),
        altTheme: themes.find((theme) => theme !== 'default') || 'default',
    };

    const c = (...tokensList) => tokensList.filter(Boolean).map((token) => `${classPrefix}${token}`).join(' ');

    const context = {
        classPrefix,
        varPrefix,
        attrPrefix,
        themeAttr,
        modeAttr,
        c,
        colors,
        themes,
        tokens,
    };

    const pages = createPages(context);
    const keepFiles = new Set([...pages.map((page) => `${page.slug}.html`), runtimeFile]);

    cleanDocsDirectory(keepFiles);

    pages.forEach((page) => {
        const html = buildPage(page, pages, context);
        fs.writeFileSync(path.join(docsDir, `${page.slug}.html`), html, 'utf8');
    });

    fs.writeFileSync(path.join(docsDir, runtimeFile), buildRuntimeScript(context), 'utf8');

    console.log(`✅ CORE docs gerados: ${pages.length} página(s).`);
    console.log(`🧹 Artefatos antigos removidos de docs/.`);
}

generateDocs();
