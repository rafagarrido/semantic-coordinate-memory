/**
 * SCMOctree — Almacenamiento Espacial 3D para Semantic Coordinate Memory
 *
 * Un octree divide el espacio 3D en octantes recursivamente.
 * Cada nodo cubre una región cúbica del espacio semántico.
 * Los conceptos se almacenan EN su posición — no en un índice plano.
 *
 * La diferencia clave vs diccionario plano:
 *   Diccionario: guardar plano → recuperar calculando distancias
 *   Octree:      guardar en posición 3D → recuperar por vecindad inmediata
 */

import { SemanticCoordinate, SemanticMemoryEntry } from './EvolutionMemory';

// ─── Tipos internos ───────────────────────────────────────────────────────────

interface Vec3 { x: number; y: number; z: number; }

interface OctreeItem {
    coords: SemanticCoordinate;
    entry: SemanticMemoryEntry;
}

interface OctreeBounds {
    min: Vec3;
    max: Vec3;
}

// ─── Nodo del Octree ──────────────────────────────────────────────────────────

class OctreeNode {
    bounds: OctreeBounds;
    items: OctreeItem[] = [];
    children: OctreeNode[] | null = null;
    depth: number;

    private static readonly MAX_ITEMS = 4;   // máx items por hoja antes de dividir
    private static readonly MAX_DEPTH = 8;   // profundidad máxima del árbol

    constructor(bounds: OctreeBounds, depth = 0) {
        this.bounds = bounds;
        this.depth = depth;
    }

    // Centro del cubo
    get center(): Vec3 {
        return {
            x: (this.bounds.min.x + this.bounds.max.x) / 2,
            y: (this.bounds.min.y + this.bounds.max.y) / 2,
            z: (this.bounds.min.z + this.bounds.max.z) / 2,
        };
    }

    // ¿El punto está dentro de este nodo?
    contains(p: Vec3): boolean {
        return p.x >= this.bounds.min.x && p.x <= this.bounds.max.x &&
               p.y >= this.bounds.min.y && p.y <= this.bounds.max.y &&
               p.z >= this.bounds.min.z && p.z <= this.bounds.max.z;
    }

    // ¿La esfera de búsqueda intersecta este nodo?
    intersectsSphere(center: Vec3, radius: number): boolean {
        const dx = Math.max(this.bounds.min.x - center.x, 0, center.x - this.bounds.max.x);
        const dy = Math.max(this.bounds.min.y - center.y, 0, center.y - this.bounds.max.y);
        const dz = Math.max(this.bounds.min.z - center.z, 0, center.z - this.bounds.max.z);
        return dx * dx + dy * dy + dz * dz <= radius * radius;
    }

    // Insertar un item en este nodo (o en sus hijos)
    insert(item: OctreeItem): void {
        if (this.children !== null) {
            // Nodo interno — pasar al hijo correcto
            const child = this.getChild(item.coords);
            child?.insert(item);
            return;
        }

        // Nodo hoja — añadir aquí
        this.items.push(item);

        // Dividir si supera el límite y no hemos llegado a la profundidad máxima
        if (this.items.length > OctreeNode.MAX_ITEMS && this.depth < OctreeNode.MAX_DEPTH) {
            this.subdivide();
        }
    }

    // Dividir en 8 octantes hijos
    private subdivide(): void {
        const { min, max } = this.bounds;
        const c = this.center;

        this.children = [
            new OctreeNode({ min, max: c }, this.depth + 1),
            new OctreeNode({ min: { x: c.x, y: min.y, z: min.z }, max: { x: max.x, y: c.y, z: c.z } }, this.depth + 1),
            new OctreeNode({ min: { x: min.x, y: c.y, z: min.z }, max: { x: c.x, y: max.y, z: c.z } }, this.depth + 1),
            new OctreeNode({ min: { x: c.x, y: c.y, z: min.z }, max: { x: max.x, y: max.y, z: c.z } }, this.depth + 1),
            new OctreeNode({ min: { x: min.x, y: min.y, z: c.z }, max: { x: c.x, y: c.y, z: max.z } }, this.depth + 1),
            new OctreeNode({ min: { x: c.x, y: min.y, z: c.z }, max: { x: max.x, y: c.y, z: max.z } }, this.depth + 1),
            new OctreeNode({ min: { x: min.x, y: c.y, z: c.z }, max: { x: c.x, y: max.y, z: max.z } }, this.depth + 1),
            new OctreeNode({ min: c, max }, this.depth + 1),
        ];

        // Redistribuir items actuales a los hijos
        for (const item of this.items) {
            const child = this.getChild(item.coords);
            child?.insert(item);
        }
        this.items = []; // nodo interno ya no guarda items directamente
    }

    // ¿A qué hijo pertenece este punto?
    private getChild(p: Vec3): OctreeNode | null {
        if (!this.children) return null;
        const c = this.center;
        const ix = p.x >= c.x ? 1 : 0;
        const iy = p.y >= c.y ? 1 : 0;
        const iz = p.z >= c.z ? 1 : 0;
        return this.children[ix * 4 + iy * 2 + iz] ?? null;
    }

    // Buscar todos los items dentro de radio r del punto center
    queryRadius(center: Vec3, radius: number, results: OctreeItem[]): void {
        if (!this.intersectsSphere(center, radius)) return;

        if (this.children !== null) {
            for (const child of this.children) {
                child.queryRadius(center, radius, results);
            }
        } else {
            for (const item of this.items) {
                const d = dist3d(center, item.coords);
                if (d <= radius) results.push(item);
            }
        }
    }

    // Estadísticas del árbol
    stats(): { nodes: number; leaves: number; items: number; maxDepth: number } {
        if (this.children === null) {
            return { nodes: 1, leaves: 1, items: this.items.length, maxDepth: this.depth };
        }
        const s = { nodes: 1, leaves: 0, items: 0, maxDepth: this.depth };
        for (const child of this.children) {
            const cs = child.stats();
            s.nodes += cs.nodes;
            s.leaves += cs.leaves;
            s.items += cs.items;
            s.maxDepth = Math.max(s.maxDepth, cs.maxDepth);
        }
        return s;
    }
}

// ─── Distancia euclidiana 3D ──────────────────────────────────────────────────

function dist3d(a: Vec3, b: Vec3): number {
    return Math.sqrt(
        Math.pow(a.x - b.x, 2) +
        Math.pow(a.y - b.y, 2) +
        Math.pow(a.z - b.z, 2)
    );
}

// ─── SCMOctree — API pública ──────────────────────────────────────────────────

export class SCMOctree {
    private root: OctreeNode;
    private count = 0;

    constructor(bounds: OctreeBounds = { min: { x: 0, y: 0, z: 0 }, max: { x: 1, y: 1, z: 1 } }) {
        this.root = new OctreeNode(bounds);
    }

    /**
     * Insertar un concepto en su posición semántica 3D.
     * El concepto queda almacenado EN las coordenadas — no en un índice plano.
     */
    insert(entry: SemanticMemoryEntry): void {
        if (!entry.coordinates) return;
        this.root.insert({ coords: entry.coordinates, entry });
        this.count++;
    }

    /**
     * Actualizar un concepto existente (re-insertar con nuevas coordenadas).
     * Si Z cambia (más confianza) → el concepto se mueve en el espacio.
     */
    update(entry: SemanticMemoryEntry): void {
        // En un octree puro, actualizar implica re-insertar.
        // Para producción: marcar como obsoleto y re-insertar.
        this.insert(entry);
    }

    /**
     * Recuperar los k vecinos más próximos a un concepto dado.
     * La búsqueda empieza con radio pequeño y se expande hasta encontrar k items.
     *
     * CLAVE: los vecinos se encuentran por adjacencia espacial — no recorriendo
     * todos los items. Solo se exploran los nodos que intersectan con la esfera.
     */
    nearestK(
        coords: SemanticCoordinate,
        k: number = 5
    ): Array<{ entry: SemanticMemoryEntry; distance: number }> {
        let radius = 0.1;
        let results: OctreeItem[] = [];

        // Expandir radio hasta encontrar k vecinos (o agotar el espacio)
        while (results.length < k && radius <= 2.0) {
            results = [];
            this.root.queryRadius(coords, radius, results);
            radius *= 2;
        }

        return results
            .map(item => ({ entry: item.entry, distance: dist3d(coords, item.coords) }))
            .sort((a, b) => a.distance - b.distance)
            .slice(0, k);
    }

    /**
     * Recuperar todos los conceptos dentro de radio r.
     * Sin recorrer todo el espacio — solo los octantes relevantes.
     */
    queryRadius(
        coords: SemanticCoordinate,
        radius: number
    ): Array<{ entry: SemanticMemoryEntry; distance: number }> {
        const results: OctreeItem[] = [];
        this.root.queryRadius(coords, radius, results);
        return results
            .map(item => ({ entry: item.entry, distance: dist3d(coords, item.coords) }))
            .sort((a, b) => a.distance - b.distance);
    }

    /**
     * Exportar todos los items como lista de puntos 3D.
     */
    toPointCloud(): Array<{ concept: string; coordinates: SemanticCoordinate; confidence: number }> {
        const all: OctreeItem[] = [];
        this.root.queryRadius({ x: 0.5, y: 0.5, z: 0.5 }, 2.0, all);
        return all.map(({ entry }) => ({
            concept: entry.concept,
            coordinates: entry.coordinates!,
            confidence: entry.confidence
        }));
    }

    get size(): number { return this.count; }

    stats() { return this.root.stats(); }
}
