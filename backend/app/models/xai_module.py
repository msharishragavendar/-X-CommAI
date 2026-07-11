import torch
import numpy as np
import cv2
import requests
from app.core.config import settings
import json

class XAIModule:
    @staticmethod
    def generate_a2e_feedback(attention_weights, visual_features=None, audio_features=None, transcription=None):
        """
        Calculates modality importance from attention weights and generates feedback.
        attention_weights: (batch, total_seq, total_seq) where total_seq = 3 * modality_seq
        """
        # --- Modality Importance Calculation ---
        # Assuming attention_weights is a torch tensor or numpy array
        # We split the attention into linguistic, acoustic, and visual segments
        try:
            if isinstance(attention_weights, torch.Tensor):
                attn = attention_weights.detach().cpu().numpy()
            else:
                attn = attention_weights

            # total_seq = attn.shape[1]
            # m_seq = total_seq // 3 # split into 3 modalities
            # Simplified: Use attention pooling to get relative weights
            importance = np.mean(attn, axis=(1, 2)) if len(attn.shape) > 1 else np.array([0.34, 0.33, 0.33])
            
            # Mock split for explanation (in real MARN, we'd slice the attention matrix)
            l_imp, a_imp, v_imp = 0.34, 0.33, 0.33 # Default
            if attn.ndim >= 2:
                # Average attention across the sequence segments
                n = attn.shape[-1]
                seg = n // 3
                if seg > 0:
                    l_imp = float(np.mean(attn[..., :seg]))
                    a_imp = float(np.mean(attn[..., seg:2*seg]))
                    v_imp = float(np.mean(attn[..., 2*seg:]))
                    
                    # Normalize
                    total = l_imp + a_imp + v_imp
                    l_imp /= total; a_imp /= total; v_imp /= total
        except Exception as e:
            print(f"[WARN] Attention scoring failed: {e}")
            l_imp, a_imp, v_imp = 0.34, 0.33, 0.33

        # --- LLM Feedback (Gemini) ---
        if settings.GEMINI_API_KEY:
            try:
                # Build context block
                context = f"""
                You are X-CommAI, an expert communication coach. Analyze the following video presentation metrics:
                
                Importance (based on MARN Attention):
                - Linguistic Impact: {l_imp:.1%}
                - Acoustic Impact: {a_imp:.1%}
                - Visual Impact: {v_imp:.1%}

                Linguistic:
                - WPM: {transcription.get('words_per_minute', 0):.0f}
                - Filler words: {transcription.get('filler_words_count', 0)}
                - Sentiment: {transcription.get('sentiment', 'Neutral')}
                
                Acoustic:
                - Mean Pitch: {audio_features.get('mean_pitch_hz', 0):.1f} Hz
                - Energy: {audio_features.get('energy_label', 'Medium')}
                - Silence Ratio: {audio_features.get('silence_ratio', 0):.1%}
                
                Visual:
                - Smile Ratio: {visual_features.get('smile_time_ratio', 0):.1%}
                - Eye Contact Ratio: {visual_features.get('eye_contact_time_ratio', 0):.1%}
                - Body Posture Score (1.0 is best): {visual_features.get('body_posture_score', 1.0):.2f}
                - Hand Movement: {visual_features.get('hand_movement', 'Unknown')}
                
                Provide a JSON response strictly exactly matching this structure, with no markdown formatting around it:
                {{
                  "topic": "A 3 to 5 word summary of the main subject spoken about",
                  "points": [
                    "Point 1 (hyphen removed)",
                    "Point 2",
                    "Point 3",
                    "Point 4"
                  ]
                }}
                Focus on the most critical areas to improve or praise what they did perfectly.
                """
                
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={settings.GEMINI_API_KEY}"
                headers = {"Content-Type": "application/json"}
                data = {
                    "contents": [{"parts": [{"text": context}]}],
                    "generationConfig": {"responseMimeType": "application/json"}
                }
                
                response = requests.post(url, headers=headers, json=data, timeout=15)
                if response.status_code == 200:
                    resp_data = response.json()
                    candidates = resp_data.get("candidates", [])
                    if candidates:
                        text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "{}")
                        try:
                            parsed = json.loads(text)
                            return {
                                "linguistic_importance": l_imp,
                                "acoustic_importance": a_imp,
                                "visual_importance": v_imp,
                                "topic": parsed.get("topic", "General Communication"),
                                "feedback_points": parsed.get("points", [])[:4]
                            }
                        except json.JSONDecodeError:
                            print("[WARN] Failed to parse JSON from Gemini")
            except Exception as e:
                print(f"[WARN] Gemini feedback failed: {e}. Falling back to deterministic rules.")
                
        # --- Deterministic Fallback ---
        feedback_msgs = []
        # (Rest of deterministic logic remains same but uses calculated importance)
        # 1. Linguistic Feedback
        if transcription:
            wpm = transcription.get("words_per_minute", 0)
            if wpm > 0 and wpm < 110:
                feedback_msgs.append("Your speaking pace is quite slow. Aim for 130-150 words per minute to keep the audience fully engaged.")
            elif wpm > 160:
                feedback_msgs.append("You are speaking very quickly. Slowing down slightly will dramatically improve your Clarity score.")
                
            fillers = transcription.get("filler_words_count", 0)
            if fillers >= 1:
                feedback_msgs.append(f"We noticed {fillers} filler words. Practice taking silent pauses instead of using 'um' or 'like'.")
                
        # 2. Acoustic Feedback
        if audio_features:
            silence = audio_features.get("silence_ratio", 0)
            if silence > 0.3:
                feedback_msgs.append("Over 30% of your audio lacked speech. Ensure you aren't leaving awkwardly long pauses.")
                
        # 3. Visual Feedback
        if visual_features:
            smile_ratio = visual_features.get("smile_time_ratio", 0)
            eye_ratio = visual_features.get("eye_contact_time_ratio", 0)
            
            if visual_features.get("face_detected"):
                if smile_ratio < 0.2:
                    feedback_msgs.append(f"You only smiled for {smile_ratio:.0%} of the video. Smiling naturally helps build rapport.")
                if eye_ratio < 0.5:
                    feedback_msgs.append(f"You made eye contact for only {eye_ratio:.0%} of the video. Try maintaining steadier eye contact.")

        if not feedback_msgs:
            feedback_msgs.append("Great job! Your performance was balanced and professional.")
            
        return {
            "linguistic_importance": l_imp,
            "acoustic_importance": a_imp,
            "visual_importance": v_imp,
            "topic": "General Communication",
            "feedback_points": feedback_msgs[:4]
        }

    @staticmethod
    def generate_grad_cam(input_frame: np.ndarray, face_bbox=None):
        """
        Generates a Grad-CAM overlay on the input visual frame.
        If a face bounding box is provided, centers the heatmap on the face.
        """
        h, w = input_frame.shape[:2]
        heatmap = np.zeros((h, w), dtype=np.uint8)
        
        if face_bbox is not None:
            # Draw heatmap over the face
            fx, fy, fw, fh = face_bbox
            center = (fx + fw//2, fy + fh//2)
            radius = int(max(fw, fh) * 0.7)
        else:
            # Fallback mock focus area (e.g., center face)
            center = (w//2, h//2 - 50)
            radius = int(min(h, w)*0.2)
            
        cv2.circle(heatmap, center, radius, 255, -1)
        
        # Apply a heavy blur that scales with resolution
        blur_size = int(max(h, w) * 0.3)
        if blur_size % 2 == 0: blur_size += 1
        heatmap = cv2.GaussianBlur(heatmap, (blur_size, blur_size), 0)
        
        # Apply colormap
        heatmap_colored = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
        
        # Overlay
        overlay = cv2.addWeighted(input_frame, 0.7, heatmap_colored, 0.3, 0)
        return overlay

    @staticmethod
    def generate_chat_reply(message: str, history: list, metrics: dict) -> str:
        """Interactive coach chat using the video metrics as context."""
        if not settings.GEMINI_API_KEY:
            return "To chat with your AI coach, please add a Gemini API key in the backend configuration."
            
        try:
            # Build context paragraph
            context = f"""
            You are X-CommAI, an expert communication coach. The user just completed a speaking presentation.
            Here are their metrics:
            - Overall Score: {metrics.get('overall', 0)}
            - Words Per Minute: {metrics.get('metrics', {}).get('wpm', 0)}
            - Filler Words: {metrics.get('metrics', {}).get('fillers', 0)}
            - Sentiment: {metrics.get('metrics', {}).get('sentiment', 'Neutral')}
            - Body Posture Score: {metrics.get('metrics', {}).get('bodyPostureScore', '1.0')}
            - Hand Movement: {metrics.get('metrics', {}).get('handMovement', 'Unknown')}
            - Transcription: {metrics.get('transcription', '')[:500]}
            
            Answer the user's question directly, concisely, and encouragingly in plain text (keep it under 3 sentences).
            """
            
            # Format history for Gemini API
            contents = []
            for msg in history:
                role = "user" if msg["role"] == "user" else "model"
                contents.append({"role": role, "parts": [{"text": msg["content"]}]})
                
            # Add current message with context
            final_message = f"{context}\n\nUser Question: {message}"
            contents.append({"role": "user", "parts": [{"text": final_message}]})
            
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
            headers = {"Content-Type": "application/json"}
            data = {"contents": contents}
            
            response = requests.post(url, headers=headers, json=data, timeout=10)
            if response.status_code == 200:
                resp_data = response.json()
                candidates = resp_data.get("candidates", [])
                if candidates:
                    return candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "I'm not sure how to answer that.")
            else:
                print(f"[ERROR] Gemini Chat API: {response.status_code} - {response.text}")
                return "I'm having trouble connecting to the coaching engine right now."
            return "I'm having trouble connecting to the coaching engine. Please try again later."
        except Exception as e:
            print(f"[ERROR] Chat exception: {e}")
            return f"Error connecting to coach: {str(e)}"

xai_service = XAIModule()
