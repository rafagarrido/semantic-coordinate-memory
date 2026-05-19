/**
 * SCM Test — Semantic Coordinate Memory
 * Prueba la recuperación semántica 3D vs búsqueda plana por clave exacta
 *
 * Ejecutar: npx ts-node src/core/evolution/memory/scm_test.ts
 */

import { MemoryEngine } from './MemoryEngine';

const engine = new MemoryEngine();
const AGENT = 'scm_test_agent';

// ─── Poblar memoria semántica con conceptos de distintos dominios ─────────────
engine.initializeMemory(AGENT);

const concepts: Array<{ concept: string; evidence: string; iterations: number }> = [
    // Dominio: tendencia de mercado
    { concept: 'trend',                              evidence: 'precio sobre media móvil',     iterations: 8 },
    { concept: 'bullish trend',                      evidence: 'máximos crecientes confirmados', iterations: 6 },
    { concept: 'bearish trend',                      evidence: 'mínimos decrecientes',          iterations: 5 },
    { concept: 'bullish trend reversal',             evidence: 'divergencia RSI alcista',       iterations: 3 },
    { concept: 'bullish trend reversal at support',  evidence: 'pin bar en soporte clave',      iterations: 2 },

    // Dominio: patrón de vela
    { concept: 'pattern',                            evidence: 'formación identificada',        iterations: 7 },
    { concept: 'hammer pattern',                     evidence: 'sombra inferior larga',         iterations: 5 },
    { concept: 'hammer pattern at support level',    evidence: 'confirmación con volumen',      iterations: 4 },

    // Dominio: riesgo
    { concept: 'risk',                               evidence: 'exposición evaluada',           iterations: 6 },
    { concept: 'risk management',                    evidence: 'stop loss aplicado',            iterations: 8 },
    { concept: 'risk management in volatile market', evidence: 'reducción de tamaño posición',  iterations: 3 },

    // Dominio: señal
    { concept: 'signal',                             evidence: 'trigger detectado',             iterations: 9 },
    { concept: 'signal confirmation',                evidence: 'segunda vela confirma',         iterations: 5 },
];

// Añadir a memoria con múltiples iteraciones para variar confianza
for (const { concept, evidence, iterations } of concepts) {
    for (let i = 0; i < iterations; i++) {
        engine.updateSemanticMemory(AGENT, concept, evidence);
    }
}

// ─── Visualizar el mapa semántico 3D ─────────────────────────────────────────
console.log('\n═══════════════════════════════════════════════════════');
console.log('  SCM — MAPA SEMÁNTICO 3D');
console.log('  X=dominio  Y=especificidad  Z=confianza');
console.log('═══════════════════════════════════════════════════════\n');

const map = engine.getSemanticMap(AGENT);
map.sort((a, b) => a.coordinates.x - b.coordinates.x);

for (const { concept, coordinates, confidence } of map) {
    const bar = '█'.repeat(Math.round(confidence / 10));
    console.log(
        `  [X:${coordinates.x.toFixed(3)} Y:${coordinates.y.toFixed(3)} Z:${coordinates.z.toFixed(3)}]` +
        `  conf:${confidence.toString().padStart(3)}  ${bar.padEnd(10)}  "${concept}"`
    );
}

// ─── Test de recuperación semántica ──────────────────────────────────────────
console.log('\n═══════════════════════════════════════════════════════');
console.log('  SCM — RECUPERACIÓN POR PROXIMIDAD 3D');
console.log('═══════════════════════════════════════════════════════\n');

const queries = [
    { q: 'bullish reversal',           conf: 50 },
    { q: 'risk in trending market',    conf: 30 },
    { q: 'candle signal at support',   conf: 40 },
];

for (const { q, conf } of queries) {
    console.log(`  Query: "${q}" (conf estimada: ${conf})`);
    const neighbors = engine.findSemanticNeighbors(AGENT, q, 4, conf);
    for (const { entry, distance } of neighbors) {
        const bar = '▓'.repeat(Math.round((1 - Math.min(distance, 1)) * 8));
        console.log(
            `    dist:${distance.toFixed(3)}  ${bar.padEnd(8)}  "${entry.concept}"` +
            `  (conf:${entry.confidence})`
        );
    }
    console.log();
}

// ─── Comparación: búsqueda plana vs SCM ──────────────────────────────────────
console.log('═══════════════════════════════════════════════════════');
console.log('  PLANA vs SCM — búsqueda de "bullish momentum"');
console.log('═══════════════════════════════════════════════════════\n');

const flatResult = engine.getMemory(AGENT)?.deep.semanticKnowledge['bullish momentum'];
console.log(`  Búsqueda plana: ${flatResult ? `"${flatResult.concept}"` : 'NO ENCONTRADO (clave exacta no existe)'}`);

console.log('  Búsqueda SCM:');
const scmResult = engine.findSemanticNeighbors(AGENT, 'bullish momentum', 3, 40);
for (const { entry, distance } of scmResult) {
    console.log(`    → "${entry.concept}"  (distancia: ${distance.toFixed(3)})`);
}

console.log('\n  → SCM encuentra conceptos relacionados aunque la clave exacta no exista.\n');
