from decimal import Decimal


principal = Decimal("15847")
annual_rate = Decimal("0.0734")
months = 8 * 12 + 7

amount = principal * (Decimal("1") + annual_rate / Decimal("12")) ** months
interest = amount - principal

print(f"Final amount: ${amount:.2f}")
print(f"Total interest: ${interest:.2f}")
