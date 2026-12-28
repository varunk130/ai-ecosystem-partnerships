"""Export portfolio results as JSON so the Deal Room demo uses the same numbers as the report."""

from __future__ import annotations

import json
from pathlib import Path

from .attribution import attribute, load_opportunities
from .models import load_partners
from .scoring import score_partner
from .tiering import assign_tier, is_borderline


def portfolio(data: str | Path) -> dict:
    """Score every partner and list the open opportunities in a data folder."""
    data = Path(data)
    opportunities = load_opportunities(data / "opportunities.csv")
    partners = []
    for partner in load_partners(data / "partners.csv"):
        score = score_partner(partner)
        tier = assign_tier(score.total)
        partners.append(
            {
                "name": partner.name,
                "type": partner.partner_type,
                "region": partner.region,
                "score": score.total,
                "tier": tier.name,
                "borderline": is_borderline(score.total),
                "weakest": score.weakest,
                "motion": tier.motion,
            }
        )
    partners.sort(key=lambda p: p["score"], reverse=True)
    return {
        "partners": partners,
        "open_opportunities": [
            {
                "opp_id": o.opp_id,
                "account": o.account,
                "amount": round(o.amount),
                "partner": o.partner or None,
                "role": o.role,
                "domain": o.domain,
            }
            for o in opportunities
            if o.stage == "open"
        ],
        "attribution": [
            {
                "partner": entry.partner,
                "sourced_won": round(entry.sourced_won),
                "influenced_won": round(entry.influenced_won),
                "won": entry.won,
                "lost": entry.lost,
            }
            for entry in attribute(opportunities)
        ],
    }


def write_portfolio(data: str | Path, out: str | Path) -> Path:
    """Write the portfolio JSON, creating the folder if needed."""
    path = Path(out)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(portfolio(data), indent=2) + "\n", encoding="utf-8")
    return path
