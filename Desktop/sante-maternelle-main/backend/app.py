import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from vaccine_analyzer import analyze_vaccine_image
from chat_bot import chat_with_openrouter
from heartbeat_analyzer import analyze_heartbeat_audio
import tempfile

load_dotenv()

app = Flask(__name__)
CORS(app)  # autorise les requêtes cross-origin depuis Next.js

# ---------- Endpoint analyse carnet vaccination ----------
@app.route('/api/analyze', methods=['POST'])
def analyze():
    if 'image' not in request.files:
        return jsonify({'error': 'Aucune image fournie.'}), 400

    file = request.files['image']
    age_month = request.form.get('ageMonth', None)

    # Appel à la logique métier
    result, error = analyze_vaccine_image(file, age_month)
    if error:
        return jsonify({'error': error}), 422 if 'Impossible de lire' in error else 500
    return jsonify(result)

# ---------- Endpoint chatbot grossesse ----------
@app.route('/api/chat-grossesse', methods=['POST'])
def chat():
    data = request.get_json()
    if not data or 'messages' not in data:
        return jsonify({'error': 'Historique de messages invalide.'}), 400

    messages = data['messages']
    reply, error = chat_with_openrouter(messages)
    if error:
        return jsonify({'error': error}), 500
    return jsonify({'reply': reply})

# ---------- Endpoint analyse battements cardiaques ----------
@app.route('/api/heartbeat-analysis', methods=['POST'])
def heartbeat_analysis():
    if 'audio' not in request.files:
        return jsonify({'error': 'Aucun fichier audio fourni.'}), 400

    file = request.files['audio']

    # Sauvegarder temporairement le fichier
    with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_file:
        file.save(temp_file.name)
        temp_path = temp_file.name

    try:
        # Analyser l'audio
        result = analyze_heartbeat_audio(temp_path)
        if 'error' in result:
            return jsonify({'error': result['error']}), 500
        return jsonify(result)
    finally:
        # Nettoyer le fichier temporaire
        os.unlink(temp_path)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.getenv('FLASK_RUN_PORT', '5000')), debug=True)