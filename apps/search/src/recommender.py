import glob
import hashlib
import json
import math
import os
import re
import sqlite3
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DB_PATH = DATA_DIR / "interactions.db"

EVENT_WEIGHTS = {
    "view": 1.0,
    "cart": 3.0,
    "purchase": 5.0,
}


def parse_npr_price(price_str: str) -> Optional[float]:
    """Converts '₨ 559,800.00' -> 559800.0, or returns None for 'Inquire Us'."""
    if not price_str:
        return None
    cleaned = re.sub(r"[^\d.]", "", price_str)
    try:
        val = float(cleaned)
        return val if val > 0 else None
    except ValueError:
        return None


def infer_category_from_filename(filepath: str) -> str:
    name = os.path.basename(filepath).lower()
    for cat in ("apple", "laptops", "desktops", "smartphones", "accessories"):
        if cat in name:
            return cat
    return "general"


def generate_stable_id(url: str) -> str:
    """Deterministic short ID derived from canonical product URL."""
    return hashlib.sha1(url.encode("utf-8")).hexdigest()[:12]


def tokenize(text: str) -> List[str]:
    """Tokenize into lowercase unigrams and bigrams."""
    tokens = re.findall(r"\b[a-zA-Z0-9_-]{2,}\b", text.lower())
    bigrams = [f"{tokens[i]}_{tokens[i+1]}" for i in range(len(tokens) - 1)]
    return tokens + bigrams


class HybridRecommender:
    def __init__(self, data_dir: Path = DATA_DIR, db_path: Path = DB_PATH):
        self.data_dir = data_dir
        self.db_path = db_path
        self.products: List[Dict[str, Any]] = []
        self.id_to_idx: Dict[str, int] = {}
        self.url_to_idx: Dict[str, int] = {}
        self.tfidf_vectors: List[Dict[str, float]] = []
        self.vector_norms: List[float] = []

        self._init_db()
        self.load_datasets()

    def _init_db(self) -> None:
        self.data_dir.mkdir(parents=True, exist_ok=True)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS user_interactions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    product_id TEXT NOT NULL,
                    event_type TEXT NOT NULL,
                    weight REAL NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_product_id ON user_interactions(product_id)"
            )
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idx_session_id ON user_interactions(session_id)"
            )

    def load_datasets(self) -> None:
        """Loads and deduplicates all JSON files using 'url' as primary key."""
        seen_urls: Dict[str, Dict[str, Any]] = {}
        json_files = sorted(glob.glob(str(self.data_dir / "*.json")))

        for filepath in json_files:
            if os.path.basename(filepath).startswith("test_") and len(json_files) > 1:
                continue

            category = infer_category_from_filename(filepath)
            try:
                with open(filepath, "r", encoding="utf-8") as f:
                    items = json.load(f)
            except Exception as e:
                print(f"[Recommender] Failed reading {filepath}: {e}")
                continue

            if not isinstance(items, list):
                continue

            for raw in items:
                url = (raw.get("url") or "").strip()
                if not url:
                    continue

                numeric_price = parse_npr_price(raw.get("price", ""))
                specs = raw.get("specifications") or {}
                images = raw.get("image_links") or []

                record = {
                    "id": generate_stable_id(url),
                    "url": url,
                    "title": (raw.get("title") or "").strip(),
                    "model": (raw.get("model") or "").strip(),
                    "category": category,
                    "price_display": raw.get("price") or "Inquire Us",
                    "price_npr": numeric_price,
                    "thumbnail": images[0] if images else None,
                    "image_links": images,
                    "highlight_description": raw.get("highlight_description") or "",
                    "full_description": raw.get("full_description") or "",
                    "specifications": specs,
                }

                if url not in seen_urls or len(specs) > len(seen_urls[url]["specifications"]):
                    seen_urls[url] = record

        self.products = list(seen_urls.values())
        self.id_to_idx = {p["id"]: i for i, p in enumerate(self.products)}
        self.url_to_idx = {p["url"]: i for i, p in enumerate(self.products)}
        self._build_content_matrix()

    def _build_content_matrix(self) -> None:
        """Builds weighted pure-Python TF-IDF model across titles, specs, and descriptions."""
        if not self.products:
            self.tfidf_vectors = []
            self.vector_norms = []
            return

        doc_tokens_list: List[List[str]] = []
        df_counter: Counter[str] = Counter()

        for p in self.products:
            specs_text = " ".join(f"{k} {v}" for k, v in p["specifications"].items())
            text = " ".join([
                p["title"], p["title"],
                p["model"],
                p["category"],
                specs_text, specs_text,
                p["highlight_description"],
                p["full_description"][:1000]
            ])
            tokens = tokenize(text)
            doc_tokens_list.append(tokens)
            df_counter.update(set(tokens))

        n_docs = len(self.products)
        idfs = {
            term: math.log((1 + n_docs) / (1 + count)) + 1.0
            for term, count in df_counter.items()
        }

        self.tfidf_vectors = []
        self.vector_norms = []

        for tokens in doc_tokens_list:
            tf = Counter(tokens)
            total_tokens = len(tokens) or 1
            vec: Dict[str, float] = {}
            norm_sq = 0.0
            for term, count in tf.items():
                tfidf_val = (count / total_tokens) * idfs.get(term, 1.0)
                vec[term] = tfidf_val
                norm_sq += tfidf_val * tfidf_val
            norm = math.sqrt(norm_sq) or 1.0
            self.tfidf_vectors.append(vec)
            self.vector_norms.append(norm)

    def _cosine_similarity(self, idx1: int, idx2: int) -> float:
        """Cosine similarity between two document TF-IDF vectors."""
        vec1 = self.tfidf_vectors[idx1]
        vec2 = self.tfidf_vectors[idx2]
        if not vec1 or not vec2:
            return 0.0

        # Iterate over the smaller dict
        if len(vec1) > len(vec2):
            vec1, vec2 = vec2, vec1

        dot = sum(val * vec2[k] for k, val in vec1.items() if k in vec2)
        norm_product = self.vector_norms[idx1] * self.vector_norms[idx2]
        return dot / norm_product if norm_product > 0 else 0.0

    def record_interaction(self, session_id: str, product_id: str, event_type: str) -> bool:
        if product_id not in self.id_to_idx:
            return False
        weight = EVENT_WEIGHTS.get(event_type, 1.0)
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                "INSERT INTO user_interactions (session_id, product_id, event_type, weight) VALUES (?, ?, ?, ?)",
                (session_id, product_id, event_type, weight),
            )
        return True

    def _compute_collaborative_scores(self, target_idx: int) -> Tuple[List[float], int]:
        n_items = len(self.products)
        scores = [0.0] * n_items
        target_id = self.products[target_idx]["id"]

        with sqlite3.connect(self.db_path) as conn:
            rows = conn.execute(
                "SELECT session_id, product_id, SUM(weight) FROM user_interactions GROUP BY session_id, product_id"
            ).fetchall()

        if not rows:
            return scores, 0

        item_sessions: Dict[int, Dict[str, float]] = defaultdict(dict)
        target_interactions = 0

        for sess_id, prod_id, total_w in rows:
            p_idx = self.id_to_idx.get(prod_id)
            if p_idx is not None:
                item_sessions[p_idx][sess_id] = total_w
                if p_idx == target_idx:
                    target_interactions += 1

        target_sess = item_sessions.get(target_idx, {})
        if not target_sess:
            return scores, 0

        target_norm = math.sqrt(sum(w * w for w in target_sess.values()))
        if target_norm == 0:
            return scores, 0

        for p_idx, sess_dict in item_sessions.items():
            if p_idx == target_idx:
                continue
            dot = sum(w * sess_dict[s] for s, w in target_sess.items() if s in sess_dict)
            if dot > 0:
                p_norm = math.sqrt(sum(w * w for w in sess_dict.values()))
                scores[p_idx] = dot / (target_norm * p_norm)

        return scores, target_interactions

    def _price_proximity_boost(self, target_price: Optional[float], cand_price: Optional[float]) -> float:
        if not target_price or target_price <= 0 or not cand_price or cand_price <= 0:
            return 1.0
        rel_diff = abs(cand_price - target_price) / target_price
        return 0.85 + 0.30 * math.exp(-1.5 * (rel_diff ** 2))

    def resolve_product_index(self, identifier: str) -> Optional[int]:
        if identifier in self.id_to_idx:
            return self.id_to_idx[identifier]
        if identifier in self.url_to_idx:
            return self.url_to_idx[identifier]

        needle = identifier.lower().strip()
        for i, p in enumerate(self.products):
            if p["model"].lower() == needle or needle in p["title"].lower():
                return i
        return None

    def recommend(self, identifier: str, limit: int = 8) -> Optional[Dict[str, Any]]:
        target_idx = self.resolve_product_index(identifier)
        if target_idx is None or not self.tfidf_vectors:
            return None

        target_product = self.products[target_idx]
        target_price = target_product["price_npr"]
        n_items = len(self.products)

        # 1. Content scores
        content_scores = [0.0] * n_items
        max_c = 0.0
        for i in range(n_items):
            if i == target_idx:
                continue
            sim = self._cosine_similarity(target_idx, i)
            boost = self._price_proximity_boost(target_price, self.products[i]["price_npr"])
            adj = sim * boost
            content_scores[i] = adj
            if adj > max_c:
                max_c = adj

        if max_c > 0:
            content_scores = [c / max_c for c in content_scores]

        # 2. Collaborative scores
        collab_scores, interaction_count = self._compute_collaborative_scores(target_idx)

        # 3. Dynamic Hybrid Blending
        collab_weight = min(0.45, interaction_count * 0.045)
        content_weight = 1.0 - collab_weight

        hybrid_scores = [
            (content_weight * content_scores[i]) + (collab_weight * collab_scores[i])
            for i in range(n_items)
        ]
        hybrid_scores[target_idx] = -1.0

        scored_indices = sorted(
            [i for i in range(n_items) if i != target_idx and hybrid_scores[i] > 0],
            key=lambda idx: hybrid_scores[idx],
            reverse=True
        )[:limit]

        recommendations = []
        for idx in scored_indices:
            item = self.products[idx]
            recommendations.append({
                "id": item["id"],
                "title": item["title"],
                "model": item["model"],
                "category": item["category"],
                "price": item["price_display"],
                "price_npr": item["price_npr"],
                "url": item["url"],
                "thumbnail": item["thumbnail"],
                "specifications": item["specifications"],
                "scores": {
                    "hybrid": round(float(hybrid_scores[idx]), 4),
                    "content": round(float(content_scores[idx]), 4),
                    "collaborative": round(float(collab_scores[idx]), 4),
                },
            })

        return {
            "source_product": {
                "id": target_product["id"],
                "title": target_product["title"],
                "category": target_product["category"],
                "price": target_product["price_display"],
            },
            "strategy": {
                "mode": "hybrid",
                "content_weight": round(content_weight, 2),
                "collaborative_weight": round(collab_weight, 2),
                "logged_interactions": interaction_count,
            },
            "recommendations": recommendations,
        }
