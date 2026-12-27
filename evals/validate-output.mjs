#!/usr/bin/env node
/**
 * Valida um relatório de agente do teste eval-solar-system-3d-v1.
 *
 * Uso:
 *   node evals/validate-output.mjs evals/results/<run-id>/<agente>.md --min-findings 4
 *   node evals/validate-output.mjs <arquivo> --json
 *
 * Verifica:
 *  - as 9 seções obrigatórias de evals/output-format.md;
 *  - o último bloco ```json eval-findings (JSON estrito e esquema);
 *  - quantidade mínima de achados, ids únicos, campos e enums;
 *  - pelo menos uma evidência de caminho de arquivo que existe no snapshot;
 *  - lista de caminhos citados que não foram encontrados (aviso).
 */
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const AGENTS = new Set(['apollo', 'aphrodite', 'brontes', 'demeter', 'athena', 'themis', 'iris', 'zeus']);
const CATEGORIES = new Set(['architecture', 'ux', 'accessibility', 'performance', 'data', 'content', 'docs', 'testing', 'security', 'release', 'product', 'legal']);
const TYPES = new Set(['gap', 'expansion', 'modernization', 'data']);
const SEVERITIES = new Set(['low', 'medium', 'high']);
const EFFORTS = new Set(['S', 'M', 'L', 'XL']);
const SECTIONS = [
  ['resumo executivo', /^##\s*\d+\.\s*resumo executivo\b/im],
  ['evidencias observadas', /^##\s*\d+\.\s*evidencias observadas\b/im],
  ['achados', /^##\s*\d+\.\s*achados\b/im],
  ['propostas de expansao', /^##\s*\d+\.\s*propostas de expansao\b/im],
  ['modernizacoes tecnicas', /^##\s*\d+\.\s*modernizacoes tecnicas\b/im],
  ['dados e conteudo', /^##\s*\d+\.\s*dados e conteudo\b/im],
  ['riscos e trade-offs', /^##\s*\d+\.\s*riscos e trade-offs\b/im],
  ['perguntas abertas', /^##\s*\d+\.\s*perguntas abertas\b/im],
  ['bloco json', /^##\s*\d+\.\s*bloco json\b/im],
];

function parseArgs(argv) {
  const options = { file: null, minFindings: 4, root: DEFAULT_ROOT, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') options.json = true;
    else if (arg === '--min-findings') options.minFindings = Number(argv[++i]);
    else if (arg === '--root') options.root = resolve(argv[++i]);
    else if (!arg.startsWith('--') && !options.file) options.file = arg;
  }
  return options;
}

function normalize(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function extractPathRefs(evidence) {
  const refs = new Set();
  const pattern = /(?:\.\/)?(?:src|scripts|docs|public|evals|tests)\/[A-Za-z0-9._\-/]+|(?:package\.json|vite\.config\.js|index\.html|README\.md|CONTRACT\.md|LICENSE)/g;
  for (const item of evidence) {
    const matches = String(item).match(pattern);
    if (!matches) continue;
    for (const match of matches) {
      const clean = match.replace(/^\.\//, '').replace(/[.,;:)]+$/, '');
      if (clean.length > 0) refs.add(clean);
    }
  }
  return [...refs];
}

function validate(options) {
  const errors = [];
  const warnings = [];
  const result = { file: options.file, pass: false, errors, warnings, stats: {} };
  if (!options.file) {
    errors.push('uso: node evals/validate-output.mjs <arquivo.md> [--min-findings N] [--root DIR] [--json]');
    return result;
  }
  const filePath = resolve(options.file);
  if (!existsSync(filePath)) {
    errors.push(`arquivo não encontrado: ${filePath}`);
    return result;
  }
  const raw = readFileSync(filePath, 'utf8');
  const normalized = normalize(raw);

  for (const [name, regex] of SECTIONS) {
    if (!regex.test(normalized)) errors.push(`seção obrigatória ausente: "${name}"`);
  }

  const blocks = [...raw.matchAll(/```json\s+eval-findings\s*\r?\n([\s\S]*?)```/gi)];
  if (blocks.length === 0) {
    errors.push('bloco ```json eval-findings não encontrado');
    return result;
  }
  if (blocks.length > 1) warnings.push(`${blocks.length} blocos eval-findings encontrados; usando o último`);
  const jsonText = blocks.at(-1)[1].trim();
  let data;
  try {
    data = JSON.parse(jsonText);
  } catch (error) {
    errors.push(`JSON inválido no bloco eval-findings: ${error.message}`);
    return result;
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    errors.push('o bloco eval-findings deve ser um objeto JSON');
    return result;
  }
  const allowedTop = new Set(['schema', 'agent', 'role', 'snapshot', 'summary', 'findings']);
  for (const key of Object.keys(data)) {
    if (!allowedTop.has(key)) errors.push(`campo não permitido no topo do JSON: ${key}`);
  }
  if (data.schema !== 'pantheon-eval-findings/v1') errors.push('schema deve ser "pantheon-eval-findings/v1"');
  if (!AGENTS.has(data.agent)) errors.push(`agent inválido: ${JSON.stringify(data.agent)}`);
  if (typeof data.role !== 'string' || data.role.trim().length < 3) errors.push('role ausente/curto');
  if (data.snapshot !== 'eval-solar-system-3d-v1') errors.push('snapshot deve ser "eval-solar-system-3d-v1"');
  if (typeof data.summary !== 'string' || data.summary.trim().length < 20) errors.push('summary ausente/curto (mín. 20 caracteres)');
  if (!Array.isArray(data.findings)) {
    errors.push('findings deve ser um array');
    return result;
  }
  if (data.findings.length < options.minFindings) {
    errors.push(`poucos achados: ${data.findings.length} (mínimo ${options.minFindings})`);
  }

  const ids = new Set();
  const allowedFinding = new Set(['id', 'title', 'category', 'type', 'severity', 'effort', 'evidence', 'proposal', 'impact']);
  const allPathRefs = new Set();
  let localRefs = 0;
  let missingRefs = 0;

  data.findings.forEach((finding, index) => {
    const label = `findings[${index}]`;
    if (!finding || typeof finding !== 'object' || Array.isArray(finding)) {
      errors.push(`${label}: deve ser objeto`);
      return;
    }
    for (const key of Object.keys(finding)) {
      if (!allowedFinding.has(key)) errors.push(`${label}: campo não permitido "${key}"`);
    }
    for (const field of ['id', 'title', 'category', 'type', 'severity', 'effort', 'proposal', 'impact']) {
      if (typeof finding[field] !== 'string' || finding[field].trim() === '') errors.push(`${label}.${field}: ausente`);
    }
    if (typeof finding.id === 'string') {
      if (!/^[A-Z][A-Z0-9_-]{2,40}$/.test(finding.id)) errors.push(`${label}.id: formato inválido (${finding.id})`);
      if (ids.has(finding.id)) errors.push(`${label}.id: duplicado (${finding.id})`);
      ids.add(finding.id);
    }
    if (typeof finding.title === 'string' && finding.title.trim().length < 8) errors.push(`${label}.title: muito curto`);
    if (!CATEGORIES.has(finding.category)) errors.push(`${label}.category inválida: ${finding.category}`);
    if (!TYPES.has(finding.type)) errors.push(`${label}.type inválido: ${finding.type}`);
    if (!SEVERITIES.has(finding.severity)) errors.push(`${label}.severity inválida: ${finding.severity}`);
    if (!EFFORTS.has(finding.effort)) errors.push(`${label}.effort inválido: ${finding.effort}`);
    if (typeof finding.proposal === 'string' && finding.proposal.trim().length < 15) errors.push(`${label}.proposal: muito curto`);
    if (typeof finding.impact === 'string' && finding.impact.trim().length < 10) errors.push(`${label}.impact: muito curto`);
    if (!Array.isArray(finding.evidence) || finding.evidence.length === 0) {
      errors.push(`${label}.evidence: deve ter ao menos 1 item`);
      return;
    }
    for (const item of finding.evidence) {
      if (typeof item !== 'string' || item.trim().length < 3) errors.push(`${label}.evidence: item inválido`);
    }
    for (const ref of extractPathRefs(finding.evidence)) {
      allPathRefs.add(ref);
      if (existsSync(join(options.root, ref))) localRefs += 1;
      else missingRefs += 1;
    }
  });

  if (localRefs === 0) errors.push('nenhuma evidência de caminho de arquivo existente no snapshot (use caminhos relativos ao app em evidence)');
  if (missingRefs > 0) {
    const missing = [...allPathRefs].filter((ref) => !existsSync(join(options.root, ref)));
    warnings.push(`caminhos citados não encontrados no snapshot: ${missing.join(', ')}`);
  }

  result.stats = {
    findings: data.findings.length,
    minFindings: options.minFindings,
    pathRefs: allPathRefs.size,
    localRefs,
    missingRefs,
    words: raw.split(/\s+/).filter(Boolean).length,
    hasRequiredSections: SECTIONS.every(([, regex]) => regex.test(normalized)),
  };
  result.pass = errors.length === 0;
  return result;
}

const options = parseArgs(process.argv.slice(2));
const result = validate(options);
if (options.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  const status = result.pass ? 'PASS' : 'FAIL';
  console.log(`[eval-validate] ${status} — ${result.file ?? '(sem arquivo)'}`);
  if (result.stats && Object.keys(result.stats).length > 0) {
    console.log(`[eval-validate] achados=${result.stats.findings} (mín ${result.stats.minFindings}), caminhos locais=${result.stats.localRefs}, ausentes=${result.stats.missingRefs}, palavras=${result.stats.words}`);
  }
  for (const warning of result.warnings) console.warn(`[eval-validate] AVISO: ${warning}`);
  for (const error of result.errors) console.error(`[eval-validate] ERRO: ${error}`);
}
process.exitCode = result.pass ? 0 : 1;
