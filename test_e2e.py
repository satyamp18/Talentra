import httpx
import sys

BASE_URL = "http://127.0.0.1:8000/api"

def test_full_e2e_flow():
    client = httpx.Client(base_url=BASE_URL, timeout=10.0)

    print("1. Testing Root API...")
    r = client.get("http://127.0.0.1:8000/")
    assert r.status_code == 200, f"Root API failed: {r.text}"
    print("[OK] Root API online:", r.json()["title"])

    print("\n2. Testing Registration...")
    email = "testuser_e2e@talentra.ai"
    reg_payload = {
        "full_name": "E2E Test Student",
        "email": email,
        "password": "testpassword123"
    }
    r = client.post("/auth/register", json=reg_payload)
    if r.status_code != 201:
        print("User already exists, proceeding to login...")
    else:
        print("[OK] Registered user:", r.json()["email"])

    print("\n3. Testing Login...")
    login_payload = {
        "email": email,
        "password": "testpassword123"
    }
    r = client.post("/auth/login", json=login_payload)
    assert r.status_code == 200, f"Login failed: {r.text}"
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("[OK] Logged in successfully. Token acquired.")

    print("\n4. Testing Onboarding / Profile Update...")
    profile_payload = {
        "college": "Stanford University",
        "degree": "B.Tech",
        "branch": "Computer Science",
        "graduation_year": 2027,
        "cgpa": 9.2,
        "country": "USA",
        "city": "Palo Alto",
        "skills": [
            {"name": "Python", "level": "Advanced"},
            {"name": "FastAPI", "level": "Intermediate"},
            {"name": "Machine Learning", "level": "Intermediate"}
        ],
        "interests": ["AI/ML", "Backend", "Hackathons"],
        "category_preferences": ["Hackathons", "Fellowships"],
        "goals": ["Software Engineering", "AI/ML"]
    }
    r = client.put("/users/me/profile", json=profile_payload, headers=headers)
    assert r.status_code == 200, f"Profile update failed: {r.text}"
    profile_strength = r.json()["profile_strength"]
    print(f"[OK] Profile updated. Profile Strength: {profile_strength}%")

    print("\n5. Testing Recommendations ML Endpoint...")
    r = client.get("/recommendations", headers=headers)
    assert r.status_code == 200, f"Recommendations failed: {r.text}"
    recs = r.json()
    assert len(recs) > 0, "No recommendations returned!"
    top_rec = recs[0]
    print(f"[OK] {len(recs)} Recommendations returned. Top Match: '{top_rec['opportunity']['title']}' ({top_rec['match_score']}% Match)")

    print("\n6. Testing Dashboard Endpoint...")
    r = client.get("/dashboard", headers=headers)
    assert r.status_code == 200, f"Dashboard failed: {r.text}"
    dash = r.json()
    print(f"[OK] Dashboard loaded. Strength: {dash['profile_strength']}%, Top Matches Count: {len(dash['top_matches'])}")

    print("\n7. Testing Discover Opportunities List...")
    r = client.get("/opportunities", headers=headers)
    assert r.status_code == 200, f"Opportunities list failed: {r.text}"
    opps = r.json()["items"]
    print(f"[OK] Total Opportunities returned: {r.json()['total']}")

    opp_id = opps[0]["id"]

    print(f"\n8. Testing Opportunity Detail for ID {opp_id}...")
    r = client.get(f"/opportunities/{opp_id}", headers=headers)
    assert r.status_code == 200, f"Opportunity detail failed: {r.text}"
    print(f"[OK] Opportunity Detail: '{r.json()['title']}'")

    print(f"\n9. Testing Eligibility Engine for ID {opp_id}...")
    r = client.get(f"/opportunities/{opp_id}/eligibility", headers=headers)
    assert r.status_code == 200, f"Eligibility check failed: {r.text}"
    print(f"[OK] Eligibility Result: {r.json()['status']} (Score: {r.json()['score']}%)")

    print(f"\n10. Testing Skill Gap Analysis for ID {opp_id}...")
    r = client.get(f"/opportunities/{opp_id}/skill-gap", headers=headers)
    assert r.status_code == 200, f"Skill gap check failed: {r.text}"
    print(f"[OK] Skill Gap Alignment: {r.json()['skill_alignment_score']}%, Matched: {r.json()['matched_skills']}")

    print(f"\n11. Testing AI Explanation for ID {opp_id}...")
    r = client.get(f"/opportunities/{opp_id}/ai-explanation", headers=headers)
    assert r.status_code == 200, f"AI explanation failed: {r.text}"
    print(f"[OK] AI Explanation Why Matched: {r.json()['why_matched'][0]}")

    print(f"\n12. Testing Save & Unsave Opportunity...")
    r = client.post(f"/opportunities/{opp_id}/save", headers=headers)
    assert r.status_code == 201, f"Save failed: {r.text}"
    r = client.get("/saved", headers=headers)
    assert len(r.json()) > 0, "Saved list is empty"
    print("[OK] Opportunity saved successfully to board.")

    print(f"\n13. Testing Application Tracking...")
    r = client.post(f"/opportunities/{opp_id}/apply", headers=headers, params={"notes": "E2E Test submission"})
    assert r.status_code == 200, f"Apply failed: {r.text}"
    r = client.get("/applications", headers=headers)
    assert len(r.json()) > 0, "Applications list is empty"
    print("[OK] Application recorded in internal pipeline.")

    print("\n14. Testing Interaction Tracking...")
    r = client.post("/interactions", json={"opportunity_id": opp_id, "action": "VIEW"}, headers=headers)
    assert r.status_code == 201, f"Interaction logging failed: {r.text}"
    print("[OK] Interaction logged successfully.")

    print("\n15. Testing Analytics Metrics...")
    r = client.get("/analytics", headers=headers)
    assert r.status_code == 200, f"Analytics failed: {r.text}"
    print("[OK] Analytics metrics fetched successfully.")

    print("\n16. Testing Admin Login & Metrics...")
    r = client.post("/auth/login", json={"email": "admin@talentra.ai", "password": "admin123"})
    assert r.status_code == 200, f"Admin login failed: {r.text}"
    admin_headers = {"Authorization": f"Bearer {r.json()['access_token']}"}
    r = client.get("/admin/metrics", headers=admin_headers)
    assert r.status_code == 200, f"Admin metrics failed: {r.text}"
    print("[OK] Admin metrics verified. Total Opps:", r.json()["total_opportunities"])

    print("\nALL E2E INTEGRATION TESTS PASSED 100% PERFECTLY!")

if __name__ == "__main__":
    test_full_e2e_flow()
