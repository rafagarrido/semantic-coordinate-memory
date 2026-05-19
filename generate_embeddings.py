"""
SCM Real Embeddings Generator
Genera coordenadas 3D semánticas reales usando transformers + PCA

Usa sentence-transformers/all-MiniLM-L6-v2 (22MB) o cualquier modelo
de HuggingFace compatible con mean pooling.

Salida: scm_map_real.json con coordenadas 3D semánticas reales
"""

import json
import numpy as np
from pathlib import Path

# ─── Conceptos del sistema SCM ────────────────────────────────────────────────
# Incluye conceptos de trading, medicina y seguridad para demostrar
# que el clustering funciona entre dominios distintos

CONCEPTS = [
    # Dominio: tendencia
    ("trend", 50),
    ("bullish trend", 40),
    ("bearish trend", 35),
    ("bullish trend reversal", 25),
    ("bullish trend reversal at support", 20),

    # Dominio: patrón de vela
    ("pattern", 45),
    ("hammer pattern", 35),
    ("hammer pattern at support level", 30),
    ("pin bar reversal", 50),

    # Dominio: riesgo
    ("risk", 40),
    ("risk management", 50),
    ("risk management in volatile market", 25),

    # Dominio: señal
    ("signal", 55),
    ("signal confirmation", 35),
    ("high volume breakout signal", 30),

    # Dominio: soporte/resistencia
    ("support level", 45),
    ("key support hold", 35),
    ("resistance breakout", 40),

    # Dominio: médico (para demostrar clustering cross-domain)
    ("Alzheimer disease", 60),
    ("amyloid beta aggregation", 50),
    ("KLVFF peptide inhibitor", 35),
    ("tau protein phosphorylation", 40),

    # Dominio: seguridad
    ("buffer overflow", 55),
    ("memory corruption vulnerability", 45),
    ("kernel privilege escalation", 50),
    ("remote code execution", 60),
]


def get_embeddings(texts: list[str]) -> np.ndarray:
    """Genera embeddings reales usando transformers con mean pooling."""
    print("[*] Cargando modelo de embeddings...")
    from transformers import AutoTokenizer, AutoModel
    import torch

    model_name = "sentence-transformers/all-MiniLM-L6-v2"
    print(f"[*] Modelo: {model_name} (descarga ~22MB si no está en caché)")

    tokenizer = AutoTokenizer.from_pretrained(model_name)
    model = AutoModel.from_pretrained(model_name)
    model.eval()

    print(f"[*] Generando embeddings para {len(texts)} conceptos...")

    with torch.no_grad():
        encoded = tokenizer(
            texts,
            padding=True,
            truncation=True,
            max_length=64,
            return_tensors='pt'
        )
        output = model(**encoded)

        # Mean pooling sobre tokens (ignorando padding)
        attention_mask = encoded['attention_mask']
        token_embeddings = output.last_hidden_state
        mask_expanded = attention_mask.unsqueeze(-1).expand(token_embeddings.size()).float()
        embeddings = (token_embeddings * mask_expanded).sum(1) / mask_expanded.sum(1).clamp(min=1e-9)

    return embeddings.numpy()


def pca_to_3d(embeddings: np.ndarray) -> np.ndarray:
    """Reduce a 3D vía PCA usando SVD (sin sklearn)."""
    print("[*] Reduciendo a 3D con PCA...")

    # Centrar
    mean = embeddings.mean(axis=0)
    centered = embeddings - mean

    # SVD
    _, _, Vt = np.linalg.svd(centered, full_matrices=False)
    components = Vt[:3]  # top 3 componentes principales

    # Proyectar
    coords_3d = centered @ components.T

    # Normalizar a [0, 1]
    for i in range(3):
        col = coords_3d[:, i]
        mn, mx = col.min(), col.max()
        if mx > mn:
            coords_3d[:, i] = (col - mn) / (mx - mn)
        else:
            coords_3d[:, i] = 0.5

    return coords_3d


def generate_scm_map():
    texts = [c[0] for c in CONCEPTS]
    confidences = [c[1] for c in CONCEPTS]

    embeddings = get_embeddings(texts)
    coords = pca_to_3d(embeddings)

    nodes = []
    for i, (concept, confidence) in enumerate(CONCEPTS):
        nodes.append({
            "id": concept,
            "x": round(float(coords[i, 0]), 4),
            "y": round(float(coords[i, 1]), 4),
            "z": round(float(coords[i, 2]), 4),
            "confidence": confidence,
            "label": concept,
            "domain": _detect_domain(concept)
        })

    output = {
        "timestamp": __import__('datetime').datetime.now().isoformat(),
        "agent": "scm_real_embeddings",
        "embedding_model": "all-MiniLM-L6-v2",
        "dimensionality_reduction": "PCA (SVD)",
        "nodes": nodes
    }

    out_path = Path(__file__).parent / "scm_map_real.json"
    out_path.write_text(json.dumps(output, indent=2, ensure_ascii=False))
    print(f"\n[✅] Mapa real exportado → {out_path}")
    print(f"     {len(nodes)} nodos con embeddings semánticos reales\n")

    # Mostrar clusters detectados
    print("[*] Verificando clusters semánticos:")
    _verify_clusters(nodes)

    return output


def _detect_domain(concept: str) -> str:
    c = concept.lower()
    if any(w in c for w in ['trend', 'bullish', 'bearish', 'signal', 'pattern', 'risk',
                              'support', 'resistance', 'hammer', 'pin bar', 'breakout', 'volume']):
        return 'trading'
    if any(w in c for w in ['alzheimer', 'amyloid', 'klvff', 'tau', 'peptide', 'protein']):
        return 'medicine'
    if any(w in c for w in ['buffer', 'overflow', 'kernel', 'memory', 'vulnerability',
                              'exploit', 'code execution', 'privilege']):
        return 'security'
    return 'general'


def _verify_clusters(nodes: list[dict]):
    """Verifica que conceptos del mismo dominio estén cerca en 3D."""
    domains = {}
    for n in nodes:
        d = n['domain']
        if d not in domains:
            domains[d] = []
        domains[d].append(n)

    for domain, dnodes in domains.items():
        if len(dnodes) < 2:
            continue
        # Distancia intra-dominio media
        coords = np.array([[n['x'], n['y'], n['z']] for n in dnodes])
        dists = []
        for i in range(len(coords)):
            for j in range(i+1, len(coords)):
                dists.append(np.linalg.norm(coords[i] - coords[j]))
        avg_intra = np.mean(dists)
        print(f"  {domain:12s}: {len(dnodes)} nodos · distancia intra-cluster media: {avg_intra:.3f}")


if __name__ == "__main__":
    generate_scm_map()
