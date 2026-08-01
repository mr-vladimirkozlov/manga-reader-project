import json
import os
import hashlib
import hmac
import secrets
import re
from datetime import datetime, timedelta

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


def _hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000).hex()
    return f'{salt}${digest}'


def _verify_password(password: str, stored: str) -> bool:
    try:
        salt, digest = stored.split('$', 1)
    except ValueError:
        return False
    check = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000).hex()
    return hmac.compare_digest(check, digest)


def _create_session(cur, user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    expires = datetime.utcnow() + timedelta(days=30)
    cur.execute(
        "INSERT INTO sessions (user_id, token, expires_at) VALUES (%s, %s, %s)",
        (user_id, token, expires),
    )
    return token


def _user_public(row) -> dict:
    return {
        'id': row[0],
        'email': row[1],
        'username': row[2],
        'avatar_url': row[3],
        'auth_provider': row[4],
    }


def _verify_telegram(data: dict, bot_token: str) -> bool:
    check_hash = data.get('hash', '')
    pairs = sorted(f'{k}={v}' for k, v in data.items() if k != 'hash')
    check_string = '\n'.join(pairs)
    secret_key = hashlib.sha256(bot_token.encode()).digest()
    calc = hmac.new(secret_key, check_string.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(calc, check_hash)


def handler(event: dict, context) -> dict:
    '''Авторизация пользователей: регистрация и вход по email, вход через Telegram, проверка сессии.'''
    method = event.get('httpMethod', 'GET')
    if method == 'OPTIONS':
        return _resp(200, {})

    dsn = os.environ['DATABASE_URL']
    conn = psycopg2.connect(dsn)
    conn.autocommit = True
    cur = conn.cursor()

    try:
        if method == 'GET':
            token = event.get('headers', {}).get('X-Auth-Token') or event.get('headers', {}).get('x-auth-token')
            if not token:
                return _resp(401, {'error': 'no_token'})
            cur.execute(
                "SELECT u.id, u.email, u.username, u.avatar_url, u.auth_provider "
                "FROM sessions s JOIN users u ON u.id = s.user_id "
                "WHERE s.token = %s AND s.expires_at > CURRENT_TIMESTAMP",
                (token,),
            )
            row = cur.fetchone()
            if not row:
                return _resp(401, {'error': 'invalid_token'})
            return _resp(200, {'user': _user_public(row)})

        body = json.loads(event.get('body') or '{}')
        action = body.get('action')

        if action == 'register':
            email = (body.get('email') or '').strip().lower()
            password = body.get('password') or ''
            username = (body.get('username') or '').strip()
            if not re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', email):
                return _resp(400, {'error': 'invalid_email'})
            if len(password) < 6:
                return _resp(400, {'error': 'weak_password'})
            if not username:
                username = email.split('@')[0]
            cur.execute("SELECT id FROM users WHERE email = %s", (email,))
            if cur.fetchone():
                return _resp(409, {'error': 'email_exists'})
            cur.execute(
                "INSERT INTO users (email, password_hash, username, auth_provider) "
                "VALUES (%s, %s, %s, 'email') RETURNING id, email, username, avatar_url, auth_provider",
                (email, _hash_password(password), username),
            )
            row = cur.fetchone()
            token = _create_session(cur, row[0])
            return _resp(200, {'user': _user_public(row), 'token': token})

        if action == 'login':
            email = (body.get('email') or '').strip().lower()
            password = body.get('password') or ''
            cur.execute(
                "SELECT id, email, username, avatar_url, auth_provider, password_hash "
                "FROM users WHERE email = %s",
                (email,),
            )
            row = cur.fetchone()
            if not row or not row[5] or not _verify_password(password, row[5]):
                return _resp(401, {'error': 'invalid_credentials'})
            token = _create_session(cur, row[0])
            return _resp(200, {'user': _user_public(row[:5]), 'token': token})

        if action == 'telegram':
            tg = body.get('telegram') or {}
            bot_token = os.environ.get('TELEGRAM_BOT_TOKEN')
            if bot_token and not _verify_telegram(tg, bot_token):
                return _resp(401, {'error': 'bad_telegram_signature'})
            tg_id = tg.get('id')
            if not tg_id:
                return _resp(400, {'error': 'no_telegram_id'})
            username = tg.get('first_name') or tg.get('username') or f'user{tg_id}'
            avatar = tg.get('photo_url')
            cur.execute("SELECT id, email, username, avatar_url, auth_provider FROM users WHERE telegram_id = %s", (tg_id,))
            row = cur.fetchone()
            if not row:
                cur.execute(
                    "INSERT INTO users (telegram_id, username, avatar_url, auth_provider) "
                    "VALUES (%s, %s, %s, 'telegram') RETURNING id, email, username, avatar_url, auth_provider",
                    (tg_id, username, avatar),
                )
                row = cur.fetchone()
            token = _create_session(cur, row[0])
            return _resp(200, {'user': _user_public(row), 'token': token})

        if action == 'logout':
            token = event.get('headers', {}).get('X-Auth-Token') or event.get('headers', {}).get('x-auth-token')
            if token:
                cur.execute("UPDATE sessions SET expires_at = CURRENT_TIMESTAMP WHERE token = %s", (token,))
            return _resp(200, {'ok': True})

        return _resp(400, {'error': 'unknown_action'})

    finally:
        cur.close()
        conn.close()
