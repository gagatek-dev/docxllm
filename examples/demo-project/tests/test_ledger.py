import unittest
from src.ledger import Ledger

class LedgerTest(unittest.TestCase):
    def test_post_and_balance(self):
        ledger = Ledger()
        self.assertEqual(ledger.balance('acct_1'), 0)
        self.assertEqual(ledger.post('acct_1', 1500), 1500)
        self.assertEqual(ledger.post('acct_1', -500), 1000)
        self.assertEqual(ledger.snapshot(), {'acct_1': 1000})
        with self.assertRaises(ValueError):
            ledger.post('acct_1', 0)
