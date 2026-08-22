import pytest
from uuid import uuid4
from app.main import app
from app.dependencies.auth import get_current_user

USER_ID = str(uuid4())

@pytest.fixture(autouse=True)
def override_auth_dependency():
    app.dependency_overrides[get_current_user] = lambda: {"id": USER_ID}
    yield
    app.dependency_overrides = {}

def test_get_dashboard(client, mocker):
    mocker.patch("app.repositories.saved_city_repository.SavedCityRepository.count_by_user", return_value=0)
    mocker.patch("app.repositories.trip_repository.TripRepository.list_by_user", return_value=[])
    mocker.patch("app.repositories.community_post_repository.CommunityPostRepository.list_posts", return_value=[])
    
    resp = client.get("/api/dashboard")
    assert resp.status_code == 200
    data = resp.json()
    assert data["stats"]["upcoming_trips_count"] == 0
