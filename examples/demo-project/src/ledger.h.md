# Ledger public interface

- `Ledger.post(account: str, amount_cents: int) -> int`: appends an entry and returns the updated balance in integer cents. Raises `ValueError` for zero amounts.
- `Ledger.balance(account: str) -> int`: returns the current balance, or zero for an unknown account.
- `Ledger.snapshot() -> dict[str, int]`: returns a copy of the account balances.

Entries are append-only in memory. All monetary values are integer cents.
