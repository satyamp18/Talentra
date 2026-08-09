from app.models.models import StudentProfile

def calculate_profile_strength(profile: StudentProfile) -> int:
    score = 0
    if profile.degree and profile.branch:
        score += 20
    elif profile.degree or profile.branch:
        score += 10

    if profile.graduation_year and profile.cgpa and profile.cgpa > 0:
        score += 20
    elif profile.graduation_year or (profile.cgpa and profile.cgpa > 0):
        score += 10

    skills = profile.skills or []
    if len(skills) >= 5:
        score += 25
    elif len(skills) >= 3:
        score += 20
    elif len(skills) >= 1:
        score += 10

    interests = profile.interests or []
    if len(interests) >= 3:
        score += 15
    elif len(interests) >= 1:
        score += 10

    categories = profile.category_preferences or []
    if len(categories) >= 2:
        score += 10
    elif len(categories) >= 1:
        score += 5

    goals = profile.goals or []
    if len(goals) >= 1:
        score += 10

    return min(score, 100)
