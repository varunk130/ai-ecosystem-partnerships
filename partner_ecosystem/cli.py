"""Score, map, and attribute a partner ecosystem from CSV exports."""

from __future__ import annotations

import argparse
import csv
import json
import sys
from pathlib import Path
from typing import Sequence

from . import __version__
from .attribution import attribute, load_opportunities, open_amount_by_domain, win_rate_lift
from .export import write_portfolio
from .models import load_partners
from .overlap import give_ask_balance, load_our_accounts, load_partner_accounts, map_overlap, rank_overlaps
from .report import analyze, write_report
from .scoring import load_weights, score_partner
from .tiering import assign_tier, is_borderline

FORMATS = ("table", "json", "csv")


def _cell(value: object) -> str:
    if isinstance(value, bool):
        return "yes" if value else ""
    return str(value)


def format_table(headers: Sequence[str], rows: Sequence[Sequence[object]]) -> str:
    """Render rows as a plain-text table with left-aligned, padded columns."""
    cells = [[_cell(value) for value in row] for row in rows]
    widths = [max(len(headers[i]), *(len(row[i]) for row in cells)) for i in range(len(headers))]
    lines = ["  ".join(header.ljust(width) for header, width in zip(headers, widths)).rstrip()]
    lines.append("  ".join("-" * width for width in widths))
    lines.extend("  ".join(cell.ljust(width) for cell, width in zip(row, widths)).rstrip() for row in cells)
    return "\n".join(lines)


def _emit(args: argparse.Namespace, records: list[dict], headers: Sequence[str]) -> None:
    if args.format == "json":
        print(json.dumps(records, indent=2))
    elif args.format == "csv":
        writer = csv.DictWriter(sys.stdout, fieldnames=headers, extrasaction="ignore", lineterminator="\n")
        writer.writeheader()
        writer.writerows(records)
    else:
        print(format_table(headers, [[record[header] for header in headers] for record in records]))


def _filter_partner(args: argparse.Namespace, records: list[dict]) -> list[dict]:
    """Keep only the requested partner's records, or all when no filter is set."""
    if not args.partner:
        return records
    wanted = args.partner.strip().casefold()
    matched = [record for record in records if record["partner"].casefold() == wanted]
    if not matched:
        raise ValueError(f"no partner named {args.partner!r} in the input")
    return matched


def cmd_score(args: argparse.Namespace) -> int:
    """Score and tier every partner, highest score first."""
    weights = load_weights(args.weights) if args.weights else None
    records = []
    for partner in load_partners(args.partners):
        score = score_partner(partner, weights)
        tier = assign_tier(score.total)
        records.append(
            {
                "partner": partner.name,
                "type": partner.partner_type,
                "score": score.total,
                "tier": tier.name,
                "borderline": is_borderline(score.total),
                "weakest": score.weakest,
                "motion": tier.motion,
            }
        )
    records.sort(key=lambda record: record["score"], reverse=True)
    records = _filter_partner(args, records)
    _emit(args, records, ["partner", "type", "score", "tier", "borderline", "weakest", "motion"])
    return 0


def _count(number: int, noun: str) -> str:
    return f"{number} {noun}" if number == 1 else f"{number} {noun}s"


def cmd_overlap(args: argparse.Namespace) -> int:
    """List shared accounts with the play each one suggests."""
    overlaps = map_overlap(load_our_accounts(args.ours), load_partner_accounts(args.theirs))
    if args.opportunities:
        amounts = open_amount_by_domain(load_opportunities(args.opportunities))
        ordered = rank_overlaps(overlaps, amounts)
    else:
        amounts = None
        ordered = sorted(overlaps, key=lambda overlap: (overlap.partner, overlap.play, overlap.account))
    records = [
        {
            "partner": overlap.partner,
            "account": overlap.account,
            "ours": overlap.our_status,
            "theirs": overlap.partner_status,
            "play": overlap.play,
        }
        for overlap in ordered
    ]
    headers = ["partner", "account", "ours", "theirs", "play"]
    if amounts is not None:
        for record, overlap in zip(records, ordered):
            record["open_amount"] = round(amounts.get(overlap.domain, 0.0))
        headers.append("open_amount")
    records = _filter_partner(args, records)
    _emit(args, records, headers)
    if args.format == "table":
        shown = {record["partner"] for record in records}
        print("\nGive/ask balance")
        for partner, counts in sorted(give_ask_balance(overlaps).items()):
            if partner in shown:
                print(f"  {partner}: {_count(counts['asks'], 'ask')}, {_count(counts['gives'], 'give')}")
    return 0


def _percent(rate: float | None) -> str:
    return "n/a" if rate is None else f"{rate:.0%}"


def _win_rate_cell(record: dict) -> str:
    """Win rate with its sample size, such as 67% (2/3)."""
    if record["win_rate"] is None:
        return "n/a"
    closed = record["won"] + record["lost"]
    return f"{record['win_rate']:.0%} ({record['won']}/{closed})"


def cmd_attribution(args: argparse.Namespace) -> int:
    """Report sourced and influenced revenue per partner, plus win-rate lift."""
    opportunities = load_opportunities(args.opportunities)
    records = [
        {
            "partner": entry.partner,
            "sourced_won": entry.sourced_won,
            "influenced_won": entry.influenced_won,
            "open_pipeline": entry.open_pipeline,
            "won": entry.won,
            "lost": entry.lost,
            "win_rate": entry.win_rate,
        }
        for entry in attribute(opportunities)
    ]
    records = _filter_partner(args, records)
    lift = win_rate_lift(opportunities)
    if args.format == "json":
        print(json.dumps({"partners": records, "win_rate": lift}, indent=2))
        return 0
    if args.format == "csv":
        _emit(args, records, list(records[0]) if records else ["partner"])
        return 0
    headers = ["partner", "sourced_won", "influenced_won", "open_pipeline", "win_rate"]
    rows = [
        [r["partner"], f"{r['sourced_won']:,.0f}", f"{r['influenced_won']:,.0f}", f"{r['open_pipeline']:,.0f}", _win_rate_cell(r)]
        for r in records
    ]
    print(format_table(headers, rows))
    print(
        f"\nWin rate with a partner attached: {_percent(lift['attached'])}"
        f" | without: {_percent(lift['unattached'])}"
    )
    return 0


def cmd_report(args: argparse.Namespace) -> int:
    """Run every analysis and write the one-page executive report."""
    data = Path(args.data)
    eco = analyze(
        load_partners(data / "partners.csv"),
        map_overlap(load_our_accounts(data / "our_accounts.csv"), load_partner_accounts(data / "partner_accounts.csv")),
        load_opportunities(data / "opportunities.csv"),
        load_weights(args.weights) if args.weights else None,
    )
    out = write_report(eco, args.out, title=args.title)
    print(f"Wrote {out}")
    return 0


def cmd_export(args: argparse.Namespace) -> int:
    """Write the portfolio results the Deal Room demo reads."""
    print(f"Wrote {write_portfolio(args.data, args.out)}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="partner-eco", description=__doc__)
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    commands = parser.add_subparsers(dest="command", required=True)

    score = commands.add_parser("score", help="score and tier every partner")
    score.add_argument("partners", help="path to partners CSV")
    score.add_argument("--weights", help="path to a JSON file of dimension weights")
    score.set_defaults(func=cmd_score)

    overlap = commands.add_parser("overlap", help="map shared accounts and suggest a play for each")
    overlap.add_argument("ours", help="path to our accounts CSV")
    overlap.add_argument("theirs", help="path to partner accounts CSV")
    overlap.add_argument("--opportunities", help="opportunities CSV; ranks plays by open amount")
    overlap.set_defaults(func=cmd_overlap)

    attribution = commands.add_parser("attribution", help="sourced vs influenced revenue per partner")
    attribution.add_argument("opportunities", help="path to opportunities CSV")
    attribution.set_defaults(func=cmd_attribution)

    analysis_commands = list(commands.choices.values())

    report = commands.add_parser("report", help="write a one-page executive report from a data folder")
    report.add_argument("data", nargs="?", default="data", help="folder with the four input CSVs (default: data)")
    report.add_argument("--out", default="report.html", help="where to write the HTML report (default: report.html)")
    report.add_argument("--weights", help="path to a JSON file of dimension weights")
    report.add_argument("--title", default="Partner ecosystem review", help="report title")
    report.set_defaults(func=cmd_report)

    export = commands.add_parser("export", help="write portfolio results as JSON for the Deal Room demo")
    export.add_argument("data", nargs="?", default="data", help="folder with the input CSVs (default: data)")
    export.add_argument("--out", default="deal-room/src/data/portfolio.json", help="where to write the JSON")
    export.set_defaults(func=cmd_export)

    for command in analysis_commands:
        command.add_argument("--format", choices=FORMATS, default="table", help="output format (default: table)")
        command.add_argument(
            "--json",
            action="store_const",
            const="json",
            dest="format",
            default=argparse.SUPPRESS,
            help="shorthand for --format json",
        )
        command.add_argument("--partner", help="only show this partner (case-insensitive)")
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        return args.func(args)
    except FileNotFoundError as error:
        print(f"partner-eco: file not found: {error.filename}", file=sys.stderr)
    except KeyError as error:
        print(f"partner-eco: input is missing the required column {error.args[0]!r}", file=sys.stderr)
    except ValueError as error:
        print(f"partner-eco: {error}", file=sys.stderr)
    return 2
