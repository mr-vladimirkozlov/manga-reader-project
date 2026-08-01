import json
import os

import psycopg2


def _resp(status, body):
    return {
        'statusCode': status,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, X-Auth-Token',
        },
        'isBase64Encoded': False,
        'body': json.dumps(body),
    }


def _auth_user(cur, token):
    if not token:
        return None
    cur.execute(
        "SELECT u.id FROM sessions s JOIN users u ON u.id = s.user_id "
        "WHERE s.token = %s AND s.expires_at > CURRENT_TIMESTAMP",
        (token,),
    )
    row = cur.fetchone()
    return row[0] if row else None


def _level_from_exp(exp: int):
    '''Уровень растёт нелинейно: для уровня N нужно 50*N*(N-1) опыта (глав).'''
    level = 1
    while 50 * (level + 1) * level <= exp:
        level += 1
    cur_floor = 50 * level * (level - 1)
    next_floor = 50 * (level + 1) * level
    return {
        'level': level,
        'exp': exp,
        'in_level': exp - cur_floor,
        'to_next': next_floor - cur_floor,
        'remaining': next_floor - exp,
    }


def _compute_badges(exp, titles_count, finished_count, chapters_max_title, distinct_days):
    return [
        {'id': 'first_steps', 'name': 'Первые шаги', 'icon': 'Footprints', 'desc': 'Начал читать первый тайтл', 'earned': titles_count >= 1},
        {'id': 'reader', 'name': 'Книголюб', 'icon': 'BookOpen', 'desc': 'Прочитано 50 глав', 'earned': exp >= 50},
        {'id': 'marathoner', 'name': 'Марафонец', 'icon': 'Flame', 'desc': 'Прочитано 300 глав', 'earned': exp >= 300},
        {'id': 'devourer', 'name': 'Пожиратель книг', 'icon': 'Sparkles', 'desc': 'Прочитано 1000 глав', 'earned': exp >= 1000},
        {'id': 'collector', 'name': 'Коллекционер', 'icon': 'Library', 'desc': 'В библиотеке 5 тайтлов', 'earned': titles_count >= 5},
        {'id': 'finisher', 'name': 'Финалист', 'icon': 'CheckCheck', 'desc': 'Дочитал тайтл до конца', 'earned': finished_count >= 1},
        {'id': 'devoted', 'name': 'Преданный фанат', 'icon': 'Heart', 'desc': 'Один тайтл — 100+ глав', 'earned': chapters_max_title >= 100},
        {'id': 'regular', 'name': 'Завсегдатай', 'icon': 'CalendarCheck', 'desc': 'Читал в 3 разных дня', 'earned': distinct_days >= 3},
    ]


def handler(event: dict, context) -> dict:
    '''Прогресс чтения: список тайтлов, сохранение главы и расчёт уровня/значков читателя.'''
    method = event.get('httpMethod', 'GET')
    if method == 'OPTIONS':
        return _resp(200, {})

    headers = event.get('headers', {})
    token = headers.get('X-Auth-Token') or headers.get('x-auth-token')

    conn = psycopg2.connect(os.environ['DATABASE_URL'])
    conn.autocommit = True
    cur = conn.cursor()
    try:
        user_id = _auth_user(cur, token)
        if not user_id:
            return _resp(401, {'error': 'unauthorized'})

        params = event.get('queryStringParameters') or {}

        if method == 'GET' and params.get('action') == 'stats':
            cur.execute(
                "SELECT COALESCE(SUM(last_chapter), 0), COUNT(*), "
                "COALESCE(MAX(last_chapter), 0), "
                "COUNT(*) FILTER (WHERE total_chapters > 0 AND last_chapter >= total_chapters), "
                "COUNT(DISTINCT DATE(updated_at)) "
                "FROM reading_progress WHERE user_id = %s",
                (user_id,),
            )
            row = cur.fetchone()
            exp = int(row[0] or 0)
            titles_count = int(row[1] or 0)
            chapters_max_title = int(row[2] or 0)
            finished_count = int(row[3] or 0)
            distinct_days = int(row[4] or 0)

            lvl = _level_from_exp(exp)
            badges = _compute_badges(exp, titles_count, finished_count, chapters_max_title, distinct_days)

            return _resp(200, {
                'level': lvl['level'],
                'exp': lvl['exp'],
                'in_level': lvl['in_level'],
                'to_next': lvl['to_next'],
                'remaining': lvl['remaining'],
                'chapters_read': exp,
                'titles_count': titles_count,
                'finished_count': finished_count,
                'active_days': distinct_days,
                'badges': badges,
            })

        if method == 'GET':
            cur.execute(
                "SELECT title_id, title_name, cover_url, last_volume, last_chapter, "
                "total_chapters, status, updated_at "
                "FROM reading_progress WHERE user_id = %s ORDER BY updated_at DESC",
                (user_id,),
            )
            items = [
                {
                    'title_id': r[0], 'title_name': r[1], 'cover_url': r[2],
                    'last_volume': r[3], 'last_chapter': r[4], 'total_chapters': r[5],
                    'status': r[6], 'updated_at': r[7].isoformat() if r[7] else None,
                }
                for r in cur.fetchall()
            ]
            return _resp(200, {'items': items})

        body = json.loads(event.get('body') or '{}')
        title_id = body.get('title_id')
        if title_id is None:
            return _resp(400, {'error': 'no_title_id'})

        cur.execute(
            "INSERT INTO reading_progress "
            "(user_id, title_id, title_name, cover_url, last_volume, last_chapter, total_chapters, status) "
            "VALUES (%s, %s, %s, %s, %s, %s, %s, %s) "
            "ON CONFLICT (user_id, title_id) DO UPDATE SET "
            "last_volume = EXCLUDED.last_volume, last_chapter = EXCLUDED.last_chapter, "
            "total_chapters = EXCLUDED.total_chapters, status = EXCLUDED.status, "
            "updated_at = CURRENT_TIMESTAMP",
            (
                user_id, title_id, body.get('title_name', ''), body.get('cover_url'),
                int(body.get('last_volume', 1)), int(body.get('last_chapter', 1)),
                int(body.get('total_chapters', 1)), body.get('status', 'reading'),
            ),
        )
        return _resp(200, {'ok': True})

    finally:
        cur.close()
        conn.close()
