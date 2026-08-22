import pytest
from uuid import uuid4
from app.main import app
from app.dependencies.auth import get_current_user

USER_ID = str(uuid4())
TRIP_ID = str(uuid4())
SECTION_ID = str(uuid4())
ACTIVITY_ID = str(uuid4())

@pytest.fixture(autouse=True)
def override_auth_dependency():
    app.dependency_overrides[get_current_user] = lambda: {"id": USER_ID}
    yield
    app.dependency_overrides = {}

def test_create_activity(client, mocker):
    mocker.patch("app.repositories.section_repository.SectionRepository.get_by_id", return_value={
        "id": SECTION_ID,
        "trip_id": TRIP_ID
    })
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value={
        "id": TRIP_ID,
        "user_id": USER_ID,
        "is_public": False
    })
    
    mocker.patch("app.repositories.activity_repository.ActivityRepository.create", return_value={
        "id": ACTIVITY_ID,
        "section_id": SECTION_ID,
        "name": "Eiffel Tower",
        "type": "activity",
        "day": 1,
        "expense": 50.0,
        "duration_minutes": 120,
        "notes": None,
        "created_at": "2026-08-22T00:00:00",
        "updated_at": "2026-08-22T00:00:00"
    })
    
    response = client.post(
        f"/api/sections/{SECTION_ID}/activities",
        json={
            "name": "Eiffel Tower",
            "type": "activity",
            "expense": 50.0
        }
    )
    assert response.status_code == 201
    assert response.json()["id"] == ACTIVITY_ID

def test_create_activity_invalid_type(client, mocker):
    mocker.patch("app.repositories.section_repository.SectionRepository.get_by_id", return_value={
        "id": SECTION_ID,
        "trip_id": TRIP_ID
    })
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value={
        "id": TRIP_ID,
        "user_id": USER_ID,
        "is_public": False
    })
    
    response = client.post(
        f"/api/sections/{SECTION_ID}/activities",
        json={
            "name": "Eiffel Tower",
            "type": "invalid_type"
        }
    )
    assert response.status_code == 400
