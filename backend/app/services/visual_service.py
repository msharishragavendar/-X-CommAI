import cv2
import numpy as np
import mediapipe as mp

class VisualService:
    def __init__(self):
        # Use OpenCV's built-in Haar Cascade for face detection (no protobuf needed)
        self.face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        self.eye_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_eye.xml'
        )
        self.smile_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_smile.xml'
        )
        # Initialize MediaPipe Pose
        self.mp_pose = mp.solutions.pose
        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=1,
            enable_segmentation=False,
            min_detection_confidence=0.5
        )
        self.prev_wrists = None

    def process_frame(self, frame: np.ndarray):
        """
        Process a single BGR image frame.
        Returns extracted visual features: face detection, eye contact estimation, and body pose metrics.
        """
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

        # Detect faces
        faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
        
        # If no face is found, try rotating 90 degrees clockwise (for mobile videos)
        if len(faces) == 0:
            gray_rot = cv2.rotate(gray, cv2.ROTATE_90_CLOCKWISE)
            faces_rot = self.face_cascade.detectMultiScale(gray_rot, 1.3, 5)
            if len(faces_rot) > 0:
                (rx, ry, rw, rh) = faces_rot[0]
                h_orig, w_orig = gray.shape
                x = ry
                y = h_orig - rx - rw
                w = rh
                h = rw
                faces = [[x, y, w, h]]

        face_detected = len(faces) > 0

        # Detect eyes and smile within detected face region
        eyes_detected = False
        smile_detected = False
        if face_detected:
            (x, y, w, h) = faces[0]
            # Ensure ROI is within bounds
            x, y = max(0, x), max(0, y)
            roi_gray = gray[y:y+h, x:x+w]
            
            eyes = self.eye_cascade.detectMultiScale(roi_gray, 1.1, 10)
            eyes_detected = len(eyes) >= 2  # Both eyes visible = likely eye contact
            
            smiles = self.smile_cascade.detectMultiScale(roi_gray, 1.8, 20)
            smile_detected = len(smiles) > 0

        # Body Pose Analysis
        results = self.pose.process(rgb)
        pose_data = {
            "shoulder_alignment_score": 1.0, # Default good
            "wrists_visible": False,
            "wrist_movement": 0.0
        }
        
        if results.pose_landmarks:
            landmarks = results.pose_landmarks.landmark
            l_shoulder = landmarks[self.mp_pose.PoseLandmark.LEFT_SHOULDER.value]
            r_shoulder = landmarks[self.mp_pose.PoseLandmark.RIGHT_SHOULDER.value]
            l_wrist = landmarks[self.mp_pose.PoseLandmark.LEFT_WRIST.value]
            r_wrist = landmarks[self.mp_pose.PoseLandmark.RIGHT_WRIST.value]
            
            # Posture: shoulder alignment (closer to 0 y-diff is better)
            shoulder_y_diff = abs(l_shoulder.y - r_shoulder.y)
            pose_data["shoulder_alignment_score"] = max(0.0, 1.0 - (shoulder_y_diff * 3))
            
            # Hand tracking
            if l_wrist.visibility > 0.5 or r_wrist.visibility > 0.5:
                pose_data["wrists_visible"] = True
                curr_wrists = []
                if l_wrist.visibility > 0.5: curr_wrists.append((l_wrist.x, l_wrist.y))
                if r_wrist.visibility > 0.5: curr_wrists.append((r_wrist.x, r_wrist.y))
                
                if self.prev_wrists and len(curr_wrists) == len(self.prev_wrists):
                    movement = sum(np.hypot(c[0]-p[0], c[1]-p[1]) for c, p in zip(curr_wrists, self.prev_wrists))
                    pose_data["wrist_movement"] = movement
                
                self.prev_wrists = curr_wrists
            else:
                self.prev_wrists = None

        features = {
            "face_detected": face_detected,
            "num_faces": len(faces),
            "eye_contact_estimated": eyes_detected,
            "smile_detected": smile_detected,
            "face_bbox": [int(c) for c in faces[0]] if face_detected else None,
            "pose_data": pose_data
        }

        return features

visual_service = VisualService()
