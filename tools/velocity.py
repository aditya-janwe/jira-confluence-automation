"""Calculate sprint velocity from completed story point values."""

import argparse
from decimal import Decimal, InvalidOperation
from typing import Iterable


def parse_story_points(value: str) -> Decimal:
    try:
        points = Decimal(value)
    except InvalidOperation as error:
        raise argparse.ArgumentTypeError("must be a number") from error

    if not points.is_finite():
        raise argparse.ArgumentTypeError("must be a finite number")
    if points < 0:
        raise argparse.ArgumentTypeError("must be non-negative")
    return points


def calculate_velocity(story_points: Iterable[Decimal]) -> Decimal:
    total = Decimal(0)
    for points in story_points:
        if not points.is_finite():
            raise ValueError("story point values must be finite")
        if points < 0:
            raise ValueError("story point values must be non-negative")
        total += points
    if not total.is_finite():
        raise ValueError("total story points must be finite")
    return total


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Calculate sprint velocity as the sum of completed story points."
    )
    parser.add_argument(
        "story_points",
        nargs="+",
        type=parse_story_points,
        metavar="POINTS",
        help="completed issue story points (one or more values)",
    )
    args = parser.parse_args()
    velocity = calculate_velocity(args.story_points)
    print(f"Sprint velocity: {format(velocity, 'f')} story points")


if __name__ == "__main__":
    main()
