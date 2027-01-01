"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

const colors = {
  purple: "#49245F",
  softPurple: "#79518E",
  lavender: "#EEE5F3",
  gold: "#C6A34F",
  softGold: "#F1E8CE",
  cream: "#FAF7F0",
  white: "#FFFFFF",
  text: "#38323B",
};

const MAX_SIZE = 25 * 1024 * 1024;

const WORSHIP_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL
    ? process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "") +
      "/storage/v1/object/public/worship-music/In%20Quiet%20Reverence.mp3"
    : "";

const supportedTypes = [
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/aac",
  "audio/x-m4a",
];

const cardStyle = {
  backgroundColor: colors.white,
  borderRadius: "18px",
  padding: "24px",
  marginBottom: "24px",
  border: "1px solid #E5DFE8",
};

const headingStyle = {
  color: colors.purple,
  fontFamily: "Georgia, serif",
  marginTop: 0,
};

const labelStyle = {
  display: "block",
  color: colors.purple,
  fontSize: "14px",
  fontWeight: "700",
  marginBottom: "8px",
};

const inputStyle = {
  width: "100%",
  padding: "14px",
  borderRadius: "10px",
  border: "1px solid #D7C7E0",
  backgroundColor: "#FCFAFD",
  color: colors.text,
  fontSize: "16px",
  boxSizing: "border-box",
};

const buttonStyle = {
  border: "none",
  borderRadius: "10px",
  padding: "14px 20px",
  fontWeight: "700",
  fontSize: "14px",
  cursor: "pointer",
};

export default function DecreePage() {
  const [title, setTitle] = useState("");
  const [scripture, setScripture] = useState("");
  const [decree, setDecree] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [draftId, setDraftId] = useState(null);
  const [savedDrafts, setSavedDrafts] = useState([]);
const [loadingDrafts, setLoadingDrafts] = useState(false);
const [draftsError, setDraftsError] = useState("");
const [showDraftLibrary, setShowDraftLibrary] = useState(false);
  const [selectedYear, setSelectedYear] = useState(2027);
const [expandedMonth, setExpandedMonth] = useState(null);
  const [monthlyThemes, setMonthlyThemes] = useState([]);
const [loadingThemes, setLoadingThemes] = useState(false);
const [themesError, setThemesError] = useState("");
  const [playingDraftId, setPlayingDraftId] = useState(null);
const [savedAudioUrl, setSavedAudioUrl] = useState("");
const [loadingPlayback, setLoadingPlayback] = useState(false);
const [playbackError, setPlaybackError] = useState("");

  const [includeWorship, setIncludeWorship] = useState(true);
const [voiceVolume, setVoiceVolume] = useState(100);
const [worshipVolume, setWorshipVolume] = useState(15);

  const [recording, setRecording] = useState(false);
  const [starting, setStarting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [audioName, setAudioName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [savedPath, setSavedPath] = useState("");
  const [originalPath, setOriginalPath] = useState("");
  const [loadingOriginal, setLoadingOriginal] = useState(false);
  const [savedMixSettings, setSavedMixSettings] = useState(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const playbackRequestRef = useRef(0);
  const recorderRef = useRef(null);
  const previewAudioRef = useRef(null);
const previewUrlRef = useRef(null);
const [isPreviewing, setIsPreviewing] = useState(false);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);
  const mountedRef = useRef(false);
  const startTimeRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (previewAudioRef.current) {
  previewAudioRef.current.onended = null;
  previewAudioRef.current.onerror = null;
  previewAudioRef.current.pause();
  previewAudioRef.current = null;
}

if (previewUrlRef.current) {
  URL.revokeObjectURL(previewUrlRef.current);
  previewUrlRef.current = null;
}

      clearInterval(timerRef.current);

      const recorder = recorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        recorder.stop();
      }

      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );
    };
  }, []);

  useEffect(() => {
    if (!audioBlob) {
      setAudioUrl("");
      return;
    }

    const url = URL.createObjectURL(audioBlob);
    setAudioUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [audioBlob]);

  function formatTime(value) {
    const minutes = Math.floor(value / 60);
    const remaining = value % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remaining).padStart(2, "0")
    );
  }

  function stopMicrophone() {
    clearInterval(timerRef.current);

    streamRef.current?.getTracks().forEach(
      (track) => track.stop()
    );

    streamRef.current = null;
  }

  async function startRecording() {
    if (recording || starting || uploading || isPreviewing || loadingOriginal) return;
    if ((audioBlob || savedPath) && !window.confirm(
      "Replace the current voice recording? Your previously saved draft will remain unchanged until you update it."
    )) return;
resetSavedPlayback();
    setStarting(true);
    setMessage("");
    setErrorMessage("");

    try {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      ) {
        throw new Error(
          "Recording is not supported in this browser."
        );
      }

      const stream =
        await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: false,
        });

      if (!mountedRef.current) {
        stream.getTracks().forEach(
          (track) => track.stop()
        );
        return;
      }

      streamRef.current = stream;

      const preferredFormats = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ];

      const mimeType = preferredFormats.find(
        (type) => MediaRecorder.isTypeSupported(type)
      );

      if (!mimeType) {
        throw new Error(
          "No compatible recording format is available."
        );
      }

      const recorder = new MediaRecorder(stream, {
        mimeType,
        audioBitsPerSecond: 96000,
      });

      recorderRef.current = recorder;
      chunksRef.current = [];

      let recordingFailed = false;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        stopMicrophone();

        if (!mountedRef.current) return;

        setRecording(false);

        if (recordingFailed) return;

        const type = (
          recorder.mimeType || mimeType
        ).split(";")[0];

        const blob = new Blob(chunksRef.current, {
          type,
        });

        if (blob.size === 0) {
          setErrorMessage(
            "The recording is empty. Please try again."
          );
          return;
        }

        if (blob.size > MAX_SIZE) {
          setErrorMessage(
            "The recording exceeds the 25 MB limit."
          );
          return;
        }

        setAudioBlob(blob);
        setAudioName("New voice recording");

        setMessage(
          "Recording complete. Listen before saving."
        );
      };

      recorder.onerror = () => {
        recordingFailed = true;
        stopMicrophone();

        if (mountedRef.current) {
          setRecording(false);
          setErrorMessage(
            "Recording failed. Please try again."
          );
        }
      };

      recorder.start(1000);

      setAudioBlob(null);
      setAudioName("");
      setSavedPath("");
      setOriginalPath("");
      setSavedMixSettings(null);
      setSeconds(0);
      setRecording(true);

      startTimeRef.current = Date.now();

      timerRef.current = setInterval(() => {
        setSeconds(
          Math.floor(
            (Date.now() - startTimeRef.current) / 1000
          )
        );
      }, 1000);

    } catch (error) {
      stopMicrophone();

      if (mountedRef.current) {
        setErrorMessage(
          error.name === "NotAllowedError"
            ? "Please allow microphone access in your browser."
            : error.message || "Unable to start recording."
        );
      }
    } finally {
      if (mountedRef.current) {
        setStarting(false);
      }
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;

    clearInterval(timerRef.current);

    if (recorder && recorder.state === "recording") {
      recorder.stop();
    }
  }

  function handleAudioFile(event) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file || recording || uploading || starting || isPreviewing || loadingOriginal) {
      return;
    }

    setMessage("");
    setErrorMessage("");

    const type = file.type
      .split(";")[0]
      .toLowerCase();

    if (!supportedTypes.includes(type)) {
      setErrorMessage(
        "Please select a supported audio file, such as MP3, M4A, WAV or WebM."
      );
      return;
    }

    if (file.size === 0 || file.size > MAX_SIZE) {
      setErrorMessage(
        "Please select an audio file smaller than 25 MB."
      );
      return;
    }

    if ((audioBlob || savedPath) && !window.confirm(
      "Replace the current voice recording? Your previously saved draft will remain unchanged until you update it."
    )) return;
    resetSavedPlayback();
    setAudioBlob(file);
    setAudioName(file.name);
    setSavedPath("");
    setOriginalPath("");
    setSavedMixSettings(null);
    setSeconds(0);

    setMessage(
      "Audio selected. Listen before saving."
    );
  }
async function createMixedAudio() {
  if (!audioBlob) {
    throw new Error("Please record your voice first.");
  }

  if (!includeWorship && voiceVolume === 100) {
    return audioBlob;
  }

  const audioContext = new AudioContext();

  try {
    const voiceBuffer =
      await audioContext.decodeAudioData(
        await audioBlob.arrayBuffer()
      );

    const sampleRate = 24000;

    const frameCount = Math.ceil(
      voiceBuffer.duration * sampleRate
    );

    if (44 + frameCount * 2 > MAX_SIZE) {
      throw new Error(
        "The combined recording exceeds the 25 MB limit."
      );
    }

    const offlineContext = new OfflineAudioContext(
      1,
      frameCount,
      sampleRate
    );

    const voiceSource =
      offlineContext.createBufferSource();

    voiceSource.buffer = voiceBuffer;

    const voiceGain = offlineContext.createGain();
    const masterGain = offlineContext.createGain();

    const musicLevel = includeWorship
      ? worshipVolume / 100
      : 0;

    voiceGain.gain.value = voiceVolume / 100;

    masterGain.gain.value = 1 / Math.max(
      1,
      voiceVolume / 100 + musicLevel
    );

    masterGain.connect(offlineContext.destination);

    voiceSource.connect(voiceGain);
    voiceGain.connect(masterGain);

    voiceSource.start(0);

    if (includeWorship && worshipVolume > 0) {
      if (!WORSHIP_URL) {
        throw new Error("Worship music is not configured for this environment.");
      }
      const response = await fetch(WORSHIP_URL);

      if (!response.ok) {
        throw new Error(
          "Unable to load the worship instrumental in this environment. Check the worship-music storage bucket."
        );
      }

      const worshipBuffer =
        await audioContext.decodeAudioData(
          await response.arrayBuffer()
        );

      const musicSource =
        offlineContext.createBufferSource();

      musicSource.buffer = worshipBuffer;
      musicSource.loop = true;

      const musicGain =
        offlineContext.createGain();

      const duration = voiceBuffer.duration;
      const fade = Math.min(1.5, duration / 2);

      musicGain.gain.setValueAtTime(0, 0);

      musicGain.gain.linearRampToValueAtTime(
        musicLevel,
        fade
      );

      musicGain.gain.setValueAtTime(
        musicLevel,
        duration - fade
      );

      musicGain.gain.linearRampToValueAtTime(
        0,
        duration
      );

      musicSource.connect(musicGain);
      musicGain.connect(masterGain);

      musicSource.start(0);
    }

    const renderedBuffer =
      await offlineContext.startRendering();

    const samples =
      renderedBuffer.getChannelData(0);

    const wavBuffer = new ArrayBuffer(
      44 + samples.length * 2
    );

    const view = new DataView(wavBuffer);

    function writeString(offset, value) {
      for (let i = 0; i < value.length; i++) {
        view.setUint8(
          offset + i,
          value.charCodeAt(i)
        );
      }
    }

    writeString(0, "RIFF");
    view.setUint32(
      4,
      36 + samples.length * 2,
      true
    );

    writeString(8, "WAVE");
    writeString(12, "fmt ");

    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);

    writeString(36, "data");

    view.setUint32(
      40,
      samples.length * 2,
      true
    );

    for (let i = 0; i < samples.length; i++) {
      const sample = Math.max(
        -1,
        Math.min(1, samples[i])
      );

      view.setInt16(
        44 + i * 2,
        sample < 0
          ? sample * 32768
          : sample * 32767,
        true
      );
    }

    return new Blob(
      [wavBuffer],
      { type: "audio/wav" }
    );

  } finally {
    await audioContext.close();
  }
  }

  function stopPreview() {
  if (previewAudioRef.current) {
    previewAudioRef.current.onended = null;
    previewAudioRef.current.onerror = null;
    previewAudioRef.current.pause();
    previewAudioRef.current = null;
  }

  if (previewUrlRef.current) {
    URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
  }

  setIsPreviewing(false);
  setUploading(false);
  setMessage("Preview stopped.");
}

async function previewMixedAudio() {
  if (!audioBlob || recording || starting || uploading || isPreviewing || loadingOriginal) {
    return;
  }
resetSavedPlayback();
  setUploading(true);
  setMessage("Preparing your combined recording...");
  setErrorMessage("");

  try {
    const mixedBlob = await createMixedAudio();

    if (!mountedRef.current) return;

    const previewUrl = URL.createObjectURL(mixedBlob);
    previewUrlRef.current = previewUrl;

    const preview = new Audio(previewUrl);
    previewAudioRef.current = preview;

    preview.onended = () => {
      stopPreview();
      setMessage("Preview complete.");
    };

    preview.onerror = () => {
      stopPreview();
      setErrorMessage("Unable to play the combined recording.");
    };

    await preview.play();

    if (!mountedRef.current || previewAudioRef.current !== preview) {
      return;
    }

    setIsPreviewing(true);

    setMessage(
      "Playing your voice with the selected worship settings."
    );

  } catch (error) {
    if (mountedRef.current) {
      stopPreview();
      setMessage("");
      setErrorMessage(
        error.message || "Unable to preview combined audio."
      );
    }
  }
}

  async function loadSavedRecording(draft) {
  if (recording || starting || uploading || isPreviewing || loadingPlayback || loadingOriginal) {
    return;
  }
const requestId = ++playbackRequestRef.current;
  setPlayingDraftId(draft.id);
  setSavedAudioUrl("");
  setPlaybackError("");
  setLoadingPlayback(true);

  try {
    const response = await fetch("/api/decrees/playback", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({
        draftId: draft.id,
      }),
    });

    const result = await response.json();
if (!mountedRef.current || requestId !== playbackRequestRef.current) {
  return;
}
    if (!response.ok || !result.success || !result.audioUrl) {
      throw new Error(
        result.error || "Unable to load saved recording."
      );
    }

    setSavedAudioUrl(result.audioUrl);

} catch (error) {
  if (mountedRef.current && requestId === playbackRequestRef.current) {
    setPlaybackError(
      error.message || "Unable to play saved recording."
    );
  }
} finally {
  if (mountedRef.current && requestId === playbackRequestRef.current) {
    setLoadingPlayback(false);
  }
}
}
 function resetSavedPlayback() {
  playbackRequestRef.current += 1;
  setPlayingDraftId(null);
  setSavedAudioUrl("");
  setPlaybackError("");
  setLoadingPlayback(false);
}
  async function loadMonthlyThemes() {
  setLoadingThemes(true);
  setThemesError("");

  try {
    const { data, error } = await supabase
      .from("monthly_themes")
      .select("*")
      .eq("is_published", true);

    if (error) {
      throw error;
    }

    setMonthlyThemes(data || []);
  } catch (error) {
    setThemesError(
      error.message || "Unable to load monthly themes."
    );
  } finally {
    setLoadingThemes(false);
  }
}
  async function loadSavedDrafts() {
  setLoadingDrafts(true);
  setDraftsError("");

  try {
    const response = await fetch("/api/decrees/drafts", {
      method: "GET",
      cache: "no-store",
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.error || "Unable to retrieve saved decrees."
      );
    }

    setSavedDrafts(result.drafts || []);

  } catch (error) {
    setDraftsError(
      error.message || "Unable to load saved decrees."
    );
  } finally {
    setLoadingDrafts(false);
  }
}
  async function loadOriginalVoice() {
    if (!draftId || !originalPath || audioBlob || recording || starting ||
        uploading || isPreviewing || loadingOriginal) return;

    resetSavedPlayback();
    setLoadingOriginal(true);
    setMessage("Loading your original voice recording...");
    setErrorMessage("");
    try {
      const response = await fetch("/api/decrees/playback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ draftId, variant: "original" }),
      });
      const result = await response.json();
      if (!response.ok || !result.success || !result.audioUrl ||
          result.path !== originalPath) {
        throw new Error(result.error || "Original voice changed or is unavailable. Please reopen the draft.");
      }
      const audioResponse = await fetch(result.audioUrl, { cache: "no-store" });
      if (!audioResponse.ok) throw new Error("Unable to download your original voice.");
      const blob = await audioResponse.blob();
      const type = blob.type.split(";")[0].toLowerCase();
      if (!blob.size || blob.size > MAX_SIZE || !supportedTypes.includes(type)) {
        throw new Error("The original voice file is empty, too large or has an unsupported format.");
      }
      if (!mountedRef.current) return;
      setAudioBlob(blob);
      setAudioName("Saved original voice");
      setMessage("Original voice loaded. Adjust the levels, preview and save a revised recording.");
    } catch (error) {
      if (mountedRef.current) {
        setMessage("");
        setErrorMessage(error.message || "Unable to load original voice.");
      }
    } finally {
      if (mountedRef.current) setLoadingOriginal(false);
    }
  }

  async function saveCompleteDraft() {
  if (uploading || recording || starting || isPreviewing || loadingOriginal) {
    return;
  }

  if (!title.trim() || !scripture.trim() || !decree.trim()) {
    setErrorMessage(
      "Please enter your title, scripture and written decree."
    );
    return;
  }

  if (mixChanged) {
    setErrorMessage("Save the revised recording before updating your complete draft.");
    return;
  }

  if (!savedPath || !savedMixSettings) {
    setErrorMessage(
      "Please save your recording privately before saving the complete draft."
    );
    return;
  }

  setUploading(true);
  setMessage("");
  setErrorMessage("");

  try {
    const plannedDate = releaseDate
      ? new Date(releaseDate).toISOString()
      : null;

    const themeMonth = releaseDate
      ? releaseDate.slice(0, 7) + "-01"
      : null;

    const response = await fetch("/api/decrees/drafts", {
      method: draftId ? "PATCH" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: draftId,
        title: title.trim(),
        scripture: scripture.trim(),
        decree_text: decree.trim(),
        theme_month: themeMonth,
        audio_path: savedPath,
        original_audio_path: originalPath || null,
include_worship: savedMixSettings.includeWorship,
voice_volume: savedMixSettings.voiceVolume,
worship_volume: savedMixSettings.worshipVolume,
        release_date: plannedDate,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.error || "Unable to save complete draft."
      );
    }
 setDraftId(result.draft.id);
    setSavedDrafts((previous) => [
      ...previous.filter((item) => item.id !== result.draft.id),
      result.draft,
    ]);
    setMessage(
      "Success! Your complete decree draft has been saved privately."
    );

  } catch (error) {
    setErrorMessage(
      error.message || "Unable to save complete draft."
    );
  } finally {
    setUploading(false);
  }
} 
  // Each upload uses a new private object; a remix never overwrites the source
  // or a recording already referenced by a saved draft.
  async function uploadPrivateAudio(blob) {
    const response = await fetch("/api/decrees/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mimeType: blob.type, size: blob.size }),
    });
    const result = await response.json();
    if (!response.ok || !result.success || result.bucket !== "decree-drafts" ||
        !result.path || !result.token) {
      throw new Error(result.error || "Unable to authorize your upload.");
    }
    const { error } = await supabase.storage
      .from("decree-drafts")
      .uploadToSignedUrl(result.path, result.token, blob, {
        contentType: result.contentType,
        upsert: false,
      });
    if (error) throw new Error(error.message);
    return result.path;
  }

  async function saveRecording() {
    if (!audioBlob || recording || starting || uploading || isPreviewing ||
        loadingOriginal || (savedPath && !mixChanged)) return;

    const mix = { includeWorship, voiceVolume, worshipVolume };
    const source = audioBlob;
    setUploading(true);
    setMessage("");
    setErrorMessage("");

    try {
      const finalAudioBlob = await createMixedAudio();
      let sourcePath = originalPath;
      if (!sourcePath) {
        sourcePath = await uploadPrivateAudio(source);
        setOriginalPath(sourcePath);
      }
      const finalPath = finalAudioBlob === source
        ? sourcePath
        : await uploadPrivateAudio(finalAudioBlob);

      setSavedPath(finalPath);
      setSavedMixSettings(mix);
      setMessage("Original voice and recording saved privately. Save or update the complete draft to keep this version.");
    } catch (error) {
      setErrorMessage(error.message || "Unable to save recording.");
    } finally {
      setUploading(false);
    }
  }

  function clearRecording() {
    if (recording || uploading || starting || isPreviewing || loadingOriginal) return;

    setAudioBlob(null);
    setAudioName("");
    setSavedPath("");
    setOriginalPath("");
    setSavedMixSettings(null);
    setSeconds(0);
    setMessage("");
    setErrorMessage("");
  }

  function editSavedDecree(draft) {
  if (recording || starting || uploading || isPreviewing || loadingOriginal) {
    return;
  }

  if (draft.status !== "draft") {
    return;
  }

  if (title || scripture || decree || releaseDate || audioBlob || savedPath || draftId) {
    const confirmed = window.confirm(
      "Open this saved decree? Any unsaved changes to your current decree will be lost."
    );

    if (!confirmed) return;
  }
resetSavedPlayback();
  clearRecording();

  setDraftId(draft.id);
  setTitle(draft.title || "");
  setScripture(draft.scripture || "");
  setDecree(draft.decree_text || "");

  const date = draft.release_date
    ? new Date(draft.release_date)
    : null;

  setReleaseDate(
    date && !isNaN(date.getTime())
      ? new Date(
          date.getTime() - date.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 16)
      : ""
  );

  setSavedPath(draft.audio_path || "");
  setOriginalPath(draft.original_audio_path || "");

  setIncludeWorship(draft.include_worship ?? true);
  setVoiceVolume(draft.voice_volume ?? 100);
  setWorshipVolume(draft.worship_volume ?? 15);

  setSavedMixSettings({
    includeWorship: draft.include_worship ?? true,
    voiceVolume: draft.voice_volume ?? 100,
    worshipVolume: draft.worship_volume ?? 15,
  });

  setShowDraftLibrary(false);
  setErrorMessage("");
  setMessage(draft.original_audio_path
    ? "Saved decree opened. Load the original voice to adjust the audio."
    : "Saved decree opened. Its recording is preserved; to change the mix, record or upload the original voice.");
}

  function createNewDecree() {
  if (recording || starting || uploading || isPreviewing || loadingOriginal) {
    return;
  }

  if (title || scripture || decree || releaseDate || audioBlob || savedPath || draftId) {
    const confirmed = window.confirm(
      "Start a new decree? Any unsaved changes will be lost. Previously saved drafts will remain in your library."
    );

    if (!confirmed) return;
  }
resetSavedPlayback();
  clearRecording();

  setDraftId(null);
  setTitle("");
  setScripture("");
  setDecree("");
  setReleaseDate("");

  setIncludeWorship(true);
  setVoiceVolume(100);
  setWorshipVolume(15);

  setShowDraftLibrary(false);
  setDraftsError("");
  setMessage("Ready to prepare a new decree.");
}

 const monthlyCollections = Array.from(
  { length: 12 },
  (_, index) => {
    const month = index + 1;

    const monthName = new Date(
      selectedYear,
      index,
      1
    ).toLocaleDateString("en-US", {
      month: "long",
    });

    const drafts = savedDrafts.filter((draft) => {
      if (!draft.release_date) return false;

      const date = new Date(draft.release_date);

      return (
        date.getFullYear() === selectedYear &&
        date.getMonth() + 1 === month
      );
    });

    const theme = monthlyThemes.find(
  (item) =>
    item.year === selectedYear &&
    item.month === month
);

return {
  month,
  monthName,
  year: selectedYear,
  drafts,
  themeTitle: theme?.title || "Theme not assigned",
  themeScripture: theme?.scripture || "",
  themeImage: theme?.image_url || "",
};
  }
);

const unscheduledDrafts = savedDrafts.filter(
  (draft) =>
    !draft.release_date ||
    isNaN(new Date(draft.release_date).getTime())
); 
  const mixChanged = Boolean(savedMixSettings && (
    savedMixSettings.includeWorship !== includeWorship ||
    savedMixSettings.voiceVolume !== voiceVolume ||
    savedMixSettings.worshipVolume !== worshipVolume
  ));
  const busy = recording || starting || uploading || loadingOriginal || isPreviewing;
  const canSaveRecording = Boolean(audioBlob && !busy && (!savedPath || mixChanged));
  const canSaveDraft = Boolean(savedPath && savedMixSettings && !mixChanged && !busy);
  const mixControlsDisabled = busy || !audioBlob;

  return (
    <main style={{
      minHeight: "100vh",
      backgroundColor: colors.cream,
      color: colors.text,
      padding: "24px 16px 80px",
      fontFamily: "Arial, sans-serif",
    }}>

      <div style={{
        maxWidth: "800px",
        margin: "0 auto",
      }}>

        <Link href="/admin" style={{
          color: colors.purple,
          fontWeight: "700",
          textDecoration: "none",
          fontSize: "14px",
        }}>
          ← Back to Administration
        </Link>

        {/* STUDIO HEADER */}

        <section style={{
          backgroundColor: colors.purple,
          color: colors.white,
          borderRadius: "20px",
          padding: "30px 24px",
          margin: "24px 0",
        }}>

          <p style={{
            color: "#E5C66B",
            fontSize: "12px",
            fontWeight: "700",
            letterSpacing: "1.5px",
          }}>
            ASCENT &amp; BECOMING INSTITUTE
          </p>

          <h1 style={{
            fontFamily: "Georgia, serif",
            fontSize: "32px",
            color: colors.white,
            margin: "14px 0",
          }}>
            Weekly Decree Studio
          </h1>

          <p style={{
            color: "#F1E8F5",
            lineHeight: "1.7",
            marginBottom: 0,
          }}>
            Prepare your weekly decree, record your
            voice and create an atmosphere of faith
            and spiritual growth.
          </p>

        </section>

{/* SAVED DECREE LIBRARY */}

<section style={cardStyle}>

  <h2 style={headingStyle}>
    My Weekly Decrees
  </h2>

  <p style={{
    color: colors.softPurple,
    fontSize: "14px",
    lineHeight: "1.7",
  }}>
    Prepare, organize and manage your saved
    weekly decrees in one place.
  </p>

      <button
  type="button"
  onClick={createNewDecree}
  disabled={busy || isPreviewing || loadingDrafts}
  style={{
    ...buttonStyle,
    width: "100%",
    backgroundColor: colors.softGold,
    color: colors.purple,
    marginBottom: "12px",
    opacity: busy || isPreviewing || loadingDrafts
      ? 0.5
      : 1,
  }}
>
  + Create New Decree
</button>

  <button
    type="button"
    disabled={busy || isPreviewing || loadingDrafts}
    onClick={() => {
     if (showDraftLibrary) {
  setShowDraftLibrary(false);
  resetSavedPlayback();
} else {
  setShowDraftLibrary(true);
  loadSavedDrafts();
  loadMonthlyThemes();
}
    }}
    style={{
      ...buttonStyle,
      width: "100%",
      backgroundColor: colors.purple,
      color: colors.white,
    }}
  >
    {showDraftLibrary
      ? "Close Saved Decrees"
      : "View Saved Decrees"}
  </button>

  {showDraftLibrary && (
    <div style={{ marginTop: "20px" }}>

     <h3 style={{ color: colors.purple }}>
  Monthly Decree Collections
</h3>

<label style={labelStyle}>
  Collection Year
</label>

<select
  value={selectedYear}
  onChange={(e) => {
    resetSavedPlayback();
    setSelectedYear(Number(e.target.value));
    setExpandedMonth(null);
  }}
  style={{
    ...inputStyle,
    marginBottom: "20px",
  }}
>
  {[2026, 2027, 2028, 2029, 2030].map((year) => (
    <option key={year} value={year}>
      {year}
    </option>
  ))}
</select>

{loadingThemes && (
  <p>Loading monthly themes...</p>
)}

{themesError && (
  <p style={{ color: "#B91C1C" }}>
    {themesError}
  </p>
)}

      {loadingDrafts && (
        <p>Loading your saved decrees...</p>
      )}

      {draftsError && (
        <p style={{ color: "#B91C1C" }}>
          {draftsError}
        </p>
      )}

      {!loadingDrafts &&
        !draftsError &&
        savedDrafts.length === 0 && (
          <p>No saved decrees yet.</p>
      )}

      {!loadingDrafts &&
  !draftsError &&
  [
    ...monthlyCollections,
    {
      month: "unscheduled",
      monthName: "Unscheduled Drafts",
      year: "",
      themeTitle: "Decrees without a valid release date",
      themeScripture: "",
      drafts: unscheduledDrafts,
    },
  ].map((collection) => (
    <div
      key={collection.month}
      style={{ marginBottom: "12px" }}
    >
      <button
        type="button"
        aria-expanded={expandedMonth === collection.month}
        onClick={() => {
          resetSavedPlayback();
          setExpandedMonth(
            expandedMonth === collection.month
              ? null
              : collection.month
          );
        }}
        style={{
          ...buttonStyle,
          width: "100%",
          textAlign: "left",
          backgroundColor: colors.lavender,
          color: colors.purple,
          lineHeight: "1.7",
        }}
      >
        <strong>
          {collection.monthName} {collection.year}
        </strong>
        <div>{collection.themeTitle}</div>
        {collection.themeScripture && (
          <div>{collection.themeScripture}</div>
        )}
        <div>
          {collection.drafts.length} saved decree(s)
          {expandedMonth === collection.month ? " ▲" : " ▼"}
        </div>
      </button>

      {expandedMonth === collection.month && (
        <div style={{ marginTop: "12px" }}>
          {collection.drafts.length === 0 && (
            <p>No saved decrees in this collection yet.</p>
          )}

          {collection.drafts.map((draft) => (
          <div
            key={draft.id}
            style={{
              backgroundColor: colors.lavender,
              borderRadius: "12px",
              padding: "16px",
              marginBottom: "12px",
            }}
          >

            <p style={{
              color: colors.softPurple,
              fontSize: "12px",
              fontWeight: "700",
            }}>
              {draft.theme_month
                ? new Date(
                    draft.theme_month + "T00:00:00"
                  ).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })
                : "Unassigned Month"}
            </p>

            <h3 style={{ color: colors.purple }}>
              {draft.title}
            </h3>

            <p>{draft.scripture}</p>

            <p style={{ fontSize: "13px" }}>
              Planned release:{" "}
              {draft.release_date
                ? new Date(
                    draft.release_date
                  ).toLocaleDateString("en-US")
                : "Not scheduled"}
            </p>

            <span style={{
              backgroundColor: colors.softGold,
              color: colors.purple,
              padding: "6px 12px",
              borderRadius: "20px",
              fontSize: "12px",
              textTransform: "capitalize",
            }}>
             {draft.status === "scheduled" &&
 draft.published_decree_id &&
 draft.release_date &&
 new Date(draft.release_date) <= new Date()
  ? "published"
  : draft.status}
            </span>

           {draft.status === "draft" && (
  <button
    type="button"
    onClick={() => editSavedDecree(draft)}
    disabled={busy || isPreviewing || loadingDrafts}
    style={{
      ...buttonStyle,
      width: "100%",
      backgroundColor: colors.purple,
      color: colors.white,
      marginTop: "16px",
      opacity: busy || isPreviewing || loadingDrafts
        ? 0.5
        : 1,
    }}
  >
    Edit Decree
  </button>
)}

  {draft.audio_path && (
  <button
    type="button"
    onClick={() => loadSavedRecording(draft)}
    disabled={busy || isPreviewing || loadingPlayback || loadingDrafts}
    style={{
      ...buttonStyle,
      width: "100%",
      backgroundColor: colors.softGold,
      color: colors.purple,
      marginTop: "12px",
      opacity: busy || isPreviewing || loadingPlayback || loadingDrafts
        ? 0.5
        : 1,
    }}
  >
    {loadingPlayback && playingDraftId === draft.id
      ? "Loading recording..."
      : "Listen to Saved Recording"}
  </button>
)}
{draft.status === "draft" && draft.audio_path && draft.release_date && (
  <button
    type="button"
    disabled={busy || isPreviewing || loadingPlayback || loadingDrafts}
    onClick={async () => {
      const plannedRelease = new Date(draft.release_date);

      if (
        !Number.isFinite(plannedRelease.getTime()) ||
        plannedRelease <= new Date()
      ) {
        alert("Please edit this decree and choose a future release date.");
        return;
      }

      const confirmed = window.confirm(
        `Schedule "${draft.title}" for ${plannedRelease.toLocaleString()}?\n\nThis schedules the saved version of your decree and locks it from further editing.`
      );

      if (!confirmed) return;

      setLoadingDrafts(true);
      setDraftsError("");

      try {
        const response = await fetch("/api/decrees/schedule", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            draftId: draft.id,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.error || "Unable to schedule decree."
          );
        }

        setSavedDrafts((previous) =>
          previous.map((item) =>
            item.id === draft.id
              ? {
                  ...item,
                  status: "scheduled",
                  published_decree_id: result.decreeId,
                }
              : item
          )
        );

        await loadSavedDrafts();

        alert("Success! Your decree has been scheduled.");

      } catch (error) {
        setDraftsError(error.message);
        alert(error.message);
      } finally {
        setLoadingDrafts(false);
      }
    }}
    style={{
      ...buttonStyle,
      width: "100%",
      backgroundColor: colors.purple,
      color: "white",
      marginTop: "12px",
    }}
  >
    Schedule Decree
  </button>
)}
{draft.status === "scheduled" &&
  draft.release_date &&
  new Date(draft.release_date) > new Date() && (
    <button
      type="button"
      disabled={busy || isPreviewing || loadingPlayback || loadingDrafts}
      onClick={async () => {
        const confirmed = window.confirm(
          `Cancel the scheduled release of "${draft.title}" and return it to drafts?`
        );

        if (!confirmed) return;

        setLoadingDrafts(true);
        setDraftsError("");

        try {
          const response = await fetch("/api/decrees/schedule", {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              draftId: draft.id,
            }),
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.error || "Unable to cancel scheduled decree."
            );
          }

          setSavedDrafts((previous) =>
            previous.map((item) =>
              item.id === draft.id
                ? {
                    ...item,
                    status: "draft",
                    published_decree_id: null,
                  }
                : item
            )
          );

          await loadSavedDrafts();

          alert("Scheduled release cancelled. Your decree is now a draft.");

        } catch (error) {
          setDraftsError(error.message);
          alert(error.message);
        } finally {
          setLoadingDrafts(false);
        }
      }}
      style={{
        ...buttonStyle,
        width: "100%",
        backgroundColor: "#FDE8E7",
        color: "#B42318",
        marginTop: "12px",
      }}
    >
      Cancel Schedule
    </button>
)}
{playingDraftId === draft.id && playbackError && (
  <p
    role="alert"
    style={{
      color: "#B42318",
      fontSize: "13px",
      marginTop: "12px",
    }}
  >
    {playbackError}
  </p>
)}

{playingDraftId === draft.id && savedAudioUrl && (
  <div style={{ marginTop: "12px" }}>
    <audio
      controls
      preload="metadata"
      src={savedAudioUrl}
      style={{ width: "100%" }}
      onError={() => {
        setPlaybackError(
          "Unable to play recording. Please select Listen to Saved Recording again."
        );
        setSavedAudioUrl("");
      }}
    />

    <button
      type="button"
      onClick={() => {
      resetSavedPlayback(); 
      }}
      style={{
        ...buttonStyle,
        width: "100%",
        marginTop: "8px",
        backgroundColor: colors.lavender,
        color: colors.purple,
      }}
    >
      Close Audio Player
    </button>
  </div>
)}

          </div>
               ))}
        </div>
      )}
    </div>
  ))}
    </div>
  )}

</section>

        {/* DECREE INFORMATION */}

        <section style={cardStyle}>

          <h2 style={headingStyle}>
            Prepare Your Decree
          </h2>

          <div style={{
            display: "grid",
            gap: "20px",
          }}>

            <div>
              <label
                htmlFor="decree-title"
                style={labelStyle}
              >
                Decree Title
              </label>

              <input
                id="decree-title"
                value={title}
                onChange={(e) =>
                  setTitle(e.target.value)
                }
                placeholder="Enter decree title"
                style={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor="decree-scripture"
                style={labelStyle}
              >
                Scripture Reference
              </label>

              <input
                id="decree-scripture"
                value={scripture}
                onChange={(e) =>
                  setScripture(e.target.value)
                }
                placeholder="Example: John 15:5"
                style={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor="release-date"
                style={labelStyle}
              >
                Planned Release Date
              </label>

              <input
                id="release-date"
                type="datetime-local"
                value={releaseDate}
                onChange={(e) =>
                  setReleaseDate(e.target.value)
                }
                style={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor="written-decree"
                style={labelStyle}
              >
                Written Decree
              </label>

              <textarea
                id="written-decree"
                value={decree}
                onChange={(e) =>
                  setDecree(e.target.value)
                }
                placeholder="I decree and declare..."
                rows={10}
                style={{
                  ...inputStyle,
                  lineHeight: "1.8",
                  resize: "vertical",
                }}
              />

              <p style={{
                color: colors.softPurple,
                fontSize: "12px",
              }}>
                {decree.trim()
                  ? decree.trim().split(/\s+/).length
                  : 0} words
              </p>

            </div>

          </div>

        </section>

        {/* RECORDING STUDIO */}

        <section style={cardStyle}>

          <h2 style={headingStyle}>
            Record Your Voice
          </h2>

          <p style={{
            color: colors.softPurple,
            lineHeight: "1.7",
            fontSize: "14px",
          }}>
            Read your decree aloud. You can listen
            to your recording before saving it.
          </p>

          <div style={{
            backgroundColor: colors.lavender,
            borderRadius: "16px",
            padding: "30px 16px",
            textAlign: "center",
          }}>

            <div style={{
              backgroundColor: recording
                ? "#A13A49"
                : colors.purple,
              color: colors.white,
              borderRadius: "50%",
              width: "76px",
              height: "76px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: "32px",
            }}>
              🎙
            </div>

            <div style={{
              fontSize: "42px",
              color: colors.purple,
              fontWeight: "700",
              fontVariantNumeric: "tabular-nums",
            }}>
              {formatTime(seconds)}
            </div>

            <p style={{
              fontSize: "14px",
              color: recording
                ? "#A13A49"
                : colors.softPurple,
              fontWeight: "600",
              marginBottom: "24px",
            }}>
              {starting
                ? "Waiting for microphone permission..."
                : recording
                ? "● Recording in progress"
                : audioBlob
                ? "Recording ready"
                : "Ready to record"}
            </p>

            <div style={{
              display: "flex",
              justifyContent: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}>

              <button
                type="button"
                onClick={startRecording}
                disabled={busy}
                style={{
                  ...buttonStyle,
                  backgroundColor: colors.purple,
                  color: colors.white,
                  opacity: busy ? 0.5 : 1,
                }}
              >
                {audioBlob
                  ? "Record Again"
                  : "Start Recording"}
              </button>

              <button
                type="button"
                onClick={stopRecording}
                disabled={!recording}
                style={{
                  ...buttonStyle,
                  backgroundColor: "#A13A49",
                  color: colors.white,
                  opacity: recording ? 1 : 0.5,
                }}
              >
                ■ Stop Recording
              </button>

            </div>

          </div>

          {savedPath && !audioBlob && (
            <div style={{ backgroundColor: colors.lavender, padding: "16px", borderRadius: "12px", marginTop: "16px" }}>
              {originalPath ? (
                <>
                  <p style={{ color: colors.purple, fontSize: "14px" }}>
                    Your original voice is saved separately. Load it to edit the mix without recording again.
                  </p>
                  <button type="button" onClick={loadOriginalVoice} disabled={busy}
                    style={{ ...buttonStyle, backgroundColor: colors.purple, color: colors.white, opacity: busy ? 0.5 : 1 }}>
                    {loadingOriginal ? "Loading original voice..." : "Load Original Voice for Editing"}
                  </button>
                </>
              ) : (
                <p style={{ color: colors.purple, fontSize: "14px", margin: 0 }}>
                  This older draft has a saved recording but no separate original voice.
                  You can edit its text and date. To change the audio mix, record again or upload your voice-only file.
                </p>
              )}
            </div>
          )}

          {/* AUDIO PREVIEW */}

          {audioBlob && audioUrl && (
            <div style={{
              backgroundColor: "#F8F4FA",
              borderRadius: "12px",
              padding: "20px",
              marginTop: "20px",
            }}>

              <h3 style={headingStyle}>
                Listen to Your Recording
              </h3>

              <p style={{
                color: colors.softPurple,
                fontSize: "14px",
                overflowWrap: "anywhere",
              }}>
                {audioName}
              </p>

              <audio
                controls
                src={audioUrl}
                style={{
                  width: "100%",
                  margin: "12px 0",
                }}
              />

              <p style={{
                fontSize: "12px",
                color: colors.softPurple,
              }}>
                File size: {
                  (audioBlob.size / 1024 / 1024)
                    .toFixed(2)
                } MB
              </p>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Clear this recording from the editor? Previously saved drafts remain unchanged.")) clearRecording();
                }}
                disabled={busy}
                style={{
                  ...buttonStyle,
                  backgroundColor: colors.lavender,
                  color: colors.purple,
                }}
              >
                Clear Recording
              </button>

            </div>
          )}

        </section>

{/* WORSHIP ATMOSPHERE */}

<section style={cardStyle}>

  <h2 style={headingStyle}>
    Worship Atmosphere
  </h2>

  <p style={{
    color: colors.softPurple,
    fontSize: "14px",
    lineHeight: "1.7",
  }}>
    Create a peaceful atmosphere of worship
    behind your spoken decree.
  </p>

  <div style={{
    backgroundColor: colors.lavender,
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "24px",
  }}>

    <h3 style={headingStyle}>
      In Quiet Reverence
    </h3>

    <p style={{
      color: colors.softPurple,
      fontSize: "13px",
    }}>
      Signature worship instrumental
    </p>

    <audio
      controls
      preload="none"
      src={WORSHIP_URL}
      style={{ width: "100%" }}
    />

  </div>

  <label style={{
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: colors.purple,
    fontWeight: "600",
    marginBottom: "24px",
  }}>

    <input
      type="checkbox"
      checked={includeWorship}
      disabled={mixControlsDisabled}
      onChange={(e) =>
        setIncludeWorship(e.target.checked)
      }
    />

    Include background worship

  </label>

  <div style={{ marginBottom: "24px" }}>

    <label style={labelStyle}>
      Voice Volume — {voiceVolume}%
    </label>

    <input
      type="range"
      min="0"
      max="100"
      step="5"
      value={voiceVolume}
      disabled={mixControlsDisabled}
      onChange={(e) =>
        setVoiceVolume(Number(e.target.value))
      }
      style={{
        width: "100%",
        accentColor: colors.purple,
      }}
    />

  </div>

  <div style={{ marginBottom: "20px" }}>

    <label style={labelStyle}>
      Background Worship — {includeWorship
        ? worshipVolume
        : 0}%
    </label>

    <input
      type="range"
      min="0"
      max="100"
      step="5"
      value={worshipVolume}
      disabled={!includeWorship || mixControlsDisabled}
      onChange={(e) =>
        setWorshipVolume(Number(e.target.value))
      }
      style={{
        width: "100%",
        accentColor: colors.gold,
      }}
    />

  </div>

  <p style={{
    color: colors.softPurple,
    fontSize: "12px",
    lineHeight: "1.7",
  }}>
    Recommended starting levels:
    Voice 100% and background worship 15%.
  </p>

      <button
  type="button"
  onClick={previewMixedAudio}
  disabled={!audioBlob || busy}
  style={{
    ...buttonStyle,
    width: "100%",
    backgroundColor: colors.purple,
    color: colors.white,
    marginTop: "16px",
    opacity: !audioBlob || busy ? 0.5 : 1,
  }}
>
  Preview Voice &amp; Worship
</button>

    <button
  type="button"
  onClick={stopPreview}
  disabled={!isPreviewing}
  style={{
    ...buttonStyle,
    width: "100%",
    backgroundColor: colors.lavender,
    color: colors.purple,
    marginTop: "10px",
    opacity: !isPreviewing ? 0.5 : 1,
  }}
>
  Stop Preview
</button>

</section>

        {/* EXISTING AUDIO UPLOAD */}

        <section style={cardStyle}>

          <h2 style={headingStyle}>
            Upload Existing Audio
          </h2>

          <p style={{
            color: colors.softPurple,
            fontSize: "14px",
            lineHeight: "1.7",
          }}>
            Already have a recording? Select your
            voice-only audio file instead of recording again. Avoid files that already contain background music if you plan to remix them.
          </p>

          <input
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.webm,.ogg"
            onChange={handleAudioFile}
            disabled={busy}
            style={inputStyle}
          />

          <p style={{
            fontSize: "12px",
            color: colors.softPurple,
            marginBottom: 0,
          }}>
            Maximum recording size: 25 MB.
          </p>

        </section>

        {/* SAVE PRIVATE RECORDING */}

        <section style={{
          ...cardStyle,
          backgroundColor: colors.softGold,
        }}>

          <h2 style={headingStyle}>
            Save Your Recording
          </h2>

          <p style={{
            fontSize: "14px",
            lineHeight: "1.8",
          }}>
            Your audio will be stored privately.
            Nothing will be published to app members
            during this recording test.
          </p>

          <button
            type="button"
            onClick={saveRecording}
            disabled={!canSaveRecording}
            style={{
              ...buttonStyle,
              width: "100%",
              backgroundColor: savedPath && !mixChanged
                ? "#356445"
                : colors.purple,
              color: colors.white,
              opacity:
                !canSaveRecording ? 0.5 : 1,
            }}
          >
            {uploading
              ? "Saving your recording..."
              : savedPath && !mixChanged
              ? "✓ Recording Saved Privately"
              : savedPath
              ? "Save Revised Recording"
              : "Save Recording Privately"}
          </button>

<button
  type="button"
  onClick={saveCompleteDraft}
  disabled={!canSaveDraft}
  style={{
    ...buttonStyle,
    width: "100%",
    backgroundColor: colors.softGold,
    color: colors.purple,
    marginTop: "12px",
    opacity: !canSaveDraft
      ? 0.5
      : 1,
  }}
>
  {draftId ? "Update Complete Draft" : "Save Complete Draft"}
</button>

{mixChanged && (
  <p style={{ color: colors.purple, fontSize: "13px" }}>
    Audio settings changed. Save the revised recording before updating your draft.
  </p>
)}
<p style={{
  fontSize: "12px",
  color: colors.softPurple,
  lineHeight: "1.7",
  textAlign: "center",
}}>
  Save your written decree, scripture, recording
  and planned release date privately.
</p>

          {message && (
            <p role="status" style={{
              color: colors.purple,
              backgroundColor: colors.white,
              padding: "14px",
              borderRadius: "10px",
              lineHeight: "1.7",
              fontSize: "14px",
            }}>
              {message}
            </p>
          )}

          {errorMessage && (
            <p role="alert" style={{
              color: "#8F293A",
              backgroundColor: "#FCE8EB",
              padding: "14px",
              borderRadius: "10px",
              lineHeight: "1.7",
              fontSize: "14px",
            }}>
              {errorMessage}
            </p>
          )}

          {savedPath && (
            <div style={{
              backgroundColor: colors.white,
              padding: "14px",
              borderRadius: "10px",
              marginTop: "16px",
            }}>

              <p style={{
                color: colors.purple,
                fontWeight: "700",
                fontSize: "13px",
              }}>
                Private Recording Reference
              </p>

              <p style={{
                fontSize: "12px",
                overflowWrap: "anywhere",
              }}>
                {savedPath}
              </p>

            </div>
          )}

        </section>

        {/* UPCOMING FEATURES */}

        <section style={cardStyle}>

          <h2 style={headingStyle}>
            Coming to Your Studio
          </h2>

          {[
            "Background worship music",
            "Automatic monthly theme images",
            "Save complete decree drafts",
            "Schedule automatic publication",
            "Manage monthly decree collections",
          ].map((feature) => (
            <p
              key={feature}
              style={{
                color: colors.softPurple,
                fontSize: "14px",
                padding: "10px 0",
                borderBottom: "1px solid #E5DFE8",
              }}
            >
              ○ {feature}
            </p>
          ))}

        </section>

        <footer style={{
          textAlign: "center",
          padding: "20px 0",
        }}>

          <p style={{
            fontFamily: "Georgia, serif",
            fontSize: "20px",
            color: colors.purple,
            fontWeight: "700",
          }}>
            Rise Higher. Become More.
          </p>

          <p style={{
            color: colors.softPurple,
            fontSize: "12px",
          }}>
            Ascent &amp; Becoming Institute
          </p>

        </footer>

      </div>

    </main>
  );
}
