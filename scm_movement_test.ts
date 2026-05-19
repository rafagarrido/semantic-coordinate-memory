/**
 * SCM Movement Test — Propiedad 3: Actualización Continua
 * Demuestra que los conceptos se mueven en el espacio 3D al ganar confianza.
 *
 * Analogía biológica: una memoria que se refuerza se consolida más profundamente (Z sube).
 * Un concepto nuevo "flota" en Z bajo. Al acumular evidencia, "se hunde" hacia Z alto.
 *
 * Ejecutar: npx tsx src/core/evolution/memory/scm_movement_test.ts
 */

import { MemoryEngine } from './MemoryEngine';

const engine = new MemoryEngine();
const AGENT = 'scm_movement_agent';
engine.initializeMemory(AGENT);

const concept = 'bullish reversal at key support';

console.log('\n═══════════════════════════════════════════════════════');
console.log('  SCM — MOVIMIENTO EN ESPACIO 3D POR REFUERZO');
console.log(`  Concepto: "${concept}"`);
console.log('  Z sube (se consolida) con cada evidencia añadida');
console.log('═══════════════════════════════════════════════════════\n');

const evidences = [
    'primera detección — señal débil',
    'confirmación con volumen bajo',
    'segunda vela confirmatoria',
    'soporte respetado tres veces',
    'divergencia RSI alcista',
    'patrón pin bar confirmado',
    'rotura con volumen alto',
    'retroceso al soporte superado',
];

console.log('  Iter  Evidencia                          Z      Cluster semántico');
console.log('  ─────────────────────────────────────────────────────────────────');

for (let i = 0; i < evidences.length; i++) {
    engine.updateSemanticMemory(AGENT, concept, evidences[i]);
    const entry = engine.getMemory(AGENT)?.deep.semanticKnowledge[concept];
    if (!entry?.coordinates) continue;

    const { x, y, z } = entry.coordinates;
    const bar = '▓'.repeat(Math.round(z * 16)).padEnd(16);
    const depth = z < 0.3 ? 'EMERGENTE' : z < 0.6 ? 'CONSOLIDANDO' : 'PROFUNDO';

    console.log(
        `  [${(i+1).toString().padStart(2)}]   ${evidences[i].padEnd(35)}` +
        `  ${z.toFixed(3)}  ${bar}  ${depth}`
    );
}

// ─── Demostrar que vecinos cambian al cambiar profundidad ─────────────────────
console.log('\n═══════════════════════════════════════════════════════');
console.log('  SCM — VECINOS CAMBIAN CON LA PROFUNDIDAD (Z)');
console.log('═══════════════════════════════════════════════════════\n');

// Poblar con más conceptos para ver el efecto
const otros = [
    { concept: 'support level break',         iters: 3 },
    { concept: 'trend reversal signal',        iters: 7 },
    { concept: 'key support hold',             iters: 5 },
    { concept: 'volume confirmation',          iters: 4 },
    { concept: 'RSI divergence bullish',       iters: 6 },
    { concept: 'pin bar reversal',             iters: 8 },
    { concept: 'high volume breakout',         iters: 2 },
];

for (const { concept: c, iters } of otros) {
    for (let i = 0; i < iters; i++) {
        engine.updateSemanticMemory(AGENT, c, 'evidencia');
    }
}

const finalEntry = engine.getMemory(AGENT)?.deep.semanticKnowledge[concept];
const finalConf = finalEntry?.confidence ?? 50;
const neighbors = engine.findSemanticNeighbors(AGENT, concept, 5, finalConf);

console.log(`  "${concept}" (conf final: ${finalConf}, Z: ${finalEntry?.coordinates?.z.toFixed(3)})`);
console.log('  Vecinos semánticos más próximos:\n');

for (const { entry, distance } of neighbors) {
    const proximity = Math.round((1 - Math.min(distance / 0.5, 1)) * 100);
    const bar = '█'.repeat(Math.round(proximity / 10)).padEnd(10);
    console.log(
        `    ${bar}  ${proximity}%  "${entry.concept}"` +
        `  [Z:${entry.coordinates?.z.toFixed(3) ?? '?'}  conf:${entry.confidence}]`
    );
}

// ─── Exportar mapa para visualización ────────────────────────────────────────
const map = engine.getSemanticMap(AGENT);
const exportPath = '/Users/rafa/EVO_System/04_INNOVACION/3D_SEMANTIC_MEMORY/scm_map.json';

import { writeFileSync } from 'fs';
writeFileSync(exportPath, JSON.stringify({
    timestamp: new Date().toISOString(),
    agent: AGENT,
    nodes: map.map(({ concept, coordinates, confidence }) => ({
        id: concept,
        x: coordinates.x,
        y: coordinates.y,
        z: coordinates.z,
        confidence,
        label: concept
    }))
}, null, 2));

console.log(`\n  Mapa 3D exportado → ${exportPath}`);
console.log(`  (${map.length} nodos en espacio semántico)\n`);
