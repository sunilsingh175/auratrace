from payment_service.discount import calculate_discount


def test_discount_calculation():
    assert calculate_discount(1000, 10) == 100
    assert calculate_discount(250, 20) == 50
    assert calculate_discount(100, 0) == 0
