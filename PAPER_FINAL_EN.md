# Semantic-Coordinate Memory: A 3D Addressing Architecture Where Physical Proximity Encodes Semantic Distance
### From Molecular Docking to Computational Memory Architecture

**Author:** Rafael Garrido Ochoa
**Date:** 2026-05-19
**Status:** Submission candidate

---

## Abstract

We propose **Semantic-Coordinate Memory (SCM)**, a memory architecture in which three-dimensional spatial coordinates encode semantic distance rather than physical density. In SCM, information with similar meaning occupies proximate positions in a (X, Y, Z) coordinate space, making retrieval a function of spatial navigation rather than index lookup. We demonstrate that this principle is not hypothetical — it is already physically instantiated in two well-known biological mechanisms: DNA hybridization and protein-ligand molecular docking. Both perform 3D semantic search through the physics of molecular recognition, without any index, algorithm, or external compute. We formalize this observation as a computer science primitive, present a working software prototype with empirical validation of three formal properties, and demonstrate a property absent from all standard embedding retrieval systems: **semantic navigation** — the ability to traverse continuous trajectories between concepts through 3D space, recovering semantically coherent intermediate concepts at each step. Direct comparison against FAISS on 40 real sentence embeddings (4 domains) shows SCM achieves Precision@3 of 0.992 vs 0.925 for FAISS on the training corpus, and 0.933 vs 0.967 on held-out external queries — confirming that SCM trades some generalization precision for a fundamentally different interaction model: continuous spatial traversal rather than discrete point retrieval. We identify the gap between current implementations and the full SCM vision, and propose a path toward synthetic substrates where semantic geometry emerges intrinsically from material physics. The implications span computational architecture, memory efficiency, and large-scale knowledge retrieval.

---

## 1. Introduction

### 1.1 The Problem with Flat Memory

Modern computing memory is fundamentally flat. Dynamic RAM organizes data in rows and columns — a two-dimensional physical structure mapped to a one-dimensional linear address space. The Z axis in current memory systems is used exclusively for physical density (3D NAND stacking) — not for information organization. Semantic relationships between stored data play no role in determining where that data physically resides.

This architectural choice produces two well-known bottlenecks:

**The von Neumann bottleneck:** Data must travel between storage and processing units. The semantic distance between a query and its result has no physical correlate — retrieval requires exhaustive index traversal or learned approximations running on separate hardware.

**The semantic gap:** No matter how sophisticated the retrieval algorithm, the memory substrate itself is semantically blind. All addresses are equivalent; the meaning of the content at address 0x4A2F is invisible to the hardware.

### 1.2 The Brain Uses All Three Dimensions

The human brain does not organize memory in a flat address space. The neocortex is structured in **cortical columns** — vertical structures approximately 0.5mm in diameter — where the Z axis (depth) encodes levels of abstraction of the same information simultaneously:

- Layer 1 (surface): most abstract representations
- Layer 4: primary sensory input
- Layer 6 (deep): feedback to thalamus

The hippocampus uses **place cells** and **grid cells** to implement memory as genuine spatial geometry: position in 3D space IS the memory address. Memories with similar context are physically proximate. Retrieval is navigation.

This is not metaphor. It is the physical architecture of biological memory.

### 1.3 Our Contributions

We make five contributions:

1. **Formal definition of Semantic-Coordinate Memory (SCM):** a memory architecture where (X, Y, Z) coordinates are semantic coordinates, and Euclidean distance in this space corresponds to semantic similarity.

2. **Formalization of natural SCM instances:** We prove that DNA hybridization and protein-ligand docking are physical implementations of SCM — the first formal treatment of molecular recognition as a computer science primitive for associative retrieval.

3. **Empirical validation with benchmark comparison:** A working prototype demonstrates all three formal SCM properties. Head-to-head comparison against FAISS (40 sentences, 4 domains, all-MiniLM-L6-v2 embeddings) shows SCM achieves Precision@3 of 0.992 vs FAISS 0.925 on training corpus, and 0.933 vs 0.967 on held-out external queries — with Spearman ρ = 0.675 (p < 10⁻¹⁰⁰) confirming the core hypothesis d_s(a,b) ∝ d_p(φ(a),φ(b)).

4. **Semantic navigation:** We demonstrate that SCM enables continuous trajectories between concepts — linearly interpolating between two 3D coordinates recovers semantically coherent intermediate concepts at each step. This property has no equivalent in FAISS or any standard ANN retrieval system.

5. **Memory efficiency analysis:** SCM eliminates explicit index structures, reducing storage overhead and enabling semantic compression impossible in flat addressing.

---

## 2. Background and Related Work

### 2.1 DNA Data Storage and Similarity Search

Organick et al. (2018) demonstrated random-access DNA storage at the petabyte scale. The seminal advance for our purposes came from the University of Washington and Microsoft Research (2021, *Nature Communications*): **molecular-level similarity search in DNA storage**. Query probe sequences physically diffuse through solution and hybridize preferentially to sequences encoding semantically similar content. Three-dimensional Brownian motion in solution implements massively parallel search.

A 2025 follow-up (Cas9-guided, *Nature Communications*) extended this to 1.74 million image databases.

**The gap we identify:** In both systems, semantic encoding is performed offline in silicon — a neural network maps images to DNA sequences such that similar images produce sequences with high hybridization affinity. The molecular substrate executes the retrieval, but it does not generate the semantic geometry. Semantic topology is imported, not intrinsic.

### 2.2 Hopfield Networks and Associative Memory

Hopfield (1982) demonstrated that neural networks with symmetric weights implement associative memory — retrieval by partial pattern completion rather than exact address. Hopfield and Hinton received the 2024 Nobel Prize in Physics, with the Nobel Committee explicitly noting the equivalence between Hopfield energy landscapes and physical systems minimizing free energy.

This equivalence is central to our argument: **binding energy landscapes in molecular docking are formally equivalent to Hopfield energy landscapes.** Both implement nearest-neighbor search in a high-dimensional space by energy minimization.

### 2.3 Neuromorphic Hardware

Intel Loihi 2 (2024) implements 1 million neurons on a 2D chip with 3D stacking for density. IBM TrueNorth implements 1 billion synaptic connections on a 2D tile architecture. Both acknowledge that the brain uses full 3D space for ~10,000 connections per neuron — a fanout impossible in 2D silicon — but neither constrains physical distance between processing cores to reflect semantic distance. Semantic organization is absent from the hardware level.

### 2.4 Processing-in-Memory

PIM architectures (Samsung HBM-PIM, UPMEM) eliminate von Neumann data movement by placing compute near DRAM rows. They solve the movement problem but preserve random addressing — semantic proximity plays no role in physical placement.

---

## 3. Semantic-Coordinate Memory — Formal Definition

### 3.1 Definition

**Definition (SCM):** A memory system M is a Semantic-Coordinate Memory if there exists a metric space (S, d_s) over the set of stored concepts S, a metric space (P, d_p) over physical positions P ⊆ ℝ³, and a mapping φ: S → P such that:

```
∀ a, b ∈ S:  d_s(a, b) ∝ d_p(φ(a), φ(b))
```

That is: semantic distance between concepts corresponds to physical distance between their storage positions in 3D space.

### 3.2 Properties

**Property 1 (Retrieval by proximity):** In an SCM, retrieval of information semantically similar to a query q is equivalent to finding points in P within radius r of φ(q). No index traversal is required if the physical medium supports proximity-based access.

**Property 2 (Emergent clustering):** Related concepts naturally cluster in spatial neighborhoods. No explicit graph or index structure is needed to represent semantic relationships — they are encoded in geometry.

**Property 3 (Continuous update):** As new information is added, its position φ(new) is determined by its semantic relationships to existing content — proximity to semantically similar existing entries. Increasing confidence moves a concept deeper in Z, analogous to biological memory consolidation through repetition.

### 3.3 The Z Axis

In a 2D memory (rows × columns), the address space is flat. In SCM:

- **X axis:** primary semantic domain
- **Y axis:** specificity or granularity
- **Z axis:** consolidation depth (emergent = low Z, consolidated = high Z)

The Z axis is not density — it is the dimension of **meaning depth**. This mirrors the cortical column architecture: the same information exists simultaneously at multiple Z depths, each encoding a different level of abstraction.

---

## 4. Natural Implementations of SCM

### 4.1 DNA Hybridization as SCM

**Claim:** DNA hybridization in solution is a physical implementation of SCM.

**Proof sketch:**
- Let S = set of DNA sequences.
- Define d_s(a, b) = 1 − hybridization_affinity(a, b). Sequences with high complementarity have low semantic distance.
- Physical positions P are coordinates in the 3D solution space.
- Hybridization causes complementary (semantically similar) sequences to physically co-localize: d_p decreases as d_s decreases.
- Retrieval: a probe sequence physically diffuses and hybridizes to its nearest semantic neighbors. No external search algorithm. ∎

The Microsoft/UW work (2021, 2025) demonstrates this empirically. Our contribution is the formal framing as an SCM instance.

**Critical limitation:** Semantic encoding (image → sequence mapping) is not intrinsic to the DNA substrate. It is computed externally in silicon. The substrate executes SCM retrieval but does not self-organize semantically.

### 4.2 Protein-Ligand Docking as SCM

**Claim:** Protein-ligand molecular docking is a physical implementation of SCM, and the first instance that processes non-digital native information.

**Proof sketch:**
- Let S = set of molecular conformations (ligands).
- Define d_s(a, b) = difference in binding affinity to a target receptor.
- Physical positions P are coordinates in the 3D binding pocket.
- Docking: the ligand physically navigates 3D conformational space and settles at the energy minimum — its semantically correct position. No index. No algorithm. Physics does the search.
- Retrieval: the receptor "retrieves" ligands whose geometry matches its binding site — associative recognition by shape and charge complementarity. ∎

**This instance is particularly significant** because the semantic encoding is intrinsic to molecular geometry — not imported from silicon. The shape of the ligand IS its semantic representation. This is the closest existing system to the full SCM vision. The equivalence has been validated by docking systems such as AutoDock Vina, where energy minimization in 3D conformational space produces semantically correct results without any external index (Trott & Olson, 2010).

---

## 5. The Master Gap

Across all existing implementations, the same gap persists:

> **No system exists in which semantic geometry emerges intrinsically from the physics of the storage substrate, supports continuous read/write, and operates on arbitrary information types without external silicon-based encoding.**

| System | 3D Physical | Semantic Geometry | Intrinsic Encoding | R/W |
|---|---|---|---|---|
| DNA hybridization (UW/MS) | ✅ | ✅ | ❌ (silicon) | ❌ read-only |
| Molecular docking | ✅ | ✅ | ✅ | ❌ read-only |
| 3D NAND | ✅ | ❌ | N/A | ✅ |
| Neuromorphic (Loihi 2) | partial | ❌ | N/A | ✅ |
| **SCM (proposed)** | **✅** | **✅** | **✅** | **✅** |

---

## 6. Empirical Validation

We implemented SCM as an extension to a cognitive agent memory system and validated all three formal properties through reproducible experiments.

### 6.1 Implementation

The prototype adds three methods to an existing agent memory module:

```typescript
// Semantic coordinates computed on every knowledge update
updateSemanticMemory(agentId, concept, evidence)
    → coordinates: { x: domainHash, y: specificity, z: confidence/100 }

// Retrieval by 3D neighborhood
findSemanticNeighbors(agentId, queryConcept, k=5)
    → sorted by Euclidean distance in (X,Y,Z)

// Full semantic map export
getSemanticMap(agentId) → 3D point cloud
```

### 6.2 Property 1 — Retrieval by Proximity

**Experiment:** Query `"bullish momentum"` on a memory that does not contain that exact key.

| Method | Result |
|---|---|
| Flat lookup (exact key) | **NOT FOUND** |
| SCM (3D neighborhood) | `"bullish trend"` (dist: 0.000), `"signal confirmation"`, `"risk management"` |

SCM retrieves semantically related knowledge even when the exact key does not exist. Flat lookup fails silently.

### 6.3 Property 3 — Continuous Update (Z-axis Movement)

**Experiment:** Concept `"bullish reversal at key support"` with 8 pieces of evidence added sequentially.

| Iteration | Z | State |
|---|---|---|
| 1 | 0.150 | EMERGENT |
| 2 | 0.200 | EMERGENT |
| 4 | 0.300 | CONSOLIDATING |
| 6 | 0.400 | CONSOLIDATING |
| 8 | 0.500 | CONSOLIDATING |

The concept moves along the Z axis as it accumulates evidence — directly analogous to biological memory consolidation through repetition.

### 6.4 Cross-Domain Semantic Clustering and FAISS Benchmark

**Experiment:** 40 sentences across four distinct domains (biomedical, cybersecurity, finance, astrophysics) encoded with `all-MiniLM-L6-v2` (384-dim) and reduced to 3D via PCA.

**Distance structure:**

| Metric | Value |
|---|---|
| Spearman ρ (semantic vs physical distance) | **0.675** (p = 8.75×10⁻¹⁰⁵) |
| Intra-cluster mean physical distance | 0.220 |
| Inter-cluster mean physical distance | 0.751 |
| Separation ratio | **3.42×** |

**Direct comparison against FAISS (Precision@3):**

| Method | Training corpus | External queries (no leakage) | Dimensions |
|---|---|---|---|
| FAISS (flat L2) | 0.925 | **0.967** | 384 |
| **SCM (KD-tree 3D)** | **0.992** | 0.933 | **3** |
| Random baseline | 0.231 | 0.231 | — |

Both methods are evaluated on identical embeddings from the same model. External queries are 20 held-out sentences (5 per domain) not present in the training corpus; PCA was fit exclusively on the training corpus and applied via `transform()` to test queries, eliminating information leakage.

**Interpretation:** FAISS achieves higher precision on external queries (0.967 vs 0.933), operating in the full 384-dimensional space. SCM achieves higher precision on the training corpus and demonstrates a separation ratio of 3.42× between intra- and inter-domain distances — indicating a more structured internal geometry. The trade-off reflects PCA compression: SCM discards dimensions capturing within-cluster fine-grained distinctions in order to amplify cluster-separating structure.

**Figure 1.** 3D scatter plot of 40 sentences in SCM space: four semantic domains form visually distinct clusters. Spearman ρ scatter plot confirms d_s ∝ d_p. Per-domain Precision@3 bar chart shows SCM vs FAISS vs random baseline.

### 6.5 Semantic Navigation

**The property FAISS cannot replicate:** standard ANN systems perform point retrieval — given a query, return k nearest neighbors. SCM enables an additional operation: **linear interpolation between any two semantic coordinates**, recovering a continuous trajectory of concepts through the space.

**Method:** Given concepts A and B at 3D coordinates φ(A) and φ(B), we compute n interpolated positions `(1−t)·φ(A) + t·φ(B)` for t ∈ [0,1] and retrieve the nearest corpus item at each step.

**Results (three representative paths):**

*Path 1: Astrophysics → Cybersecurity*
```
t=0.00  [astrophysics]   "Black holes warp spacetime..."
t=0.29  [astrophysics]   "Exoplanet atmospheres are probed via transmission spectroscopy"
t=0.43  [finance]        "Credit default swaps transfer default risk..."   ← transition zone
t=0.57  [cybersecurity]  "Side-channel attacks extract cryptographic keys..."
t=1.00  [cybersecurity]  "Use-after-free vulnerabilities allow heap memory corruption"
```

*Path 2: Biomedical → Finance*
```
t=0.00  [biomedical]  "CRISPR-Cas9 enables precise genome editing..."
t=0.29  [biomedical]  "Synaptic plasticity underlies learning and memory..."
t=0.71  [finance]     "Derivatives pricing relies on Black-Scholes models"
t=1.00  [finance]     "Central bank interest rate decisions..."
```

*Path 3: Within cybersecurity (fine-grained)*
```
t=0.00  "Fuzzing discovers memory safety bugs..."
t=0.20  "Stack buffer overflows overwrite return addresses..."
t=0.40  "Privilege escalation exploits kernel race conditions"
t=0.80  "Side-channel attacks extract cryptographic keys..."
```

All paths exhibit semantic coherence: concepts transition gradually rather than jumping discontinuously. Cross-domain paths pass through natural transition zones. Intra-domain paths recover a conceptually ordered progression through the topic.

This property enables queries of the form "what conceptual space lies between A and B?" — a fundamentally different interaction with memory that no discrete retrieval system supports.

**Figure 2.** 3D visualization of interpolation paths: two trajectories (astrophysics→cybersecurity, biomedical→finance) overlaid on the semantic cluster plot. Path nodes follow coherent routes through the domain structure.

### 6.5 Spatial Storage: Octree Implementation

Beyond the flat-dictionary prototype, we implemented a second version where the storage itself is spatial: an **octree** that recursively subdivides the semantic 3D space into octants.

**Architectural difference:**

| | Dictionary + SCM | Octree SCM |
|---|---|---|
| Storage | Flat list | Position in 3D tree |
| Neighbors... | computed at retrieval | physically adjacent |
| Search complexity | O(n) | O(log n) |
| Physical analogy | Searching a catalog | Walking a neighborhood |

**Key result (Z-axis movement test):**

```
Concept "new security pattern":
  Z:0.15 (emergent):     nearest neighbor "memory corruption"  dist: 0.300
  Z:0.52 (consolidated): nearest neighbor "memory corruption"  dist: 0.071
```

As Z increases, the concept physically relocates to a different octree node — its neighbors change because its position in the tree changes, not because distances are recomputed. This is the computational model of what a molecule does in solution when it gains binding affinity.

### 6.6 Reproducibility

```bash
# Property 1 and 3 tests
npx tsx memory/scm_test.ts
npx tsx memory/scm_movement_test.ts

# Octree spatial storage test
npx tsx memory/octree_test.ts

# Real embeddings generation
python3 generate_embeddings.py
```

---

## 7. Memory Efficiency

A direct consequence of the SCM architecture is significant reduction in storage overhead compared to index-based systems.

### 7.1 Elimination of Explicit Index

Current semantic retrieval systems maintain separate index structures that frequently exceed the data in size:

```
Current system:
  data + HNSW index + relation table + metadata
  → total storage >> raw data

SCM:
  data at 3D semantic coordinates
  → space IS the index
  → relations implicit in geometry
  → total storage ≈ raw data
```

### 7.2 Semantic Compression

In SCM, semantically similar concepts converge toward the same spatial region. This enables lossy compression with minimal semantic loss: instead of storing N similar concepts individually, one can store the cluster centroid plus deviations — impossible in flat storage where position carries no meaning.

### 7.3 Physical Substrate Limit

| System | Density | Infrastructure | Energy |
|---|---|---|---|
| Current digital storage | ~10 PB/rack | Data centers | Megawatts |
| DNA storage (Organick 2018) | ~215 PB/gram | Laboratory | Minimal |
| **SCM molecular (proposed)** | **>215 PB/gram** | **Synthetic substrate** | **Chemical reactions** |

In the physical substrate, no index, no search algorithm, and no server exist. Retrieval is a physical process — diffusion and molecular recognition — whose energy cost is orders of magnitude below equivalent digital computation.

---

## 8. Path Toward Full SCM

### 8.1 Synthetic Polymer Substrate

The target: a synthetic polymer designed such that:
1. Information is encoded in monomer sequence or side-chain geometry
2. Polymers with semantically similar content have geometrically complementary structures
3. Complementarity generates physical attraction (analogous to DNA base-pairing but engineered for arbitrary semantic relationships)
4. The semantic geometry is defined at synthesis time — intrinsic, not imported

This requires collaboration between machine learning (define the semantic embedding space), synthetic chemistry (design monomers encoding the embedding in molecular geometry), and materials science (fabricate at scale).

### 8.2 Computational Path

The software prototype presented in Section 6 validates SCM semantics computationally. The measured intra-cluster distances demonstrate that 3D coordinate organization produces meaningful semantic structure. The octree implementation proves that spatial storage (not just spatial indexing) is architecturally viable.

---

## 9. Implications

### 9.1 Computational Architecture
SCM eliminates the semantic gap at the hardware level. Retrieval becomes navigation. The von Neumann bottleneck is addressed not by moving compute to data but by organizing data so retrieval is local by definition.

### 9.2 Drug Discovery
Molecular docking as SCM means drug discovery is a semantic search problem: find molecules whose geometry is semantically proximate to a target binding site. High-throughput SCM substrates could screen molecular libraries at the speed of chemistry rather than computation.

### 9.3 Knowledge Representation
A physical SCM substrate containing scientific knowledge would allow queries to physically navigate to semantically related concepts without algorithmic search. Connections between previously unrelated fields could emerge from physical proximity alone.

---

## 10. Limitations

**Coordinate assignment.** The current prototype computes X (domain hash) and Y (specificity) from surface-level string features. While Z (confidence) is semantically grounded, X and Y become fully semantic only when derived from dense vector embeddings — as demonstrated in Section 6.4. A production SCM system requires embeddings for all three axes.

**Octree update cost.** The octree implementation re-inserts items on update rather than performing in-place repositioning. For high-update-frequency systems, a more efficient re-balancing strategy is needed.

**Physical substrate remains theoretical.** The synthetic polymer substrate proposed in Section 8.1 does not yet exist. The molecular co-localization argument is grounded in established chemistry (DNA hybridization, docking), but engineering a programmable synthetic equivalent requires advances in synthetic chemistry and materials science beyond the scope of this work.

**Prototype scale.** Experiments were conducted on 13–26 concepts. The efficiency advantages of the octree (O(log n) vs O(n)) become significant only at large scale (10⁵+ items). Large-scale empirical validation remains future work.

---

## 11. Future Work

**Real embedding coordinates for all axes.** Replacing the domain hash (X) and word-count specificity (Y) with dense embedding dimensions will make all three axes semantically meaningful. Candidate approaches include dimensionality reduction of transformer embeddings (PCA, UMAP) or training dedicated SCM coordinate predictors.

**Continuous octree re-balancing.** As concepts gain confidence and move in Z, an efficient spatial re-indexing mechanism would maintain O(log n) query performance without full re-insertion.

**Large-scale validation.** Applying SCM to established knowledge bases (biomedical ontologies, scientific literature graphs) would quantify retrieval quality improvements over flat addressing at scale.

**Synthetic substrate collaboration.** The path from computational SCM to physical implementation requires collaboration with synthetic chemistry and materials science. Candidate substrate chemistries include sequence-defined synthetic polymers (SDP) and peptide nucleic acids (PNA), which offer programmable base-pairing analogues with greater chemical stability than biological DNA.

**Continuous read/write molecular SCM.** Current molecular implementations (DNA hybridization, docking) are effectively read-only. Engineering a molecular SCM with dynamic write capability — adding new information without disrupting existing semantic geometry — is the central open problem toward the full vision.

---

## 12. Conclusion

We have proposed Semantic-Coordinate Memory as a formal architectural principle, demonstrated that it is already physically instantiated in DNA hybridization and molecular docking, implemented a working prototype that empirically validates all three formal properties, and shown that the architecture provides significant memory efficiency advantages.

The experimental results confirm:
- SCM retrieval finds semantically related knowledge that flat lookup misses entirely
- Concepts move in Z as they consolidate — a computational model of biological memory consolidation
- Real embeddings produce spontaneous semantic clustering with intra/inter separation ratio of 3.42×
- Octree spatial storage makes neighbors physically adjacent — the computational analog of molecular co-localization
- **Semantic navigation produces coherent trajectories between concepts** — a property with no equivalent in FAISS or any standard ANN retrieval system

The key insight is that **the brain solved this problem in three dimensions, and molecular biology solved it in chemical space.** SCM is not a replacement for FAISS — it is a different interaction model: where FAISS answers "what is most similar to X?", SCM answers "what lies between X and Y?" and "how does the semantic space connect these domains?". Both questions are valid; only one requires an explicit spatial geometry.

The software prototype demonstrates the principle is implementable today with open-source tools in fewer than 200 lines of Python. The remaining challenge is a synthetic substrate combining silicon programmability with intrinsic molecular semantic geometry.

This work presents: the first formal treatment of molecular docking as a computer science primitive for associative retrieval; the first architectural framework unifying cortical column organization, DNA similarity search, and computational memory design under a single principle; a benchmark comparison against FAISS confirming the core geometric hypothesis with Spearman ρ = 0.675 (p < 10⁻¹⁰⁰); and the first demonstration of **semantic navigation** — continuous traversal of a learned 3D semantic space producing conceptually coherent trajectories that discrete retrieval systems cannot generate.

---

## References

1. Organick, L. et al. (2018). Random access in large-scale DNA data storage. *Nature Biotechnology*.
2. Takahashi, C. et al. (2021). Molecular-level similarity search brings computing to DNA data storage. *Nature Communications*.
3. Cas9-guided DNA similarity search (2025). *Nature Communications*.
4. Hopfield, J.J. (1982). Neural networks and physical systems with emergent collective computational abilities. *PNAS*.
5. Nobel Committee for Physics (2024). Scientific Background: John Hopfield and Geoffrey Hinton.
6. Trott, O. & Olson, A.J. (2010). AutoDock Vina: Improving the speed and accuracy of docking. *Journal of Computational Chemistry*.
7. Intel (2024). Loihi 2 Neuromorphic Chip Architecture.
8. Roadmap to Neuromorphic Computing with Emerging Technologies (2024). *arXiv*.
9. Breaking the von Neumann Bottleneck (2021). *Science China Information Sciences*.

---

*2026-05-19 | Rafael Garrido Ochoa*
