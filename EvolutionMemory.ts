import { NormalizedTick, MarketPrice, MarketRegime } from '../../market/MarketDataTypes';
import { EvolutionDecision } from '../EvolutionEngine';
import { EmotionalState } from '../emotion/EmotionalState';

export interface InteractionRecord {
    agentId: string;
    timestamp: number;
    type: 'CONSENSUS' | 'CONFLICT' | 'VETO' | 'OVERRIDE';
    details: any;
}

export interface PatternEvent {
    timestamp: number;
    symbol: string;
    pattern: string;
    confidence: number;
}

export interface RegimeEvent {
    timestamp: number;
    regime: MarketRegime;
    duration: number;
}

export interface TradeRecord {
    timestamp: number;
    symbol: string;
    side: 'BUY' | 'SELL';
    price: number;
    pnl: number;
    exitReason: string;
}

export interface WorkingMemory {
    recentTicks: NormalizedTick[];
    shortTermHistory: NormalizedTick[]; // Phase E14-C
    microPatterns: string[];
    lastDecisions: EvolutionDecision[];
    emotionalSnapshot: EmotionalState;
    capacity: number;
}

export interface TacticalMemory {
    recentTrades: TradeRecord[];
    patternHistory: PatternEvent[];
    archetypeInteractions: InteractionRecord[];
    pnlTrajectory: number[];
    volatilityProfile: number[];
    capacity: number;
    decayRate: number;
}

export interface StrategicMemory {
    regimeHistory: RegimeEvent[];
    longTermPnL: number[];
    lineagePerformance: number[];
    mutationSuccessRates: number[];
    archetypeSuccessRates: Record<string, number>;
    capacity: number;
    consolidationInterval: number;
}

export interface EpisodicMemoryEntry {
    timestamp: number;
    event: string;
    pnlImpact: number;
    swarmState?: any;
    metaSignals?: string[];
    participants?: string[];
}

// SCM — Semantic Coordinate Memory
// X: domain cluster (hash del concepto → familia semántica)
// Y: especificidad (0=general, 1=muy específico)
// Z: profundidad de confianza (0=emergente, 1=consolidado)
export interface SemanticCoordinate {
    x: number; // 0–1
    y: number; // 0–1
    z: number; // 0–1
}

export interface SemanticMemoryEntry {
    concept: string;
    confidence: number;     // 0–100
    lastUpdated: number;
    supportingEvidence: string[];
    coordinates?: SemanticCoordinate; // SCM: posición en espacio semántico 3D
}

export interface DeepMemory {
    emotionalTimeline: EmotionalState[];
    episodicEvents: EpisodicMemoryEntry[];
    semanticKnowledge: Record<string, SemanticMemoryEntry>;
}

export interface EvolutionMemory {
    agentId: string;
    working: WorkingMemory;
    tactical: TacticalMemory;
    strategic: StrategicMemory;
    deep: DeepMemory; // Phase E14-D
    lastConsolidation: number;
}
