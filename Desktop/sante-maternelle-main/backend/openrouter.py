import json
import os
import urllib.request
import urllib.error

OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY')
DEFAULT_OPENROUTER_MODEL = 'gpt-4o-mini'


def openrouter_chat(messages, model=DEFAULT_OPENROUTER_MODEL):
    if not OPENROUTER_API_KEY:
        raise ValueError('OPENROUTER_API_KEY manquante dans le backend')

    payload = json.dumps({
        'model': model,
        'messages': messages,
        'temperature': 0.2,
        'max_tokens': 1200,
    }).encode('utf-8')

    request = urllib.request.Request(
        'https://api.openrouter.ai/v1/chat/completions',
        data=payload,
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {OPENROUTER_API_KEY}',
        },
    )

    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            body = response.read().decode('utf-8')
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        raise RuntimeError(f'OpenRouter HTTP {e.code}: {error_body}')
    except urllib.error.URLError as e:
        raise RuntimeError(f'OpenRouter connection error: {e.reason}')

    data = json.loads(body)
    if not data.get('choices'):
        raise RuntimeError('OpenRouter : aucune réponse disponible')

    choice = data['choices'][0]
    message = choice.get('message', {})
    content = message.get('content')

    if isinstance(content, str):
        return content

    if isinstance(content, dict):
        if 'text' in content and isinstance(content['text'], str):
            return content['text']
        return json.dumps(content, ensure_ascii=False)

    raise RuntimeError('OpenRouter : format de réponse inattendu')
