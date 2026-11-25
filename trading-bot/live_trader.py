#!/usr/bin/env python3
"""
live_trader.py — handelt mit ECHTEM Geld über die Alpaca-Broker-API.

  ┌───────────────────────────────────────────────────────────────┐
  │  WARNUNG: Mit --live werden REALE Orders auf deinem echten      │
  │  Alpaca-Konto ausgeführt. Echtes Geld, echter Verlust.          │
  │  OHNE --live läuft alles gegen das Paper-Konto (kein Geld).     │
  │  Automatisiertes Trading macht NICHT zuverlässig Gewinn.        │
  └───────────────────────────────────────────────────────────────┘

Strategie: SMA-Crossover (nur Long), identisch zur Simulation in bot.py.
Schutz:    Stop-Loss je Trade (Bracket-Order), Tagesverlustlimit,
           Mindest-Equity ("Ruin-Stopp"), Positions-Obergrenze, nur eine
           offene Position, Handel nur bei geöffneter Börse.

API-Keys NUR über Umgebungsvariablen setzen (niemals in Code/Git):
    export ALPACA_API_KEY_ID=dein_key
    export ALPACA_API_SECRET_KEY=dein_secret

Beispiele:
    python3 live_trader.py --symbol SPY --selftest        # Logik offline prüfen
    python3 live_trader.py --symbol SPY --dry-run          # Paper, nur anzeigen
    python3 live_trader.py --symbol SPY                    # Paper-Konto, echte API
    python3 live_trader.py --symbol SPY --live --yes       # ECHTES GELD
    python3 live_trader.py --symbol SPY --loop 300         # alle 5 Min. ein Zyklus
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

from strategy import decide, risk_gate, selftest_strategy, size_order, sma, vol_stop_pct

PAPER_BASE = "https://paper-api.alpaca.markets"
LIVE_BASE = "https://api.alpaca.markets"
DATA_BASE = "https://data.alpaca.markets"


# --------------------------------------------------------------------------- #
#  Alpaca-API-Zugriff
# --------------------------------------------------------------------------- #
class Alpaca:
    def __init__(self, base: str, key: str, secret: str):
        self.base, self.key, self.secret = base, key, secret

    def _req(self, method: str, base: str, path: str,
             params: dict | None = None, body: dict | None = None):
        url = base + path
        if params:
            url += "?" + urllib.parse.urlencode(params)
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(url, data=data, method=method)
        req.add_header("APCA-API-KEY-ID", self.key)
        req.add_header("APCA-API-SECRET-KEY", self.secret)
        req.add_header("Content-Type", "application/json")
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                raw = r.read().decode()
                return json.loads(raw) if raw else None
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            raise SystemExit(f"API-Fehler {e.code} bei {method} {path}: {e.read().decode()}")
        except urllib.error.URLError as e:
            raise SystemExit(f"Netzwerkfehler bei {method} {path}: {e.reason}")

    def account(self) -> dict:
        return self._req("GET", self.base, "/v2/account")

    def clock(self) -> dict:
        return self._req("GET", self.base, "/v2/clock")

    def position(self, symbol: str) -> dict | None:
        return self._req("GET", self.base, f"/v2/positions/{symbol}")

    def bars(self, symbol: str, timeframe: str, limit: int, feed: str) -> list[float]:
        # Ohne `start` liefert Alpaca nur Kerzen ab heute. Deshalb weit genug
        # zurück beginnen und die NEUESTEN `limit` Kerzen holen (sort=desc).
        start = (datetime.now(timezone.utc) - timedelta(days=limit * 2 + 10)).strftime("%Y-%m-%d")
        resp = self._req("GET", DATA_BASE, f"/v2/stocks/{symbol}/bars",
                         params={"timeframe": timeframe, "limit": limit, "feed": feed,
                                 "start": start, "sort": "desc", "adjustment": "split"})
        bars = (resp or {}).get("bars") or []
        return [b["c"] for b in reversed(bars)]

    def open_orders(self, symbol: str) -> list[dict]:
        resp = self._req("GET", self.base, "/v2/orders",
                         params={"status": "open", "symbols": symbol})
        return resp or []

    def cancel_order(self, order_id: str) -> None:
        self._req("DELETE", self.base, f"/v2/orders/{order_id}")

    def submit_bracket_buy(self, symbol: str, qty: int, stop: float,
                           target: float | None) -> dict:
        body = {
            "symbol": symbol, "qty": qty, "side": "buy",
            "type": "market", "time_in_force": "day",
            "order_class": "bracket",
            "stop_loss": {"stop_price": round(stop, 2)},
        }
        if target:
            body["take_profit"] = {"limit_price": round(target, 2)}
        return self._req("POST", self.base, "/v2/orders", body=body)

    def liquidate(self, symbol: str) -> dict:
        return self._req("DELETE", self.base, f"/v2/positions/{symbol}")


# --------------------------------------------------------------------------- #
#  Ein Handels-Zyklus
# --------------------------------------------------------------------------- #
def run_cycle(api: Alpaca, args) -> None:
    def log(m: str) -> None:
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] {m}", flush=True)

    clock = api.clock()
    if not clock or not clock.get("is_open"):
        log(f"Börse geschlossen (nächste Öffnung: {clock.get('next_open') if clock else '?'}). "
            f"Nichts getan.")
        return

    acct = api.account()
    equity = float(acct["equity"])
    last_equity = float(acct.get("last_equity") or 0)
    buying_power = float(acct.get("buying_power") or 0)
    log(f"Equity {equity:.2f} | Tag-Start {last_equity:.2f} | Kaufkraft {buying_power:.2f}")

    closes = api.bars(args.symbol, args.timeframe, max(args.slow, args.trend) + 25, args.feed)
    if len(closes) < max(args.slow, args.trend):
        log(f"Zu wenige Kurse für {args.symbol} ({len(closes)}). Zyklus übersprungen.")
        return
    price = closes[-1]

    pos = api.position(args.symbol)
    have = pos is not None and abs(float(pos.get("qty", 0))) > 0
    action = decide(closes, args.fast, args.slow, have, trend=args.trend)
    if args.trend > 0 and price <= (sma(closes, args.trend) or float("inf")):
        log(f"Trendfilter: Kurs unter dem {args.trend}-Tage-Schnitt – keine neuen Käufe.")
    log(f"{args.symbol} Kurs {price:.2f} | SMA{args.fast}/{args.slow} → Signal: {action.upper()} "
        f"| Position: {'JA' if have else 'nein'}")

    if action == "buy":
        ok, reason = risk_gate(equity, last_equity, args.min_equity, args.daily_loss_limit)
        if not ok:
            log(reason)
            return
        stop_pct = args.stop
        if args.vol_stop > 0:                 # Stop an die aktuelle Schwankung anpassen
            stop_pct = vol_stop_pct(closes, args.vol_stop, fallback=args.stop)
        qty = int(size_order(equity, price, args.risk, stop_pct, args.max_position, buying_power))
        if qty <= 0:
            log("Stückzahl 0 (Kapital/Cap zu klein für diesen Kurs). Kein Kauf.")
            return
        stop = price * (1 - stop_pct)
        target = price * (1 + stop_pct * args.rr) if args.rr > 0 else None
        if args.dry_run:
            log(f"[DRY-RUN] KAUF {qty} {args.symbol} @ ~{price:.2f} "
                f"| Stop {stop:.2f} | Ziel {target and round(target,2)} — NICHT gesendet.")
            return
        order = api.submit_bracket_buy(args.symbol, qty, stop, target)
        log(f"✅ KAUF gesendet: {qty} {args.symbol} (Order {order.get('id')}) "
            f"| Stop {stop:.2f} | Ziel {target and round(target,2)}")

    elif action == "sell":
        if args.dry_run:
            log(f"[DRY-RUN] SCHLIESSEN {args.symbol} — NICHT gesendet.")
            return
        for o in api.open_orders(args.symbol):      # offene Stop/Ziel-Legs lösen
            api.cancel_order(o["id"])
        api.liquidate(args.symbol)
        log(f"✅ Position {args.symbol} geschlossen (Signal).")
    else:
        log("Nichts zu tun (hold).")


# --------------------------------------------------------------------------- #
#  Selbsttest (offline, ohne Keys/Netz)
# --------------------------------------------------------------------------- #
def selftest() -> int:
    print("Selbsttest (gemeinsame Strategie-Logik):")
    ok = selftest_strategy()
    print("\nSelbsttest:", "ALLE BESTANDEN ✅" if ok else "FEHLER ❌")
    return 0 if ok else 1


# --------------------------------------------------------------------------- #
#  CLI
# --------------------------------------------------------------------------- #
def main() -> None:
    p = argparse.ArgumentParser(
        description="Alpaca Live-Trading-Bot (echtes Geld mit --live).",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    p.add_argument("--symbol", default="SPY", help="Ticker (Standard: SPY)")
    p.add_argument("--timeframe", default="1Day", help="Bar-Größe (z. B. 1Day, 1Hour, 15Min)")
    p.add_argument("--feed", default="iex", help="Datenfeed (iex=gratis, sip=bezahlt)")
    p.add_argument("--fast", type=int, default=10, help="schneller SMA")
    p.add_argument("--slow", type=int, default=30, help="langsamer SMA")
    p.add_argument("--risk", type=float, default=0.01, help="Risiko pro Trade (Bruchteil Equity)")
    p.add_argument("--stop", type=float, default=0.03, help="Stop-Loss (Bruchteil)")
    p.add_argument("--trend", type=int, default=200,
                   help="Trendfilter: nur kaufen über dem N-Tage-Schnitt (0=aus)")
    p.add_argument("--vol-stop", type=float, default=0.0,
                   help="Stop = k × mittlere Tagesbewegung statt festem --stop (0=aus, z. B. 3)")
    p.add_argument("--rr", type=float, default=2.0, help="Chance-Risiko-Verhältnis fürs Ziel (0=aus)")
    p.add_argument("--max-position", type=float, default=1000.0, help="max. Positionswert in $")
    p.add_argument("--daily-loss-limit", type=float, default=0.05, help="Tagesverlustlimit")
    p.add_argument("--min-equity", type=float, default=0.0, help="Ruin-Stopp: unter diesem Equity kein Handel")
    p.add_argument("--loop", type=int, default=0, help="Sekunden zwischen Zyklen (0 = einmal)")
    p.add_argument("--live", action="store_true", help="ECHTES GELD (sonst Paper-Konto)")
    p.add_argument("--yes", action="store_true", help="Live-Bestätigung überspringen")
    p.add_argument("--dry-run", action="store_true", help="Orders nur anzeigen, nicht senden")
    p.add_argument("--selftest", action="store_true", help="Logik offline prüfen und beenden")
    args = p.parse_args()

    if args.selftest:
        sys.exit(selftest())

    key = os.environ.get("ALPACA_API_KEY_ID")
    secret = os.environ.get("ALPACA_API_SECRET_KEY")
    if not key or not secret:
        raise SystemExit(
            "Keine API-Keys gefunden. Setze sie als Umgebungsvariablen:\n"
            "  export ALPACA_API_KEY_ID=dein_key\n"
            "  export ALPACA_API_SECRET_KEY=dein_secret\n"
            "(Keys bekommst du unter alpaca.markets — niemals in den Code schreiben.)"
        )

    base = LIVE_BASE if args.live else PAPER_BASE
    mode = "ECHTES GELD (LIVE)" if args.live else "Paper-Konto (kein echtes Geld)"
    print("=" * 64)
    print(f"  Modus: {mode}")
    print(f"  Symbol {args.symbol} | SMA {args.fast}/{args.slow} | Risiko {args.risk:.1%} "
          f"| Stop {args.stop:.1%} | Cap ${args.max_position:.0f}")
    print("=" * 64)

    if args.live and not args.dry_run and not args.yes:
        print("\n⚠️  Du startest mit ECHTEM GELD. Reale Orders, realer Verlust möglich.")
        if input('   Tippe "ECHTGELD" zum Fortfahren: ').strip() != "ECHTGELD":
            raise SystemExit("Abgebrochen.")

    api = Alpaca(base, key, secret)
    while True:
        try:
            run_cycle(api, args)
        except SystemExit:
            raise
        except Exception as e:                       # ein Zyklus-Fehler killt nicht den Bot
            print(f"[Fehler im Zyklus] {e}", file=sys.stderr, flush=True)
        if args.loop <= 0:
            break
        time.sleep(args.loop)


if __name__ == "__main__":
    main()
