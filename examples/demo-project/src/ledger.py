from dataclasses import dataclass

@dataclass(frozen=True)
class LedgerEntry:
    account: str
    amount_cents: int

class Ledger:
    def __init__(self):
        self._entries: list[LedgerEntry] = []
        self._balances: dict[str, int] = {}

    def post(self, account: str, amount_cents: int) -> int:
        if amount_cents == 0:
            raise ValueError('amount must be non-zero')
        self._entries.append(LedgerEntry(account, amount_cents))
        self._balances[account] = self.balance(account) + amount_cents
        return self._balances[account]

    def balance(self, account: str) -> int:
        return self._balances.get(account, 0)

    def snapshot(self) -> dict[str, int]:
        return dict(self._balances)
