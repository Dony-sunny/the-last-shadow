import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from threading import Barrier
from uuid import uuid4

from serve_pet import Household


class HouseholdTests(unittest.TestCase):
    def test_two_actions_one_retry_and_restart(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory)
            pet = Household(path)
            first = (uuid4().hex, "play")
            second = (uuid4().hex, "comfort")
            gate = Barrier(3)

            def submit(action):
                gate.wait()
                return pet.state(action)

            with ThreadPoolExecutor(max_workers=3) as pool:
                list(pool.map(submit, [first, second, first]))
            latest = pet.state()
            self.assertEqual(latest["version"], 2)
            self.assertEqual(pet.state(first), latest)
            with self.assertRaises(ValueError):
                pet.state((first[0], "notes"))
            reopened = Household(path)
            self.assertEqual(reopened.state(second), latest)
            self.assertEqual(reopened.code, pet.code)
            changed = reopened.state((uuid4().hex, "notes"))
            self.assertEqual((changed["mood"], changed["version"]), ("sad", 3))


if __name__ == "__main__":
    unittest.main()
