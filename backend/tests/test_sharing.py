import pytest
from uuid import uuid4
from app.main import app
from app.dependencies.auth import get_current_user

USER_ID = str(uuid4())
TRIP_ID = str(uuid4())

@pytest.fixture(autouse=True)
def override_auth_dependency():
    app.dependency_overrides[get_current_user] = lambda: {"id": USER_ID}
    yield
    app.dependency_overrides = {}

def test_share_trip(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value={"id": TRIP_ID})
    resp = client.post(f"/api/sharing/trips/{TRIP_ID}/share")
    assert resp.status_code == 200
    assert "shareable_link" in resp.json()
