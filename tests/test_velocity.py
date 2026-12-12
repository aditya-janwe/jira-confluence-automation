import argparse
import contextlib
import io
import unittest
from decimal import Decimal
from unittest.mock import patch

from tools.velocity import calculate_velocity, main, parse_story_points


class SprintVelocityTests(unittest.TestCase):
    def test_sums_integer_and_fractional_story_points(self):
        velocity = calculate_velocity(
            [Decimal("3"), Decimal("5.5"), Decimal("8")]
        )

        self.assertEqual(velocity, Decimal("16.5"))

    def test_empty_values_have_zero_velocity(self):
        self.assertEqual(calculate_velocity([]), Decimal("0"))

    def test_rejects_negative_or_non_finite_values(self):
        with self.assertRaisesRegex(ValueError, "non-negative"):
            calculate_velocity([Decimal("-1")])
        with self.assertRaisesRegex(ValueError, "finite"):
            calculate_velocity([Decimal("Infinity")])

    def test_cli_prints_total_velocity(self):
        output = io.StringIO()
        with patch(
            "sys.argv", ["velocity.py", "3", "5.5", "8"]
        ), contextlib.redirect_stdout(output):
            main()

        self.assertEqual(output.getvalue(), "Sprint velocity: 16.5 story points\n")

    def test_parser_rejects_negative_values(self):
        with self.assertRaisesRegex(argparse.ArgumentTypeError, "non-negative"):
            parse_story_points("-1")


if __name__ == "__main__":
    unittest.main()
