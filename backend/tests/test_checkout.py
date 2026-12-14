from app.main import find_paid

def test_confirmation():
    item={'id':'test','status':'PAID','currency':'MXN','paymentMethod':'CODI','amount':0.01}
    assert find_paid({'items':[item]})=='test'
    for change in [{'status':'PENDING'},{'amount':1},{'currency':'USD'},{'paymentMethod':'CARD'}]:
        assert find_paid({'items':[item|change]}) is None
    assert find_paid({'items':[]}) is None
