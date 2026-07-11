import whisper
import numpy as np
import torch
import warnings
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

class TextService:
    def __init__(self):
        # Load the base whisper model. Use fp16=False if on CPU.
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        # We load a small model to keep it real-time capable on average hardware
        # Suppress warnings optionally
        warnings.filterwarnings("ignore")
        
        self.model = whisper.load_model("base", device=self.device)
        self.analyzer = SentimentIntensityAnalyzer()

    def transcribe(self, audio_data: np.ndarray, sample_rate: int = 16000):
        """
        Transcribe audio numpy array to text using Whisper.
        audio_data should be a 1D numpy array (float32) of waveform at 16kHz.
        """
        # Ensure it's float32
        audio_data = audio_data.astype(np.float32)
        
        # If rate is different, resample
        if sample_rate != 16000:
            import librosa
            audio_data = librosa.resample(audio_data, orig_sr=sample_rate, target_sr=16000)
            
        # Whisper model expects padded/trimmed audio, but we can just pass the array
        result = self.model.transcribe(audio_data, fp16=(self.device == "cuda"))
        
        text = result["text"].strip()
        words = text.split()
        
        # Advanced Features
        duration_sec = len(audio_data) / sample_rate
        wpm = (len(words) / duration_sec) * 60 if duration_sec > 0 else 0
        
        filler_words = ["um", "uh", "like", "you know", "actually", "basically", "so", "well", "literally", "right"]
        filler_detail = {}
        for w in words:
            cleaned = w.lower().strip(',.')
            if cleaned in filler_words:
                filler_detail[cleaned] = filler_detail.get(cleaned, 0) + 1
        filler_count = sum(filler_detail.values())
        
        # Sentiment Analysis
        sentiment_scores = self.analyzer.polarity_scores(text)
        compound = sentiment_scores.get('compound', 0)
        if compound >= 0.05:
            sentiment_label = "Positive"
        elif compound <= -0.05:
            sentiment_label = "Negative"
        else:
            sentiment_label = "Neutral"
        
        return {
            "text": text,
            "language": result.get("language", "en"),
            "words_per_minute": wpm,
            "filler_words_count": filler_count,
            "filler_words_detail": filler_detail,
            "word_count": len(words),
            "duration_sec": duration_sec,
            "sentiment": sentiment_label,
            "sentiment_scores": sentiment_scores
        }

text_service = TextService()
