from app import app


def test_devices_and_earnings():
    client = app.test_client()
    devices = client.get('/devices').get_json()
    assert isinstance(devices, list) and devices
    assert {'name', 'online', 'earnings', 'last_sync'} <= set(devices[0])
    total = client.get('/earnings').get_json()['total']
    assert abs(total - sum(d['earnings'] for d in devices)) < 1e-9
