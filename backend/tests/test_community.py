import pytest
from uuid import uuid4
from app.main import app
from app.dependencies.auth import get_current_user

USER_ID = str(uuid4())
POST_ID = str(uuid4())

@pytest.fixture(autouse=True)
def override_auth_dependency():
    app.dependency_overrides[get_current_user] = lambda: {"id": USER_ID}
    yield
    app.dependency_overrides = {}

def test_create_post(client, mocker):
    mocker.patch("app.repositories.community_post_repository.CommunityPostRepository.create", return_value={
        "id": POST_ID, "user_id": USER_ID, "title": "Test Title", "content": "Test content", "likes_count": 0, "created_at": "2026-08-22T00:00:00Z"
    })
    resp = client.post("/api/community/posts", json={"title": "Test Title", "content": "Test content"})
    assert resp.status_code == 201

def test_list_posts(client, mocker):
    mocker.patch("app.repositories.community_post_repository.CommunityPostRepository.list_posts", return_value=[])
    resp = client.get("/api/community/posts")
    assert resp.status_code == 200
