# apps/search/src/main.py
import os
import time
from typing import Literal
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import meilisearch
from .recommender import HybridRecommender

app = FastAPI(title="BuyIt Search & Recommendation Engine", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MEILI_HOST = os.getenv("MEILI_HOST", "http://127.0.0.1:7700")
MEILI_MASTER_KEY = os.getenv("MEILI_MASTER_KEY", "your-dev-master-key")
client = meilisearch.Client(MEILI_HOST, MEILI_MASTER_KEY)

# Initialize Hybrid Recommender from apps/search/data/*.json
recommender = HybridRecommender()


class InteractionEvent(BaseModel):
    session_id: str
    product_id: str
    event_type: Literal["view", "cart", "purchase"] = "view"


@app.get("/")
def health_check():
    return {
        "status": "online",
        "indexed_recommendation_products": len(recommender.products),
    }


def perform_search(q: str, limit: int, offset: int):
    # Try Meilisearch first
    try:
        index = client.index("products")
        results = index.search(q, {"limit": limit, "offset": offset})
        return {
            "query": q,
            "hits": results.get("hits", []),
            "estimatedTotalHits": results.get("estimatedTotalHits", len(results.get("hits", []))),
            "processingTimeMs": results.get("processingTimeMs", 5),
        }
    except Exception:
        # Fallback to high-speed in-memory search over 700+ loaded products
        start_time = time.time()
        q_clean = q.strip().lower()
        q_tokens = [t for t in q_clean.split() if t]

        matching = []
        for p in recommender.products:
            title = p.get("title", "").lower()
            model = p.get("model", "").lower()
            cat = p.get("category", "").lower()
            combined = f"{title} {model} {cat}"

            if not q_tokens or all(t in combined for t in q_tokens):
                matching.append({
                    "id": p["id"],
                    "name": p["title"],
                    "slug": p["id"],
                    "brand": p.get("model", "").split()[0] if p.get("model") else "Tech",
                    "category": p["category"].title(),
                    "description": p.get("highlight_description") or p.get("full_description", ""),
                    "base_price": p.get("price_npr") or 9999.0,
                    "specifications": p.get("specifications", {}),
                    "thumbnail": p.get("thumbnail"),
                })

        paged_hits = matching[offset : offset + limit]
        elapsed_ms = max(1, int((time.time() - start_time) * 1000))

        return {
            "query": q,
            "hits": paged_hits,
            "estimatedTotalHits": len(matching),
            "processingTimeMs": elapsed_ms,
        }


# Handle both /api/v1/search/products/ and /search/products/
@app.get("/api/v1/search/products/")
@app.get("/search/products/")
def search_products(
    q: str = Query("", description="The search query"),
    limit: int = Query(20, description="Max results to return"),
    offset: int = Query(0, description="Pagination offset"),
):
    return perform_search(q, limit, offset)


# Handle both /api/v1/recommendations/ and /recommendations/
@app.get("/api/v1/recommendations/{product_id}/")
@app.get("/recommendations/{product_id}/")
def get_recommendations(
    product_id: str,
    limit: int = Query(8, ge=1, le=24, description="Number of recommended products"),
):
    result = recommender.recommend(product_id, limit=limit)
    if result is None:
        raise HTTPException(
            status_code=404,
            detail=f"Product '{product_id}' not found in recommendation catalog.",
        )
    return result


@app.post("/api/v1/recommendations/events/")
@app.post("/recommendations/events/")
def track_interaction(event: InteractionEvent):
    recorded = recommender.record_interaction(
        session_id=event.session_id,
        product_id=event.product_id,
        event_type=event.event_type,
    )
    if not recorded:
        raise HTTPException(status_code=404, detail="Unknown product_id")
    return {"status": "recorded"}


@app.post("/api/v1/recommendations/reload/")
@app.post("/recommendations/reload/")
def reload_datasets():
    """Reloads JSON files from apps/search/data/ without restarting FastAPI."""
    recommender.load_datasets()
    return {"status": "reloaded", "total_products": len(recommender.products)}
