from django.test import TestCase
from tasks.utils import compute_scores
from datetime import date, timedelta


class TestScoringAlgorithm(TestCase):

    def test_higher_importance_gets_higher_score(self):
        """Tasks with higher importance should score higher."""
        t1 = {
            "title": "Low importance task",
            "due_date": str(date.today() + timedelta(days=5)),
            "estimated_hours": 3,
            "importance": 3,
            "dependencies": []
        }

        t2 = {
            "title": "High importance task",
            "due_date": str(date.today() + timedelta(days=5)),
            "estimated_hours": 3,
            "importance": 9,
            "dependencies": []
        }

        score1 = compute_scores([t1])[0]["score"]
        score2 = compute_scores([t2])[0]["score"]

        self.assertTrue(score2 > score1)

    def test_past_due_tasks_get_higher_urgency(self):
        """Past due tasks should have a higher score due to urgency."""
        t_past = {
            "title": "Past due task",
            "due_date": str(date.today() - timedelta(days=2)),
            "estimated_hours": 2,
            "importance": 5,
            "dependencies": []
        }

        t_future = {
            "title": "Future task",
            "due_date": str(date.today() + timedelta(days=3)),
            "estimated_hours": 2,
            "importance": 5,
            "dependencies": []
        }

        score_past = compute_scores([t_past])[0]["score"]
        score_future = compute_scores([t_future])[0]["score"]

        self.assertTrue(score_past > score_future)

    def test_dependencies_increase_priority(self):
        """
        Tasks that OTHER tasks depend on (blockers)
        must have higher priority.
        """

        t1 = {
            "id": "A",
            "title": "Normal task",
            "due_date": str(date.today() + timedelta(days=2)),
            "estimated_hours": 3,
            "importance": 5,
            "dependencies": []
        }

        t2 = {
            "id": "B",
            "title": "Blocker task",
            "due_date": str(date.today() + timedelta(days=2)),
            "estimated_hours": 3,
            "importance": 5,
            "dependencies": []
        }

        # A depends on B → B must be completed first
        t1["dependencies"] = ["B"]

        scored = compute_scores([t1, t2])

        scoreA = [t for t in scored if t["id"] == "A"][0]["score"]
        scoreB = [t for t in scored if t["id"] == "B"][0]["score"]

        self.assertTrue(scoreB > scoreA)
