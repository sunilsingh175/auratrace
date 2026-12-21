"""Payment discount calculation utilities."""


def calculate_discount(amount: float, percentage: float) -> float:
    """Return the discount amount for a given base amount and percentage."""
    if amount < 0:
        raise ValueError("amount must be non-negative")
    if not 0 <= percentage <= 100:
        raise ValueError("percentage must be between 0 and 100")
    return amount * percentage / 100
