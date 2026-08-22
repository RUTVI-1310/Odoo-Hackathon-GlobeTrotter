import pytest
from uuid import uuid4
from app.main import app
from app.dependencies.auth import get_current_user

USER_ID = str(uuid4())
CITY_ID = str(uuid4())

@pytest.fixture(autouse=True)
def override_auth_dependency():
    app.dependency_overrides[get_current_user] = lambda: {"id": USER_ID}
    yield
    app.dependency_overrides = {}

def test_get_my_profile(client, mocker):
    mocker.patch("app.repositories.user_repository.UserRepository.get_by_id", return_value={
        "id": USER_ID, "email": "test@test.com", "full_name": "Test User"
    })
    resp = client.get("/api/users/me")
    assert resp.status_code == 200
    assert resp.json()["email"] == "test@test.com"

def test_save_city(client, mocker):
    mocker.patch("app.repositories.city_repository.CityRepository.get_by_id", return_value={"id": CITY_ID})
    mocker.patch("app.repositories.saved_city_repository.SavedCityRepository.add", return_value={
        "id": str(uuid4()), "user_id": USER_ID, "city_id": CITY_ID, "saved_at": "2026-08-22T00:00:00Z"
    })
    resp = client.post("/api/users/me/saved-cities", json={"city_id": CITY_ID})
    assert resp.status_code == 201

def test_list_saved_cities(client, mocker):
    mocker.patch("app.repositories.saved_city_repository.SavedCityRepository.list_by_user", return_value=[])
    resp = client.get("/api/users/me/saved-cities")
    assert resp.status_code == 200
