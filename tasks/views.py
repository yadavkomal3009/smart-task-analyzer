from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import TaskInputSerializer
from .utils import compute_scores, detect_cycles

class AnalyzeTasksView(APIView):
    def post(self, request):
        data = request.data
        tasks = data.get('tasks', [])
        strategy = data.get('strategy', 'smart_balance')
        validated = []
        errors = []
        for idx, t in enumerate(tasks):
            s = TaskInputSerializer(data=t)
            if s.is_valid():
                validated.append(s.validated_data)
            else:
                errors.append({'index': idx, 'errors': s.errors})
        processed = compute_scores(validated, strategy=strategy)
        if errors:
            return Response({'warning': 'Some tasks had validation errors', 'validation_errors': errors, 'result': processed}, status=status.HTTP_206_PARTIAL_CONTENT)
        return Response({'result': processed})

class SuggestTasksView(APIView):
    def post(self, request):
        data = request.data
        tasks = data.get('tasks', [])
        strategy = data.get('strategy', 'smart_balance')
        top_n = int(data.get('top_n', 3))
        validated = []
        for t in tasks:
            s = TaskInputSerializer(data=t)
            if s.is_valid():
                validated.append(s.validated_data)
        processed = compute_scores(validated, strategy=strategy)
        top = processed[:top_n]
        for p in top:
            reasons = []
            br = p['breakdown']
            if p['cycle']:
                reasons.append('Resolve circular dependency')
            if p['original'].get('due_date'):
                reasons.append(f"Due {p['original'].get('due_date')}")
            if br['effort_raw'] > 0.6:
                reasons.append('Quick win')
            if br['importance_raw'] > 0.7:
                reasons.append('High impact')
            if p['original'].get('dependencies'):
                reasons.append('Blocks other work')
            p['choice_reasons'] = reasons
        return Response({'top': top})
