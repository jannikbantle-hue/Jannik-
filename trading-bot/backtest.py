#!/usr/bin/env python3
"""
backtest.py — prüft die Strategie-Varianten auf ECHTEN historischen Kursen.

Nutzt exakt dieselbe Logik wie die Live-Bots (strategy.py) und vergleicht:
  - Basis:        SMA-Crossover, fester Stop
  - +Trendfilter: kaufen nur über dem Langfrist-Durchschnitt (z. B. 200 Tage)
  - +Vola-Stop:   Stop-Abstand passt sich der Schwankung an
  - beides
  - Kaufen & Halten (zum Vergleich)

Grenzen (wichtig für die Einordnung):
  - Nur Tagesschlusskurse: ein Stop gilt als ausgelöst, wenn der SCHLUSS
    darunter liegt (Ausführung zum Schlusskurs). Stops, die innerhalb des
    Tages kurz gerissen wurden, fehlen → echte Ergebnisse eher etwas schlechter.
  - Vergangenheit ist keine Garantie für die Zukunft.

Daten: CSV mit Spalte `close` (und optional `date`/`time`) — oder direkt eine
Coin-Metrics-Datei (Spalte `PriceUSD`), z. B.:
    curl -LO https://raw.githubusercontent.com/coinmetrics/data/master/csv/btc.csv

Beispiele:
    python3 backtest.py --csv btc.csv
    python3 backtest.py --csv btc.csv --start 2018-01-01 --risk 0.02 --stop 0.05
"""

from __future__ import annotations

import argparse
import csv

from strategy import decide, size_order, vol_stop_pct


def load(path: str) -> list[tuple[str, float]]:
    """Liest (Datum, Schlusskurs). Erkennt `close`, `PriceUSD`, `ReferenceRateUSD`."""
    rows: list[tuple[str, float]] = []
    with open(path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        fields = {n.lower(): n for n in (reader.fieldnames or [])}
        price_cols = [fields[c] for c in ("close", "priceusd", "referencerateusd") if c in fields]
        date_col = fields.get("date") or fields.get("time")
        if not price_cols:
            raise SystemExit("Keine Kurs-Spalte gefunden (erwartet: close oder PriceUSD).")
        for i, row in enumerate(reader):
            for col in price_cols:
                try:
                    price = float(row[col])
                except (TypeError, ValueError):
                    continue
                if price > 0:
                    rows.append((row[date_col][:10] if date_col else str(i), price))
                    break
    return rows


def simulate(prices: list[float], *, fast: int, slow: int, trend: int, stop: float,
             vol_k: float, risk: float, cap_frac: float, fee: float,
             capital: float = 100.0) -> dict:
    """Ein Durchlauf. Gibt Kennzahlen zurück."""
    need = max(slow, trend, 21) + 2
    cash, qty, stop_price, entry_value = capital, 0.0, 0.0, 0.0
    peak, max_dd = capital, 0.0
    trades = wins = days_in = 0

    for i, price in enumerate(prices):
        hist = prices[max(0, i + 1 - need): i + 1]

        if qty > 0 and price <= stop_price:                 # Stop-Loss
            proceeds = qty * price * (1 - fee)
            wins += proceeds > entry_value
            cash += proceeds
            qty = 0.0
            trades += 1
        else:
            action = decide(hist, fast, slow, qty > 0, trend=trend)
            equity = cash + qty * price
            if action == "buy":
                stop_pct = vol_stop_pct(hist, vol_k, fallback=stop) if vol_k > 0 else stop
                q = size_order(equity, price, risk, stop_pct, cap_frac * equity,
                               cash / (1 + fee), whole=False)
                if q > 0:
                    entry_value = q * price * (1 + fee)
                    cash -= entry_value
                    qty, stop_price = q, price * (1 - stop_pct)
            elif action == "sell":
                proceeds = qty * price * (1 - fee)
                wins += proceeds > entry_value
                cash += proceeds
                qty = 0.0
                trades += 1

        equity = cash + qty * price
        days_in += qty > 0
        peak = max(peak, equity)
        max_dd = max(max_dd, (peak - equity) / peak)

    final = cash + qty * prices[-1]
    years = max(len(prices) / 365.0, 1e-9)
    return {
        "ret": final / capital - 1,
        "cagr": (final / capital) ** (1 / years) - 1 if final > 0 else -1.0,
        "max_dd": max_dd,
        "trades": trades,
        "win": wins / trades if trades else 0.0,
        "in_market": days_in / len(prices),
    }


def buy_and_hold(prices: list[float]) -> dict:
    peak, max_dd = prices[0], 0.0
    for p in prices:
        peak = max(peak, p)
        max_dd = max(max_dd, (peak - p) / peak)
    years = max(len(prices) / 365.0, 1e-9)
    total = prices[-1] / prices[0]
    return {"ret": total - 1, "cagr": total ** (1 / years) - 1, "max_dd": max_dd,
            "trades": 1, "win": float(total > 1), "in_market": 1.0}


def main() -> None:
    p = argparse.ArgumentParser(description="Backtest der Strategie-Varianten auf echten Kursen.")
    p.add_argument("--csv", required=True, help="Kursdatei (close oder Coin-Metrics PriceUSD)")
    p.add_argument("--start", default="", help="ab Datum JJJJ-MM-TT")
    p.add_argument("--end", default="", help="bis Datum JJJJ-MM-TT")
    p.add_argument("--fast", type=int, default=10)
    p.add_argument("--slow", type=int, default=30)
    p.add_argument("--trend", type=int, default=200, help="Tage des Langfrist-Filters")
    p.add_argument("--stop", type=float, default=0.05, help="fester Stop (Bruchteil)")
    p.add_argument("--vol-k", type=float, default=3.0, help="Vola-Stop: k × mittlere Tagesbewegung")
    p.add_argument("--risk", type=float, default=0.02, help="Risiko pro Trade")
    p.add_argument("--cap", type=float, default=0.5, help="max. Positionsanteil am Konto")
    p.add_argument("--fee", type=float, default=0.004, help="Gebühr je Kauf/Verkauf")
    args = p.parse_args()

    rows = [r for r in load(args.csv)
            if (not args.start or r[0] >= args.start) and (not args.end or r[0] <= args.end)]
    if len(rows) < args.trend + 50:
        raise SystemExit(f"Zu wenige Kurse ({len(rows)}) für diesen Zeitraum.")
    prices = [r[1] for r in rows]
    common = dict(fast=args.fast, slow=args.slow, risk=args.risk, cap_frac=args.cap,
                  fee=args.fee, stop=args.stop)

    variants = [
        ("Basis (fester Stop)", simulate(prices, trend=0, vol_k=0, **common)),
        ("+ Trendfilter", simulate(prices, trend=args.trend, vol_k=0, **common)),
        ("+ Vola-Stop", simulate(prices, trend=0, vol_k=args.vol_k, **common)),
        ("+ Trendfilter + Vola-Stop", simulate(prices, trend=args.trend, vol_k=args.vol_k, **common)),
        ("Kaufen & Halten", buy_and_hold(prices)),
    ]

    print(f"\n{args.csv}: {rows[0][0]} bis {rows[-1][0]} ({len(rows)} Tage) | "
          f"Risiko {args.risk:.0%}, Stop {args.stop:.0%}, Cap {args.cap:.0%}, Gebühr {args.fee:.2%}")
    print(f"{'Variante':<28}{'Rendite':>10}{'p. a.':>9}{'max. Verlust':>14}"
          f"{'Trades':>8}{'Treffer':>9}{'im Markt':>10}")
    for name, r in variants:
        print(f"{name:<28}{r['ret']:>+10.1%}{r['cagr']:>+9.1%}{-r['max_dd']:>14.1%}"
              f"{r['trades']:>8}{r['win']:>9.0%}{r['in_market']:>10.0%}")


if __name__ == "__main__":
    main()
