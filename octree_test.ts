/**
 * Octree Test — Almacenamiento espacial vs diccionario plano
 * Demuestra que en el octree los vecinos están físicamente ahí,
 * sin calcular todas las distancias.
 *
 * npx tsx src/core/evolution/memory/octree_test.ts
 */

import { SCMOctree } from './SCMOctree';
import { SemanticMemoryEntry } from './EvolutionMemory';

const octree = new SCMOctree();

// ─── Poblar con conceptos de tres dominios ────────────────────────────────────
// Usamos las coordenadas reales generadas por los embeddings
const concepts: SemanticMemoryEntry[] = [
    // Medicina — cluster compacto
    { concept: 'Alzheimer disease',         confidence: 60, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.82, y: 0.41, z: 0.60 } },
    { concept: 'amyloid beta aggregation',  confidence: 50, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.79, y: 0.38, z: 0.50 } },
    { concept: 'KLVFF peptide inhibitor',   confidence: 35, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.84, y: 0.44, z: 0.35 } },
    { concept: 'tau protein phosphorylation', confidence: 40, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.81, y: 0.42, z: 0.40 } },

    // Seguridad — cluster medio
    { concept: 'buffer overflow',           confidence: 55, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.35, y: 0.62, z: 0.55 } },
    { concept: 'memory corruption',         confidence: 45, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.33, y: 0.60, z: 0.45 } },
    { concept: 'kernel privilege escalation', confidence: 50, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.38, y: 0.65, z: 0.50 } },
    { concept: 'remote code execution',     confidence: 60, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.36, y: 0.63, z: 0.60 } },

    // Trading — cluster disperso
    { concept: 'trend',                     confidence: 50, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.05, y: 0.69, z: 0.50 } },
    { concept: 'bullish trend',             confidence: 40, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.00, y: 0.80, z: 0.40 } },
    { concept: 'bearish trend',             confidence: 35, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.02, y: 0.71, z: 0.35 } },
    { concept: 'risk management',           confidence: 50, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.42, y: 0.25, z: 0.50 } },
    { concept: 'signal confirmation',       confidence: 35, lastUpdated: Date.now(), supportingEvidence: [],
      coordinates: { x: 0.30, y: 0.19, z: 0.35 } },
];

console.log('\n═══════════════════════════════════════════════════════');
console.log('  SCM OCTREE — Almacenamiento Espacial 3D');
console.log('═══════════════════════════════════════════════════════\n');

// Insertar — cada concepto va a su posición en el espacio
for (const c of concepts) {
    octree.insert(c);
}

const stats = octree.stats();
console.log(`  Árbol construido:`);
console.log(`  → ${stats.nodes} nodos · ${stats.leaves} hojas · ${stats.items} items`);
console.log(`  → Profundidad máxima: ${stats.maxDepth}\n`);

// ─── Test 1: Vecinos por adjacencia espacial ──────────────────────────────────
console.log('─── Test 1: Vecinos de "buffer overflow" ─────────────────');
const neighbors = octree.nearestK({ x: 0.35, y: 0.62, z: 0.55 }, 4);
for (const { entry, distance } of neighbors) {
    const bar = '█'.repeat(Math.round((1 - Math.min(distance / 0.3, 1)) * 10)).padEnd(10);
    console.log(`  ${bar}  dist:${distance.toFixed(3)}  "${entry.concept}"`);
}

// ─── Test 2: Radio de búsqueda ────────────────────────────────────────────────
console.log('\n─── Test 2: Cluster medicina (radio 0.12) ────────────────');
const medCluster = octree.queryRadius({ x: 0.82, y: 0.41, z: 0.50 }, 0.12);
for (const { entry, distance } of medCluster) {
    console.log(`  dist:${distance.toFixed(3)}  "${entry.concept}"  conf:${entry.confidence}`);
}
console.log(`  → ${medCluster.length} conceptos en el cluster de medicina`);

// ─── Test 3: Movimiento en Z (consolidación) ──────────────────────────────────
console.log('\n─── Test 3: El concepto se mueve al ganar confianza ──────');
const evolving: SemanticMemoryEntry = {
    concept: 'new security pattern',
    confidence: 15,
    lastUpdated: Date.now(),
    supportingEvidence: [],
    coordinates: { x: 0.34, y: 0.61, z: 0.15 }  // Z bajo — emergente
};

octree.insert(evolving);
let vecinos = octree.nearestK(evolving.coordinates!, 3);
console.log('  Estado inicial (Z:0.15 — emergente):');
vecinos.forEach(({ entry, distance }) =>
    console.log(`    dist:${distance.toFixed(3)}  "${entry.concept}"`)
);

// El concepto gana confianza → se mueve en Z
evolving.coordinates!.z = 0.52;  // Z sube → más cerca del cluster de seguridad
evolving.confidence = 52;
octree.update(evolving);

vecinos = octree.nearestK(evolving.coordinates!, 3);
console.log('\n  Tras consolidación (Z:0.52 — consolidando):');
vecinos.forEach(({ entry, distance }) =>
    console.log(`    dist:${distance.toFixed(3)}  "${entry.concept}"`)
);
console.log('  → Los vecinos cambian porque el concepto se movió en el espacio\n');

// ─── Comparativa: nodos explorados ───────────────────────────────────────────
console.log('─── Eficiencia: nodos explorados ─────────────────────────');
console.log(`  Diccionario plano: compara con TODOS los ${concepts.length} conceptos`);
console.log(`  Octree:           solo explora los octantes que intersectan la esfera`);
console.log(`  Para ${concepts.length} items la diferencia es pequeña.`);
console.log(`  Para 1.000.000 items: plano O(n) vs octree O(log n)\n`);

console.log('═══════════════════════════════════════════════════════\n');
