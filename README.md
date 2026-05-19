# Semantic-Coordinate Memory (SCM)

Reference implementation for the paper:

**"Semantic-Coordinate Memory: A 3D Addressing Architecture Where Physical Proximity Encodes Semantic Distance"**  
Rafael Garrido Ochoa  
Zenodo DOI: [10.5281/zenodo.20289793](https://doi.org/10.5281/zenodo.20289793)

---

## What is SCM?

Semantic-Coordinate Memory (SCM) is a memory architecture where 3D spatial coordinates encode semantic distance. Semantically similar concepts occupy physically proximate positions in (X, Y, Z) space, making retrieval a function of spatial navigation rather than index lookup.

**Formal definition:**
```
∀ a, b ∈ S:  d_s(a, b) ∝ d_p(φ(a), φ(b))
```

The Z axis encodes consolidation depth — new concepts start at low Z and move deeper as they accumulate evidence, analogous to biological memory consolidation.

---

## Repository Structure

```
├── EvolutionMemory.ts      # Data types — SemanticCoordinate, SemanticMemoryEntry
├── MemoryEngine.ts         # SCM prototype — coordinates, findSemanticNeighbors, getSemanticMap
├── SCMOctree.ts            # Spatial storage — octree where position IS the semantic address
├── scm_test.ts             # Property 1 test: retrieval by proximity
├── scm_movement_test.ts    # Property 3 test: Z-axis movement on consolidation
├── octree_test.ts          # Octree spatial storage test
├── generate_embeddings.py  # Real semantic embeddings with all-MiniLM-L6-v2 + PCA
└── PAPER_FINAL_EN.md       # Full paper
```

---

## Reproducing the Paper Results

### Requirements
- Node.js 18+ with `tsx` (`npm install -g tsx`)
- Python 3.10+ with `torch`, `transformers`, `numpy`, `scipy`

### Property 1 — Retrieval by Proximity
```bash
npx tsx scm_test.ts
# Expected: "bullish momentum" NOT FOUND in flat lookup
#           Found via SCM: "bullish trend" (dist: 0.000)
```

### Property 3 — Z-axis Movement (Consolidation)
```bash
npx tsx scm_movement_test.ts
# Expected: concept moves from Z:0.150 (EMERGENT) to Z:0.500 (CONSOLIDATING)
```

### Octree Spatial Storage
```bash
npx tsx octree_test.ts
# Expected: security concepts cluster together
#           Z movement changes physical neighbors without recomputing distances
```

### Real Semantic Embeddings (Section 6.4)
```bash
python3 generate_embeddings.py
# Downloads all-MiniLM-L6-v2 (~22MB, first run only)
# Expected intra-cluster distances:
#   Biomedical: 0.147
#   Security:   0.272
#   Finance:    0.658
```

---

## Key Results

| Experiment | Result |
|---|---|
| Flat lookup: "bullish momentum" | NOT FOUND |
| SCM lookup: "bullish momentum" | "bullish trend" dist:0.000 |
| Z movement (8 iterations) | 0.150 → 0.500 |
| Biomedical cluster distance | 0.147 |
| Security cluster distance | 0.272 |
| Finance cluster distance | 0.658 |

---

## Citation

```bibtex
@misc{garrido2026scm,
  author = {Garrido Ochoa, Rafael},
  title  = {Semantic-Coordinate Memory: A 3D Addressing Architecture
            Where Physical Proximity Encodes Semantic Distance},
  year   = {2026},
  doi    = {10.5281/zenodo.20289793},
  url    = {https://zenodo.org/records/20289793}
}
```

---

## License

MIT License — free to use, modify and distribute with attribution.
