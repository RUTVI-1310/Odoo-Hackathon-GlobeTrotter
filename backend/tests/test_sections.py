import pytest
from uuid import uuid4
from app.main import app
from app.dependencies.auth import get_current_user

USER_ID = str(uuid4())
TRIP_ID = str(uuid4())
SECTION_ID = str(uuid4())

@pytest.fixture(autouse=True)
def override_auth_dependency():
    app.dependency_overrides[get_current_user] = lambda: {"id": USER_ID}
    yield
    app.dependency_overrides = {}

def test_create_section(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value={
        "id": TRIP_ID,
        "user_id": USER_ID,
        "is_public": False
    })
    
    mocker.patch("app.repositories.section_repository.SectionRepository.create", return_value={
        "id": SECTION_ID,
        "trip_id": TRIP_ID,
        "title": "Day 1: Arrival",
        "description": None,
        "date_range_start": "2026-10-01",
        "date_range_end": "2026-10-01",
        "budget": 100.0,
        "order": 0,
        "created_at": "2026-08-22T00:00:00",
        "updated_at": "2026-08-22T00:00:00"
    })
    
    response = client.post(
        f"/api/trips/{TRIP_ID}/sections",
        json={
            "title": "Day 1: Arrival",
            "date_range_start": "2026-10-01",
            "date_range_end": "2026-10-01",
            "budget": 100.0
        }
    )
    assert response.status_code == 201
    assert response.json()["id"] == SECTION_ID

def test_list_sections(client, mocker):
    mocker.patch("app.repositories.trip_repository.TripRepository.get_by_id", return_value={
        "id": TRIP_ID,
        "user_id": USER_ID,
        "is_public": False
    })
    mocker.patch("app.repositories.section_repository.SectionRepository.list_for_trip", return_value=[])
    
    response = client.get(f"/api/trips/{TRIP_ID}/sections")
    assert response.status_code == 200
    assert response.json() == []
