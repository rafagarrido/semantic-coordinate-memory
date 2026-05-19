
import { NormalizedTick } from '../../market/MarketDataTypes';
import {
    EvolutionMemory,
    StrategicMemory,
    EpisodicMemoryEntry
} from './EvolutionMemory';
import { EvolutionDecision } from '../EvolutionEngine';
import { EmotionalState, createDefaultEmotionalState } from '../emotion/EmotionalState';
import { EvolutionContext } from '../EvolutionInterfaces';

/**
 * PHASE E13: MemoryEngine
 * Manages hierarchical cognitive layers for agents.
 */
export class MemoryEngine {
    private memories: Map<string, EvolutionMemory> = new Map();
    private ctx?: EvolutionContext;

    constructor(ctx?: EvolutionContext) {
        this.ctx = ctx;
    }

    public initializeMemory(agentId: string): EvolutionMemory {
        const memory: EvolutionMemory = {
            agentId,
            lastConsolidation: Date.now(),
            working: {
                recentTicks: [],
                shortTermHistory: [],
                microPatterns: [],
                lastDecisions: [],
                emotionalSnapshot: createDefaultEmotionalState(),
                capacity: 50
            },
            tactical: {
                recentTrades: [],
                patternHistory: [],
                archetypeInteractions: [],
                pnlTrajectory: [],
                volatilityProfile: [],
                capacity: 200,
                decayRate: 0.01
            },
            strategic: {
                regimeHistory: [],
                longTermPnL: [],
                lineagePerformance: [],
                mutationSuccessRates: [],
                archetypeSuccessRates: {},
                capacity: 500,
                consolidationInterval: 3600000 // 1 hour
            },
            deep: {
                emotionalTimeline: [],
                episodicEvents: [],
                semanticKnowledge: {}
            }
        };
        this.memories.set(agentId, memory);
        return memory;
    }

    public getMemory(agentId: string): EvolutionMemory | undefined {
        return this.memories.get(agentId);
    }

    public updateWorkingMemory(agentId: string, tick: NormalizedTick, pattern?: string, decision?: EvolutionDecision) {
        const memory = this.memories.get(agentId);
        if (!memory) return;

        const wm = memory.working;

        if (tick) {
            wm.recentTicks.push(tick);
            if (wm.recentTicks.length > wm.capacity) wm.recentTicks.shift();

            // Phase E14-C: Maintain short-term history for Echo
            wm.shortTermHistory.push(tick);
            if (wm.shortTermHistory.length > 50) wm.shortTermHistory.shift();
        }

        if (pattern) {
            wm.microPatterns.push(pattern);
            if (wm.microPatterns.length > wm.capacity) wm.microPatterns.shift();
        }

        if (decision) {
            wm.lastDecisions.push(decision);
            if (wm.lastDecisions.length > wm.capacity) wm.lastDecisions.shift();
        }
    }

    public updateTacticalMemory(agentId: string, trade: any, interaction: any) {
        const memory = this.memories.get(agentId);
        if (!memory) return;

        const tm = memory.tactical;

        if (trade) {
            tm.recentTrades.push(trade);
            tm.pnlTrajectory.push(trade.pnl);
            if (tm.recentTrades.length > tm.capacity) tm.recentTrades.shift();
            if (tm.pnlTrajectory.length > tm.capacity) tm.pnlTrajectory.shift();
        }

        if (interaction) {
            tm.archetypeInteractions.push(interaction);
            if (tm.archetypeInteractions.length > tm.capacity) tm.archetypeInteractions.shift();
        }

        // Apply decay to emotional factors
        this.decayEmotionalMemory(agentId);
    }

    private decayEmotionalMemory(agentId: string) {
        const memory = this.memories.get(agentId);
        if (!memory) return;

        const et = memory.deep.emotionalTimeline;
        if (et.length === 0) return;

        // Most recent state
        const last = et[et.length - 1];

        // Decay parameters back toward equilibrium (50)
        last.aggression = last.aggression * 0.99 + 50 * 0.01;
        last.caution = last.caution * 0.99 + 50 * 0.01;
        last.euphoria = last.euphoria * 0.99 + 50 * 0.01;
        last.fear = last.fear * 0.95; // Fear decays faster
        last.stability = last.stability * 0.99 + 100 * 0.01;
        last.timestamp = Date.now();
    }

    public consolidateMemory(agentId: string, force: boolean = false) {
        const memory = this.memories.get(agentId);
        if (!memory) return;

        const tm = memory.tactical;
        const sm = memory.strategic;

        if (force || Date.now() - memory.lastConsolidation > sm.consolidationInterval) {
            console.log(`[MemoryEngine] 🧠 Consolidating memory for agent ${agentId}(Force: ${force})`);

            // Move tactical pnl average to long-term
            const avgPnl = tm.pnlTrajectory.reduce((a: number, b: number) => a + b, 0) / (tm.pnlTrajectory.length || 1);
            sm.longTermPnL.push(avgPnl);
            if (sm.longTermPnL.length > sm.capacity) sm.longTermPnL.shift();

            memory.lastConsolidation = Date.now();

            // Phase E14-D: Deep Consolidation
            this.consolidateDeepMemory(agentId);
        }
    }

    public recordEmotionalMemory(agentId: string, state: EmotionalState) {
        const mem = this.memories.get(agentId);
        if (!mem) return;

        mem.deep.emotionalTimeline.push({ ...state });
        if (mem.deep.emotionalTimeline.length > 100) mem.deep.emotionalTimeline.shift();
    }

    public recordEpisodicMemory(agentId: string, entry: EpisodicMemoryEntry) {
        const mem = this.memories.get(agentId);
        if (!mem) return;
        mem.deep.episodicEvents.push(entry);
    }

    public updateSemanticMemory(agentId: string, concept: string, evidence: string) {
        const mem = this.memories.get(agentId);
        if (!mem) return;

        if (!mem.deep.semanticKnowledge[concept]) {
            mem.deep.semanticKnowledge[concept] = {
                concept,
                confidence: 10,
                lastUpdated: Date.now(),
                supportingEvidence: []
            };
        }

        const knowledge = mem.deep.semanticKnowledge[concept];
        knowledge.supportingEvidence.push(evidence);
        knowledge.confidence = Math.min(100, knowledge.confidence + 5);
        knowledge.lastUpdated = Date.now();

        // SCM: actualizar coordenadas semánticas al modificar confianza
        knowledge.coordinates = this._computeCoordinates(concept, knowledge.confidence);
    }

    // ─── SCM: Semantic Coordinate Memory ───────────────────────────────────────

    private _computeCoordinates(concept: string, confidence: number): import('./EvolutionMemory').SemanticCoordinate {
        return {
            x: this._domainHash(concept),
            y: this._specificity(concept),
            z: Math.min(confidence / 100, 1.0)
        };
    }

    // X — hash del primer término → agrupa conceptos del mismo dominio semántico
    private _domainHash(concept: string): number {
        const firstWord = concept.toLowerCase().split(/\s+/)[0] || '';
        let hash = 0;
        for (let i = 0; i < firstWord.length; i++) {
            hash = (hash * 31 + firstWord.charCodeAt(i)) & 0xffff;
        }
        return hash / 0xffff;
    }

    // Y — especificidad: conceptos cortos son generales (Y bajo), largos son específicos (Y alto)
    private _specificity(concept: string): number {
        const wordCount = concept.trim().split(/\s+/).length;
        return Math.min(wordCount / 8, 1.0);
    }

    // Distancia euclidiana en espacio semántico 3D
    private _distance(
        a: import('./EvolutionMemory').SemanticCoordinate,
        b: import('./EvolutionMemory').SemanticCoordinate
    ): number {
        return Math.sqrt(
            Math.pow(a.x - b.x, 2) +
            Math.pow(a.y - b.y, 2) +
            Math.pow(a.z - b.z, 2)
        );
    }

    // Recuperar los k conceptos semánticamente más próximos a un concepto dado
    public findSemanticNeighbors(
        agentId: string,
        queryConcept: string,
        k: number = 5,
        queryConfidence: number = 50
    ): Array<{ entry: import('./EvolutionMemory').SemanticMemoryEntry; distance: number }> {
        const mem = this.memories.get(agentId);
        if (!mem) return [];

        const queryCoords = this._computeCoordinates(queryConcept, queryConfidence);
        const results: Array<{ entry: import('./EvolutionMemory').SemanticMemoryEntry; distance: number }> = [];

        for (const entry of Object.values(mem.deep.semanticKnowledge)) {
            if (entry.concept === queryConcept) continue;
            const coords = entry.coordinates ?? this._computeCoordinates(entry.concept, entry.confidence);
            const dist = this._distance(queryCoords, coords);
            results.push({ entry, distance: dist });
        }

        // Ordenar por proximidad (menor distancia = más similar)
        results.sort((a, b) => a.distance - b.distance);
        return results.slice(0, k);
    }

    // Snapshot del mapa semántico 3D completo de un agente
    public getSemanticMap(agentId: string): Array<{
        concept: string;
        coordinates: import('./EvolutionMemory').SemanticCoordinate;
        confidence: number;
    }> {
        const mem = this.memories.get(agentId);
        if (!mem) return [];

        return Object.values(mem.deep.semanticKnowledge).map(entry => ({
            concept: entry.concept,
            coordinates: entry.coordinates ?? this._computeCoordinates(entry.concept, entry.confidence),
            confidence: entry.confidence
        }));
    }

    public consolidateDeepMemory(agentId: string) {
        const mem = this.memories.get(agentId);
        if (!mem) return;

        // Summarize emotional trends into semantic knowledge or persistent states
        // For now, just ensure the timeline is capped
        if (mem.deep.emotionalTimeline.length > 50) {
            mem.deep.emotionalTimeline = mem.deep.emotionalTimeline.slice(-50);
        }
    }
}

// Default instance for legacy compatibility
export const memoryEngine = new MemoryEngine();
