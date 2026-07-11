import librosa
import numpy as np

class AudioService:
    def __init__(self, sample_rate=16000):
        self.sample_rate = sample_rate

    def process_audio(self, audio_data: np.ndarray):
        """
        Process a 1D numpy array of audio data.
        Extracts prosodic features: pitch (F0), energy (RMS).
        """
        # Extract energy (Root Mean Square)
        rms = librosa.feature.rms(y=audio_data)[0]
        mean_energy = float(np.mean(rms))
        
        # Extract pitch (F0) using explicit librosa methods if needed
        # We can use librosa.yin for f0 estimation
        # yin requires a minimum and maximum frequency
        f0 = librosa.yin(audio_data, fmin=50, fmax=500, sr=self.sample_rate)
        
        # Filter out NaN/invalid pitch values
        valid_f0 = f0[~np.isnan(f0)]
        mean_pitch = float(np.mean(valid_f0)) if len(valid_f0) > 0 else 0.0
        pitch_std = float(np.std(valid_f0)) if len(valid_f0) > 0 else 0.0
        
        # Classify energy level
        if mean_energy > 0.05:
            energy_label = "High"
        elif mean_energy > 0.02:
            energy_label = "Medium"
        else:
            energy_label = "Low"
        
        # Advanced Silence Detection
        non_mute_intervals = librosa.effects.split(audio_data, top_db=30)
        total_duration = len(audio_data) / self.sample_rate
        
        active_speech_samples = sum(end - start for start, end in non_mute_intervals)
        active_duration = active_speech_samples / self.sample_rate
        silence_duration = max(0, total_duration - active_duration)
        silence_ratio = silence_duration / total_duration if total_duration > 0 else 0
        
        features = {
            "mean_energy": mean_energy,
            "energy_label": energy_label,
            "mean_pitch_hz": mean_pitch,
            "pitch_variability_hz": pitch_std,
            "silence_duration_sec": silence_duration,
            "silence_ratio": silence_ratio,
            "total_duration_sec": total_duration,
            "active_speech_sec": active_duration
        }
        
        return features

audio_service = AudioService()
