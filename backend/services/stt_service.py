
import os
import json
import re
import shutil
import subprocess
from datetime import datetime
from config import Config


class TranscriptionUnavailableError(RuntimeError):
    """Raised when the server cannot transcribe an uploaded audio recording."""


def _transcribe_with_groq(file_path, api_key):
    """Transcribe audio using Groq's hosted Whisper API."""
    from openai import OpenAI

    client = OpenAI(
        api_key=api_key,
        base_url="https://api.groq.com/openai/v1"
    )

    with open(file_path, "rb") as audio_file:
        result = client.audio.transcriptions.create(
            model="whisper-large-v3-turbo",
            file=audio_file,
        )

    return result.text.strip()


def _configure_bundled_ffmpeg():
    """Add bundled Windows FFmpeg to PATH when available."""
    ffmpeg_dir = os.path.join(Config.BASE_DIR, "tools", "ffmpeg", "bin")

    if os.path.isdir(ffmpeg_dir):
        current_path = os.environ.get("PATH", "")
        if ffmpeg_dir not in current_path.split(os.pathsep):
            os.environ["PATH"] = f"{ffmpeg_dir}{os.pathsep}{current_path}"

    return (
        shutil.which("ffmpeg") is not None
        or shutil.which("ffmpeg.exe") is not None
    )


def get_audio_metadata(file_path):
    """Read duration and recording date from an uploaded audio file."""
    _configure_bundled_ffmpeg()

    ffprobe = shutil.which("ffprobe") or shutil.which("ffprobe.exe")

    if not ffprobe:
        return {}

    try:
        probe = subprocess.run(
            [
                ffprobe,
                "-v", "error",
                "-show_entries",
                "format=duration:format_tags=creation_time,date",
                "-of", "json",
                file_path,
            ],
            capture_output=True,
            text=True,
            check=True,
            timeout=20,
        )

        data = json.loads(probe.stdout).get("format", {})
        metadata = {}

        duration = float(data.get("duration", 0))

        if duration > 0:
            minutes, seconds = divmod(round(duration), 60)
            metadata["duration"] = (
                f"{minutes} Min {seconds} Sec"
                if minutes else f"{seconds} Sec"
            )

        raw_date = (
            (data.get("tags") or {}).get("creation_time")
            or (data.get("tags") or {}).get("date")
        )

        date_match = re.search(
            r"\d{4}-\d{2}-\d{2}",
            str(raw_date or "")
        )

        metadata["date"] = (
            date_match.group(0)
            if date_match
            else datetime.fromtimestamp(
                os.path.getmtime(file_path)
            ).strftime("%Y-%m-%d")
        )

        return metadata

    except (
        OSError,
        ValueError,
        subprocess.SubprocessError,
        json.JSONDecodeError,
    ):
        return {}


def transcribe_audio(file_path):
    """
    Use Groq API on Render and local Whisper in VS Code.
    """

    groq_api_key = os.environ.get("GROQ_API_KEY", "").strip()

    # Use Groq when the API key is configured.
    if groq_api_key:
        try:
            text = _transcribe_with_groq(file_path, groq_api_key)

            if text:
                return text

            raise TranscriptionUnavailableError(
                "The transcription service returned no spoken text."
            )

        except TranscriptionUnavailableError:
            raise

        except Exception as exc:
            print("GROQ TRANSCRIPTION ERROR:", repr(exc), flush=True)

            raise TranscriptionUnavailableError(
                "The Groq transcription service could not process this audio."
            ) from exc

    # Otherwise, use local Whisper.
    try:
        import whisper

        _configure_bundled_ffmpeg()

        model = whisper.load_model("tiny")
        result = model.transcribe(file_path)

        text = result.get("text", "").strip()

        if text:
            return text

    except Exception as exc:
        raise TranscriptionUnavailableError(
            "Audio transcription is unavailable. Configure GROQ_API_KEY "
            "or install local Whisper with FFmpeg."
        ) from exc

    raise TranscriptionUnavailableError(
        "The audio contains no transcribable speech."
    )
