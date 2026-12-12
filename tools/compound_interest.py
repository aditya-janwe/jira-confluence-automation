import argparse
from decimal import Decimal, InvalidOperation


def parse_decimal(value: str) -> Decimal:
    try:
        number = Decimal(value)
    except InvalidOperation as error:
        raise argparse.ArgumentTypeError("must be a number") from error

    if not number.is_finite():
        raise argparse.ArgumentTypeError("must be a finite number")
    return number


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Calculate compound interest using an annual rate in percent."
    )
    parser.add_argument("principal", type=parse_decimal, help="starting principal")
    parser.add_argument(
        "annual_rate",
        type=parse_decimal,
        help="annual interest rate as a percentage (for example, 7.34)",
    )
    parser.add_argument(
        "compounds_per_year",
        type=int,
        help="number of compounding periods per year",
    )
    parser.add_argument("years", type=parse_decimal, help="total time in years")
    args = parser.parse_args()

    if args.principal < 0:
        parser.error("principal must be non-negative")
    if args.compounds_per_year <= 0:
        parser.error("compounds_per_year must be greater than zero")
    if args.years < 0:
        parser.error("years must be non-negative")

    periodic_rate = args.annual_rate / Decimal(100 * args.compounds_per_year)
    if Decimal(1) + periodic_rate <= 0:
        parser.error("annual_rate is too low for the selected compounding frequency")

    amount = args.principal * (Decimal(1) + periodic_rate) ** (
        Decimal(args.compounds_per_year) * args.years
    )
    interest = amount - args.principal

    print(f"Final amount: ${amount:,.2f}")
    print(f"Interest earned: ${interest:,.2f}")


if __name__ == "__main__":
    main()
