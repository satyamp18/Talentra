from fastapi.testclient import TestClient

def test_register_and_login(client: TestClient):
    # Test Register
    reg_payload = {
        "full_name": "Test Student",
        "email": "teststudent@example.com",
        "password": "secretpassword123"
    }
    response = client.post("/api/auth/register", json=reg_payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "teststudent@example.com"
    assert data["full_name"] == "Test Student"

    # Test Duplicate Registration
    response_dup = client.post("/api/auth/register", json=reg_payload)
    assert response_dup.status_code == 400

    # Test Login
    login_payload = {
        "email": "teststudent@example.com",
        "password": "secretpassword123"
    }
    response_login = client.post("/api/auth/login", json=login_payload)
    assert response_login.status_code == 200
    token_data = response_login.json()
    assert "access_token" in token_data
    assert token_data["token_type"] == "bearer"
