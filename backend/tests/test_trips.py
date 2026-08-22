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

def test_create_trip(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.create", return_value={
        "id": TRIP_ID,
        "user_id": USER_ID,
        "name": "Paris Trip",
        "start_date": "2026-10-01",
        "end_date": "2026-10-10",
        "place": "Paris",
        "description": None,
        "is_public": False,
        "share_token": None,
        "created_at": "2026-08-22T00:00:00",
        "updated_at": "2026-08-22T00:00:00"
    })
    
    response = client.post(
        "/api/trips",
        json={
            "name": "Paris Trip",
            "start_date": "2026-10-01",
            "end_date": "2026-10-10",
            "place": "Paris"
        }
    )
    assert response.status_code == 201
    assert response.json()["id"] == TRIP_ID
    assert response.json()["status"] == "upcoming"

def test_list_trips(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.list_for_user", return_value=[])
    
    response = client.get("/api/trips")
    assert response.status_code == 200
    assert response.json()["trips"] == []
    
def test_get_trip_forbidden(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value={
        "id": TRIP_ID,
        "user_id": str(uuid4()), # Different user
        "name": "Secret Trip",
        "start_date": "2026-10-01",
        "end_date": "2026-10-10",
        "place": "Secret",
        "description": None,
        "is_public": False,
        "share_token": None,
        "created_at": "2026-08-22T00:00:00",
        "updated_at": "2026-08-22T00:00:00"
    })
    
    response = client.get(f"/api/trips/{TRIP_ID}")
    assert response.status_code == 403
    
def test_get_trip_not_found(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value=None)
    
    response = client.get(f"/api/trips/{TRIP_ID}")
    assert response.status_code == 404
