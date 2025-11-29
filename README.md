Smart Task Analyzer - Full project (Django backend + modular frontend)

Quick start:

1. Create a virtual environment (recommended):
   python -m venv venv
   venv\Scripts\activate   # Windows
   source venv/bin/activate  # macOS / Linux

2. Install dependencies:
   pip install -r requirements.txt

3. Run migrations (no models used but run it):
   python manage.py migrate

4. Start the server:
   python manage.py runserver

5. Open frontend:
   http://127.0.0.1:8000/static/index.html

Notes:
- Frontend uses CDN for Chart.js, D3 and SortableJS (no local libs required).
- API endpoints:
  POST /api/tasks/analyze/   -> analyze tasks
  POST /api/tasks/suggest/   -> suggest top tasks (body: { tasks: [...], top_n: 3 })

Design decisions and details are included in tasks/utils.py and the README in the repo.
