import json
import os
import secrets
from datetime import datetime, timedelta

import psycopg2


def _resp(status, body):
    return {
        'statusCode': status,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token',
        },
        'isBase64Encoded': False,
        'body': json.dumps(body, default=str),
    }


def _get_setting(cur, key, default=''):
    cur.execute("SELECT value FROM site_settings WHERE key = %s", (key,))
    row = cur.fetchone()
    return row[0] if row else default


def _set_setting(cur, key, value):
    cur.execute(
        "INSERT INTO site_settings (key, value, updated_at) VALUES (%s, %s, CURRENT_TIMESTAMP) "
        "ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP",
        (key, value),
    )


def _check_admin(cur, token):
    if not token:
        return False
    stored = _get_setting(cur, 'admin_token')
    exp = _get_setting(cur, 'admin_token_exp')
    if not stored or stored != token:
        return False
    if exp:
        try:
            if datetime.fromisoformat(exp) < datetime.utcnow():
                return False
        except ValueError:
            return False
    return True


def handler(event: dict, context) -> dict:
    '''Админ-панель владельца: вход, настройки Telegram-бота, управление тайтлами, пользователи и статистика.'''
    method = event.get('httpMethod', 'GET')
    if method == 'OPTIONS':
        return _resp(200, {})

    headers = event.get('headers', {})
    token = headers.get('X-Admin-Token') or headers.get('x-admin-token')
    params = event.get('queryStringParameters') or {}
    body = json.loads(event.get('body') or '{}') if method in ('POST', 'PUT', 'DELETE') else {}
    action = body.get('action') or params.get('action')

    conn = psycopg2.connect(os.environ['DATABASE_URL'])
    conn.autocommit = True
    cur = conn.cursor()
    try:
        # --- Публичные данные для сайта (без авторизации) ---
        if action == 'public':
            cur.execute(
                "SELECT id, name, original, cover_url, type, status, rating, year, author, "
                "chapters, genres, description FROM catalog_titles WHERE is_published = TRUE ORDER BY id"
            )
            titles = [
                {'id': r[0], 'name': r[1], 'original': r[2], 'cover': r[3], 'type': r[4],
                 'status': r[5], 'rating': float(r[6]), 'year': r[7], 'author': r[8],
                 'chapters': r[9], 'genres': (r[10] or '').split(',') if r[10] else [],
                 'description': r[11]}
                for r in cur.fetchall()
            ]
            return _resp(200, {
                'titles': titles,
                'telegram_bot_username': _get_setting(cur, 'telegram_bot_username'),
                'site_name': _get_setting(cur, 'site_name', 'Кагэ'),
            })

        # --- Вход администратора ---
        if action == 'login':
            password = body.get('password') or ''
            real = _get_setting(cur, 'admin_password', 'admin123')
            if password != real:
                return _resp(401, {'error': 'invalid_password'})
            admin_token = secrets.token_urlsafe(32)
            _set_setting(cur, 'admin_token', admin_token)
            _set_setting(cur, 'admin_token_exp', (datetime.utcnow() + timedelta(days=7)).isoformat())
            return _resp(200, {'token': admin_token})

        # --- Проверка текущей сессии ---
        if action == 'me':
            if _check_admin(cur, token):
                return _resp(200, {'ok': True})
            return _resp(401, {'error': 'unauthorized'})

        # Все действия ниже требуют авторизации
        if not _check_admin(cur, token):
            return _resp(401, {'error': 'unauthorized'})

        # --- Статистика и обзор данных ---
        if action == 'overview' or (method == 'GET' and not action):
            cur.execute("SELECT COUNT(*) FROM users")
            users_count = cur.fetchone()[0]
            cur.execute("SELECT COUNT(*) FROM users WHERE auth_provider = 'telegram'")
            tg_users = cur.fetchone()[0]
            cur.execute("SELECT COUNT(*) FROM catalog_titles")
            titles_count = cur.fetchone()[0]
            cur.execute("SELECT COALESCE(SUM(last_chapter), 0) FROM reading_progress")
            chapters_read = cur.fetchone()[0]
            cur.execute("SELECT COUNT(*) FROM reading_progress")
            progress_rows = cur.fetchone()[0]
            cur.execute(
                "SELECT title_name, COUNT(*) c FROM reading_progress "
                "GROUP BY title_name ORDER BY c DESC LIMIT 5"
            )
            popular = [{'name': r[0], 'readers': r[1]} for r in cur.fetchall()]
            settings = {
                'telegram_bot_username': _get_setting(cur, 'telegram_bot_username'),
                'site_name': _get_setting(cur, 'site_name', 'Кагэ'),
            }
            return _resp(200, {
                'stats': {
                    'users': users_count, 'telegram_users': tg_users,
                    'titles': titles_count, 'chapters_read': int(chapters_read),
                    'active_readers': progress_rows,
                },
                'popular': popular,
                'settings': settings,
            })

        # --- Сохранение настроек ---
        if action == 'save_settings':
            if 'telegram_bot_username' in body:
                _set_setting(cur, 'telegram_bot_username', (body.get('telegram_bot_username') or '').strip().lstrip('@'))
            if 'site_name' in body:
                _set_setting(cur, 'site_name', (body.get('site_name') or '').strip())
            if body.get('new_password'):
                _set_setting(cur, 'admin_password', body.get('new_password'))
            return _resp(200, {'ok': True})

        # --- Список пользователей ---
        if action == 'users':
            cur.execute(
                "SELECT id, username, email, auth_provider, is_admin, created_at "
                "FROM users ORDER BY created_at DESC LIMIT 200"
            )
            users = [
                {'id': r[0], 'username': r[1], 'email': r[2], 'provider': r[3],
                 'is_admin': r[4], 'created_at': r[5].isoformat() if r[5] else None}
                for r in cur.fetchall()
            ]
            return _resp(200, {'users': users})

        # --- Тайтлы: список ---
        if action == 'titles':
            cur.execute(
                "SELECT id, name, original, cover_url, type, status, rating, year, author, "
                "chapters, genres, description, is_published FROM catalog_titles ORDER BY id DESC"
            )
            items = [
                {'id': r[0], 'name': r[1], 'original': r[2], 'cover_url': r[3], 'type': r[4],
                 'status': r[5], 'rating': float(r[6]), 'year': r[7], 'author': r[8],
                 'chapters': r[9], 'genres': r[10], 'description': r[11], 'is_published': r[12]}
                for r in cur.fetchall()
            ]
            return _resp(200, {'titles': items})

        # --- Тайтлы: создать/обновить ---
        if action == 'save_title':
            t = body.get('title', {})
            tid = t.get('id')
            fields = (
                t.get('name', ''), t.get('original', ''), t.get('cover_url', ''),
                t.get('type', 'Ранобэ'), t.get('status', 'Онгоинг'),
                float(t.get('rating') or 0), int(t.get('year') or 0) or None,
                t.get('author', ''), int(t.get('chapters') or 0),
                t.get('genres', ''), t.get('description', ''),
                bool(t.get('is_published', True)),
            )
            if tid:
                cur.execute(
                    "UPDATE catalog_titles SET name=%s, original=%s, cover_url=%s, type=%s, "
                    "status=%s, rating=%s, year=%s, author=%s, chapters=%s, genres=%s, "
                    "description=%s, is_published=%s WHERE id=%s",
                    fields + (tid,),
                )
                return _resp(200, {'ok': True, 'id': tid})
            cur.execute(
                "INSERT INTO catalog_titles (name, original, cover_url, type, status, rating, "
                "year, author, chapters, genres, description, is_published) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id",
                fields,
            )
            return _resp(200, {'ok': True, 'id': cur.fetchone()[0]})

        # --- Тайтлы: удалить ---
        if action == 'delete_title':
            tid = body.get('id')
            if tid:
                cur.execute("DELETE FROM catalog_titles WHERE id = %s", (tid,))
            return _resp(200, {'ok': True})

        return _resp(400, {'error': 'unknown_action'})

    finally:
        cur.close()
        conn.close()
