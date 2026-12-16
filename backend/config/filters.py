from datetime import date

from django.db.models import QuerySet
from rest_framework.exceptions import ValidationError


def parse_iso_date(raw_value: str, param_name: str) -> date:
    try:
        return date.fromisoformat(raw_value.strip())
    except ValueError as exc:
        raise ValidationError(
            {param_name: 'Invalid date format. Expected YYYY-MM-DD.'}
        ) from exc


def filter_by_date_range(
    queryset: QuerySet,
    query_params,
    field_name: str = 'date',
) -> QuerySet:
    exact_date = query_params.get('date')
    if exact_date:
        parsed = parse_iso_date(exact_date, 'date')
        queryset = queryset.filter(**{field_name: parsed})

    start_date = query_params.get('start_date')
    if start_date:
        parsed = parse_iso_date(start_date, 'start_date')
        queryset = queryset.filter(**{f'{field_name}__gte': parsed})

    end_date = query_params.get('end_date')
    if end_date:
        parsed = parse_iso_date(end_date, 'end_date')
        queryset = queryset.filter(**{f'{field_name}__lte': parsed})

    return queryset


def parse_bool_param(raw_value: str | None, param_name: str) -> bool | None:
    if raw_value is None or raw_value == '':
        return None
    normalized = raw_value.strip().lower()
    if normalized in {'true', '1', 'yes'}:
        return True
    if normalized in {'false', '0', 'no'}:
        return False
    raise ValidationError(
        {param_name: 'Invalid boolean value. Use true or false.'}
    )
