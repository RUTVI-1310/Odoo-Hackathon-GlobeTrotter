def test_register_success(client, mocker):
    # Mocking DB repository to avoid needing a real DB
    mocker.patch("app.repositories.user_repository.UserRepository.get_by_email", return_value=None)
    mocker.patch("app.repositories.user_repository.UserRepository.create", return_value={"id": "123e4567-e89b-12d3-a456-426614174000"})
    
    response = client.post(
        "/api/auth/register",
        json={
            "first_name": "John",
            "last_name": "Doe",
            "email": "john@example.com",
            "password": "securepassword123"
        }
    )
    assert response.status_code == 201
    assert "token" in response.json()

def test_register_duplicate_email(client, mocker):
    mocker.patch("app.repositories.user_repository.UserRepository.get_by_email", return_value={"id": "existing-id"})
    
    response = client.post(
        "/api/auth/register",
        json={
            "first_name": "John",
            "last_name": "Doe",
            "email": "existing@example.com",
            "password": "securepassword123"
        }
    )
    assert response.status_code == 409
    assert response.json()["detail"] == "User with this email already exists"

def test_login_success(client, mocker):
    from app.core.security import hash_password
    hashed_pwd = hash_password("securepassword123")
    
    mocker.patch("app.repositories.user_repository.UserRepository.get_by_email", return_value={
        "id": "123e4567-e89b-12d3-a456-426614174000",
        "password_hash": hashed_pwd
    })
    
    response = client.post(
        "/api/auth/login",
        json={
            "email": "john@example.com",
            "password": "securepassword123"
        }
    )
    assert response.status_code == 200
    assert "token" in response.json()

def test_login_invalid_credentials(client, mocker):
    mocker.patch("app.repositories.user_repository.UserRepository.get_by_email", return_value=None)
    
    response = client.post(
        "/api/auth/login",
        json={
            "email": "wrong@example.com",
            "password": "wrongpassword"
        }
    )
    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"
