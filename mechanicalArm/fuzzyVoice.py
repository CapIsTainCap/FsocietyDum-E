import speech_recognition as sr
import serial
import time
from rapidfuzz import process, fuzz

commands = {
    "open grip": [20,20,20],
    "close grip": [40,40,180],
    "extend": [90,90,90],
    "reset": [0,180,0]
}

def map_command(text):
    choices = list(commands.keys())
    best_match, score, _ = process.extractOne(text, choices, scorer=fuzz.partial_ratio)
    print(f"[DEBUG] Fuzzy matched '{text}' -> '{best_match}' (score={score})")
    if score > 70:
        return best_match
    return None

# arduino = serial.Serial(port="COM3", baudrate=9600, timeout=2)
# time.sleep(2)
# print("Connected to Arduino Successfully.")

# def send_to_arduino(angles):
#     if len(angles) != 3:
#         print("Only 3 angles expected! TRY AGAIN WITH 3 ANGLES")
#         return 
#     try:
#         msg = f"{angles[0]},{angles[1]},{angles[2]}\n"
#         arduino.write(msg.encode())
#         print(f"Sent to Arduino: {msg.strip()}")

#         response = arduino.readline().decode().strip()
#         if response:
#             print(f"Arduino: {response}")

#     except Exception as e:
#         print(f"Error: {e}")

def listen_and_map():
    r = sr.Recognizer()
    with sr.Microphone() as source:
        print("Please give a command: ")
        audio = r.listen(source)
    try:
        text = r.recognize_google(audio).lower()
        print(f"Heard: {text}")

        # if text in commands:
        #     angles = commands[text]
        #     print(f"Command recognized: {text} -> Angles {angles} initiated.")
        #     send_to_arduino(angles)
        # else:
        #     print("Command NOT RECOGNIZED IN THE PRESET LIST.")
        #     return None

        mapped = map_command(text)
        if mapped:
            angles = commands[mapped]
            print(f"Command Recognized: {mapped} -> Angles {angles} initiated.")
            print(angles)
        else:
            print("Command NOT RECOGNIZED IN THE PRESET LIST.")

    except sr.UnknownValueError:
        print("Unable to parse audio.")
    except sr.RequestError as e:
        print(f"API ERROR: {e}")
    
    return None

if __name__ == "__main__":
    while True:
        listen_and_map()


    