from apps.orders.services.text_parser import parse_order_text


def test_parse_order_text():
    result = parse_order_text(
        "Завтра нужна Газель из Москвы в Ярославль, "
        "вес 1,5 тонны, цена 41 тысяча рублей"
    )
    assert result["origin_city"] == "Москвы"
    assert result["destination_city"] == "Ярославль"
    assert result["weight_kg"] == 1500
    assert result["price"] == 41000
    assert result["body_type"] == "van"
    assert result["confidence"] >= 80
