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

def test_list_cities(client, mocker):
    mocker.patch("app.repositories.city_repository.CityRepository.list_cities", return_value=[])
    
    response = client.get("/api/cities")
    assert response.status_code == 200
    assert response.json() == {"cities": []}

def test_get_city(client, mocker):
    mocker.patch("app.repositories.city_repository.CityRepository.get_by_id", return_value={
        "id": CITY_ID,
        "name": "Paris",
        "country": "France",
        "description": "City of Light",
        "image_url": "http://example.com/paris.jpg",
        "is_popular": True
    })
    
    response = client.get(f"/api/cities/{CITY_ID}")
    assert response.status_code == 200
    assert response.json()["id"] == CITY_ID

def test_discovery_suggestions(client, mocker):
    mocker.patch("app.repositories.city_repository.CityRepository.get_by_id", return_value={
        "id": CITY_ID,
        "name": "Paris",
        "country": "France"
    })
    mocker.patch("app.repositories.discovery_activity_repository.DiscoveryActivityRepository.get_by_city", return_value=[])
    
    response = client.get(f"/api/discovery/places/{CITY_ID}/activities")
    assert response.status_code == 200
    assert response.json() == {"activities": []}
