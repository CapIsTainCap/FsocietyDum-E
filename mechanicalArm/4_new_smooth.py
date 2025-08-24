import cv2
import mediapipe as mp
import serial
import time
import math
import numpy as np
from collections import deque
import asyncio
import websockets
import threading
import json


class HandServoController:
    def __init__(self, port='COM3', baudrate=9600, smoothing_window=5):
        """
        Initialize the Hand Servo Controller for 3 servos with PCA9685 + WebSocket support
        """
        # MediaPipe setup
        self.mp_hands = mp.solutions.hands
        self.hands = self.mp_hands.Hands(
            static_image_mode=False,
            max_num_hands=1,
            min_detection_confidence=0.8,
            min_tracking_confidence=0.5
        )
        self.mp_draw = mp.solutions.drawing_utils

        # Arduino Serial connection
        try:
            self.arduino = serial.Serial(port=port, baudrate=baudrate, timeout=2)
            time.sleep(2)
            print(f"Connected to Arduino on {port}")
        except Exception as e:
            print(f"Failed to connect to Arduino: {e}")
            self.arduino = None

        # Servo parameters
        self.initial_angles = [0, 180, 0]
        self.current_angles = self.initial_angles.copy()
        self.target_angles = self.initial_angles.copy()
        self.min_angle, self.max_angle = 0, 180
        self.dead_zone = 3
        self.angle_buffers = [deque(maxlen=smoothing_window) for _ in range(3)]

        # WebSocket state
        self.ws_clients = set()
        self.ws_loop = asyncio.new_event_loop()
        threading.Thread(target=self.start_websocket_server, daemon=True).start()

    # ================== SERVO + MEDIAPIPE PROCESSING ==================

    def calculate_distance_3d(self, landmark1, landmark2):
        return math.sqrt(
            (landmark2.x - landmark1.x) ** 2 +
            (landmark2.y - landmark1.y) ** 2 +
            (landmark2.z - landmark1.z) ** 2
        )

    def distance_to_angle(self, distance, servo_index):
        normalized_distance = max(0, min(1, (distance - 0.02) / 0.13))
        if servo_index == 0:
            return int(normalized_distance * 180)
        elif servo_index == 1:
            return int(180 - (normalized_distance * 180))
        else:
            return int(normalized_distance * 180)

    def smooth_angle_buffer(self, servo_index, new_angle):
        self.angle_buffers[servo_index].append(new_angle)
        return int(np.mean(self.angle_buffers[servo_index]))

    def smooth_movement(self, current_angle, target_angle, max_step=5):
        diff = target_angle - current_angle
        if abs(diff) < self.dead_zone:
            return current_angle
        step = max_step if diff > 0 else -max_step
        if abs(diff) < max_step:
            step = diff
        return max(self.min_angle, min(self.max_angle, current_angle + step))

    def send_to_arduino(self, angles):
        if not self.arduino:
            return False
        try:
            self.arduino.write(f"{angles[0]},{angles[1]},{angles[2]}\n".encode())
            return True
        except Exception as e:
            print(f"Error sending data to Arduino: {e}")
            return False

    # ================== OPENCV DRAWING ==================

    def draw_info(self, frame, angles, distances=None):
        overlay = frame.copy()
        cv2.rectangle(overlay, (10, 10), (400, 180), (0, 0, 0), -1)
        cv2.addWeighted(overlay, 0.7, frame, 0.3, 0, frame)

        for i in range(3):
            y_pos = 40 + i * 35
            color = (0, 255, 0) if (i != 1 and angles[i] > 30) or (i == 1 and angles[i] < 150) else (0, 255, 255)
            cv2.putText(frame, f"Servo {i+1}: {angles[i]:3d}°", (20, y_pos),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

            bar_width = int(((180 - angles[i]) if i == 1 else angles[i]) * 1.2)
            cv2.rectangle(frame, (220, y_pos - 8), (220 + bar_width, y_pos - 3), color, -1)

            if distances:
                cv2.putText(frame, f"Dist: {distances[i]:.3f}", (220, y_pos + 15),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.4, (150, 150, 150), 1)

        cv2.putText(frame, "Press 'q' to quit, 'r' to reset", (20, frame.shape[0] - 20),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

    def draw_hand_connections(self, frame, hand_landmarks):
        self.mp_draw.draw_landmarks(frame, hand_landmarks, self.mp_hands.HAND_CONNECTIONS)
        h, w, _ = frame.shape
        tips = {
            "thumb": self.mp_hands.HandLandmark.THUMB_TIP,
            "index": self.mp_hands.HandLandmark.INDEX_FINGER_TIP,
            "middle": self.mp_hands.HandLandmark.MIDDLE_FINGER_TIP,
            "ring": self.mp_hands.HandLandmark.RING_FINGER_TIP
        }
        thumb = (int(hand_landmarks.landmark[tips["thumb"]].x * w),
                 int(hand_landmarks.landmark[tips["thumb"]].y * h))
        index = (int(hand_landmarks.landmark[tips["index"]].x * w),
                 int(hand_landmarks.landmark[tips["index"]].y * h))
        middle = (int(hand_landmarks.landmark[tips["middle"]].x * w),
                  int(hand_landmarks.landmark[tips["middle"]].y * h))
        ring = (int(hand_landmarks.landmark[tips["ring"]].x * w),
                int(hand_landmarks.landmark[tips["ring"]].y * h))

        cv2.line(frame, thumb, index, (0, 255, 0), 3)
        cv2.line(frame, thumb, middle, (255, 0, 0), 3)
        cv2.line(frame, thumb, ring, (0, 0, 255), 3)

        cv2.circle(frame, thumb, 8, (255, 255, 255), -1)
        cv2.circle(frame, index, 6, (0, 255, 0), -1)
        cv2.circle(frame, middle, 6, (255, 0, 0), -1)
        cv2.circle(frame, ring, 6, (0, 0, 255), -1)

    # ================== WEBSOCKET SERVER ==================

    async def ws_handler(self, websocket):
        self.ws_clients.add(websocket)
        print("WebSocket client connected")
        try:
            await websocket.wait_closed()
        finally:
            self.ws_clients.remove(websocket)
            print("WebSocket client disconnected")

    async def ws_server(self):
        async with websockets.serve(self.ws_handler, "0.0.0.0", 8765):
            await asyncio.Future()  # run forever

    def start_websocket_server(self):
        asyncio.set_event_loop(self.ws_loop)
        self.ws_loop.run_until_complete(self.ws_server())

    def broadcast_ws(self, angles):
        if self.ws_clients:
            data = json.dumps({"servo1": angles[0], "servo2": angles[1], "servo3": angles[2]})
            asyncio.run_coroutine_threadsafe(self._broadcast(data), self.ws_loop)

    async def _broadcast(self, data):
        await asyncio.gather(*(ws.send(data) for ws in self.ws_clients))

    # ================== MAIN LOOP ==================

    def run(self):
        cap = cv2.VideoCapture(0)
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)

        print("Controller started. Open http://localhost:3000 in browser.")

        if self.send_to_arduino(self.current_angles):
            print("Initial positions sent")

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            frame = cv2.flip(frame, 1)
            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            result = self.hands.process(rgb)

            if result.multi_hand_landmarks:
                for hand in result.multi_hand_landmarks:
                    self.draw_hand_connections(frame, hand)
                    distances = [
                        self.calculate_distance_3d(hand.landmark[self.mp_hands.HandLandmark.THUMB_TIP],
                                                   hand.landmark[self.mp_hands.HandLandmark.INDEX_FINGER_TIP]),
                        self.calculate_distance_3d(hand.landmark[self.mp_hands.HandLandmark.THUMB_TIP],
                                                   hand.landmark[self.mp_hands.HandLandmark.MIDDLE_FINGER_TIP]),
                        self.calculate_distance_3d(hand.landmark[self.mp_hands.HandLandmark.THUMB_TIP],
                                                   hand.landmark[self.mp_hands.HandLandmark.RING_FINGER_TIP])
                    ]
                    raw_angles = [self.distance_to_angle(distances[i], i) for i in range(3)]
                    target_angles = [self.smooth_angle_buffer(i, raw_angles[i]) for i in range(3)]

                    self.current_angles = [
                        self.smooth_movement(self.current_angles[i], target_angles[i]) for i in range(3)
                    ]

                    self.send_to_arduino(self.current_angles)
                    self.broadcast_ws(self.current_angles)
                    self.draw_info(frame, self.current_angles, distances)

            else:
                self.draw_info(frame, self.current_angles)

            cv2.imshow("Hand Gesture Servo Control", frame)
            key = cv2.waitKey(1) & 0xFF
            if key == ord("q"):
                break

        cap.release()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    controller = HandServoController(port="COM3", baudrate=9600)
    controller.run()
