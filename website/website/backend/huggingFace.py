import speech_recognition as sr
import serial
import time
from sentence_transformers import SentenceTransformer, util

# -------------------------------
# Setup Serial
# -------------------------------
arduino = serial.Serial(port="COM3", baudrate=9600, timeout=2)
time.sleep(2)
print("Connected to Arduino Successfully.")

# -------------------------------
# Load Semantic Model
# -------------------------------
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

intents = {
    "grip open": [20, 20, 20],
    "grip close": [40, 40, 180],
    "extend": [90, 90, 90],
    "reset": [0, 180, 0],
    "base left": [90, 0, 0],
    "base right": [135, 0, 0],
    "shoulder up": [0, 160, 0],
    "shoulder down": [0, 200, 0],
    "elbow up": [0, 0, 30],
    "elbow down": [0, 0, 150]
}

intent_embeddings = model.encode(list(intents.keys()), convert_to_tensor=True)

# -------------------------------
# Functions
# -------------------------------
def send_to_arduino(angles):
    if len(angles) != 3:
        print("Only 3 angles expected! TRY AGAIN WITH 3 ANGLES")
        return
    try:
        msg = f"{angles[0]},{angles[1]},{angles[2]}\n"
        arduino.write(msg.encode())
        print(f"Sent to Arduino: {msg.strip()}")

        response = arduino.readline().decode().strip()
        if response:
            print(f"Arduino: {response}")
    except Exception as e:
        print(f"Error: {e}")

def classify_command(text):
    user_embedding = model.encode(text, convert_to_tensor=True)
    cos_scores = util.cos_sim(user_embedding, intent_embeddings)[0]
    best_idx = cos_scores.argmax().item()
    best_intent = list(intents.keys())[best_idx]
    score = cos_scores[best_idx].item()

    print(f"Predicted Intent: {best_intent} (score {score:.2f})")
    return best_intent, intents[best_intent]

def listen_and_map():
    r = sr.Recognizer()
    with sr.Microphone() as source:
        print("Please give a command: ")
        audio = r.listen(source)

    try:
        text = r.recognize_google(audio).lower()
        print(f"Heard: {text}")

        best_intent, angles = classify_command(text)
        send_to_arduino(angles)

    except sr.UnknownValueError:
        print("Unable to parse audio.")
    except sr.RequestError as e:
        print(f"API ERROR: {e}")

# -------------------------------
# Main Loop
# -------------------------------
if __name__ == "__main__":
    while True:
        listen_and_map()
