from datetime import datetime, date
from typing import List, Dict, Tuple
import math

DATE_FMT = "%Y-%m-%d"

# Strategy weight profiles
STRATEGIES = {
    "smart_balance":  {"urgency": 0.4, "importance": 0.3, "effort": 0.15, "dependencies": 0.15},
    "fastest_wins":   {"urgency": 0.2, "importance": 0.2, "effort": 0.45, "dependencies": 0.15},
    "high_impact":    {"urgency": 0.2, "importance": 0.55, "effort": 0.1,  "dependencies": 0.15},
    "deadline_driven":{"urgency": 0.6, "importance": 0.2, "effort": 0.05, "dependencies": 0.15},
}

# -------------------------------------------------------------
# Utility: Safe date parsing
# -------------------------------------------------------------
def parse_date(s: str):
    try:
        return datetime.strptime(s, DATE_FMT).date()
    except Exception:
        return None

# -------------------------------------------------------------
# Detect circular dependencies (DFS)
# -------------------------------------------------------------
def detect_cycles(tasks: List[Dict]) -> Tuple[bool, List[List[str]]]:
    id_map = {str(t.get("id", t.get("title"))): t for t in tasks}

    graph = {}
    for t in tasks:
        tid = str(t.get("id", t.get("title")))
        deps = [str(d) for d in (t.get("dependencies") or [])]
        graph[tid] = deps

    visited = set()
    stack = set()
    cycles = []

    def dfs(node, path):
        if node in stack:
            # Found cycle
            if node in path:
                idx = path.index(node)
                cycles.append(path[idx:] + [node])
            return

        if node in visited:
            return

        visited.add(node)
        stack.add(node)

        for child in graph.get(node, []):
            if child in graph:
                dfs(child, path + [child])

        stack.remove(node)

    for n in graph:
        if n not in visited:
            dfs(n, [n])

    return (len(cycles) > 0, cycles)

# -------------------------------------------------------------
# Main scoring engine
# -------------------------------------------------------------
def compute_scores(tasks: List[Dict], strategy: str = "smart_balance") -> List[Dict]:
    today = date.today()
    weights = STRATEGIES.get(strategy, STRATEGIES["smart_balance"])

    # Preprocess: validate fields + computed internals
    id_map = {}
    for t in tasks:
        tid = str(t.get("id", t.get("title")))
        id_map[tid] = t

        # Due date
        t["_parsed_due"] = parse_date(t.get("due_date"))

        # Importance validation
        imp = t.get("importance")
        if not isinstance(imp, (int, float)) or not (1 <= imp <= 10):
            t["_importance"] = 5.0
            t.setdefault("_invalid_fields", []).append("importance")
        else:
            t["_importance"] = float(imp)

        # Estimated hour validation
        est = t.get("estimated_hours")
        if not isinstance(est, (int, float)) or est <= 0:
            t["_estimated_hours"] = 4.0
            t.setdefault("_invalid_fields", []).append("estimated_hours")
        else:
            t["_estimated_hours"] = float(est)

    # Count dependents (tasks that rely on a task)
    dependents_count = {tid: 0 for tid in id_map}
    for t in tasks:
        for d in (t.get("dependencies") or []):
            d = str(d)
            if d in dependents_count:
                dependents_count[d] += 1

    # Detect circular dependencies
    has_cycle, cycles = detect_cycles(tasks)
    cycle_nodes = set()
    if has_cycle:
        for cyc_list in cycles:
            for node in cyc_list:
                cycle_nodes.add(node)

    results = []
    max_future_days = 60

    for t in tasks:
        tid = str(t.get("id", t.get("title")))
        parsed = t["_parsed_due"]

        # --------------------------
        # Urgency scoring
        # --------------------------
        if parsed is None:
            urgency_raw = 0.3
        else:
            days_to_due = (parsed - today).days
            if days_to_due < 0:
                # past due: score > 1 up to 2
                urgency_raw = 1.0 + min(abs(days_to_due) / 30.0, 1.0)
            else:
                urgency_raw = max(0.0, 1 - (days_to_due / max_future_days))

        importance_raw = (t["_importance"] - 1) / 9.0

        # Effort: smaller = better
        est = t["_estimated_hours"]
        effort_raw = 1 / (1 + math.log1p(est))

        deps_raw = min(dependents_count.get(tid, 0) / 5.0, 1.0)

        # Weighted score
        score = (
            urgency_raw * weights["urgency"]
            + importance_raw * weights["importance"]
            + effort_raw * weights["effort"]
            + deps_raw * weights["dependencies"]
        )

        explanation = []
        if parsed is None:
            explanation.append("No due date")
        else:
            explanation.append(f"Due in {(parsed - today).days} day(s)")

        explanation.append(f"Importance={t['_importance']}/10")
        explanation.append(f"Estimated hours={t['_estimated_hours']}")

        if dependents_count.get(tid, 0) > 0:
            explanation.append(f"Blocks {dependents_count[tid]} task(s)")

        # Apply cycle penalty
        if tid in cycle_nodes:
            explanation.append("In circular dependency")
            score *= 0.75  # penalty

        # Normalize 0–100
        final_score = max(0.0, min(100.0, score * 100))

        results.append({
            "id": t.get("id"),
            "title": t.get("title"),
            "score": round(final_score, 2),
            "breakdown": {
                "urgency_raw": round(urgency_raw, 4),
                "importance_raw": round(importance_raw, 4),
                "effort_raw": round(effort_raw, 4),
                "dependencies_raw": round(deps_raw, 4),
                "weights": weights
            },
            "explanation": "; ".join(explanation),
            "original": t,
            "cycle": tid in cycle_nodes,
            "invalid_fields": t.get("_invalid_fields", [])
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results

# -------------------------------------------------------------
# Alias required for assignment + unit tests
# -------------------------------------------------------------
def compute_priority_score(task_list, strategy="smart_balance"):
    """Compatibility wrapper for unit tests."""
    return compute_scores(task_list, strategy=strategy)
