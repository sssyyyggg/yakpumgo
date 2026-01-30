import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Mic, X, MicOff, Upload, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MOCK_FLAGS } from "@/api/client";

type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  text?: string;
  audioUrl?: string;
};

const buildChatUrl = () => {
  const direct = import.meta.env.VITE_CHAT_ENDPOINT as string | undefined;
  if (direct && direct.length > 0) {
    return direct;
  }

  const base =
    (import.meta.env.VITE_CHAT_BASE as string | undefined) ||
    (import.meta.env.VITE_BACKEND_BASE as string | undefined) ||
    "";

  if (base) {
    return `${base.replace(/\/+$/, "")}/chat`;
  }

  return "http://localhost:8000/chat";
};

const isProbablyBase64 = (value: string) =>
  value.length > 0 && value.length % 4 === 0 && /^[A-Za-z0-9+/=]+$/.test(value);

const base64ToBlob = (base64: string, contentType: string) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: contentType });
};

export function ChatbotButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        "안녕하세요. 마이크를 눌러 녹음하거나 음성 파일을 업로드해 주세요.",
    },
  ]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const objectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      if (recorderRef.current?.state === "recording") {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrlsRef.current = [];
    };
  }, []);

  const addMessage = (message: ChatMessage) => {
    setMessages((prev) => [...prev, message]);
  };

  const handleError = (message: string) => {
    setError(message);
    addMessage({
      id: `${Date.now()}-error`,
      role: "system",
      text: message,
    });
  };

  const requestMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      handleError("Audio recording is not supported in this browser.");
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      return stream;
    } catch {
      handleError("Microphone permission was denied.");
      return null;
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setError(null);
    if (isBusy) return;
    if (isRecording) {
      stopRecording();
      return;
    }

    const stream = await requestMic();
    if (!stream) return;

    chunksRef.current = [];
    const recorder = new MediaRecorder(stream);
    recorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      const audioBlob = new Blob(chunksRef.current, {
        type: recorder.mimeType || "audio/webm",
      });
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;

      if (audioBlob.size === 0) {
        handleError("No audio was captured.");
        return;
      }

      await sendAudio(audioBlob, "recording.webm");
    };

    recorder.start();
    setIsRecording(true);
  };

  const handleFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    await sendAudio(file, file.name);
    event.target.value = "";
  };

  const sendAudio = async (blob: Blob, filename: string) => {
    setIsBusy(true);
    addMessage({
      id: `${Date.now()}-user`,
      role: "user",
      text: `Audio sent (${filename})`,
    });

    try {
      if (MOCK_FLAGS.chat) {
        // API CALL: POST /chat (multipart/form-data)
        addMessage({
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: "Mock reply: backend not connected yet.",
        });
        return;
      }

      const formData = new FormData();
      formData.append("file", blob, filename);

      // API CALL: POST /chat
      const response = await fetch(buildChatUrl(), {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("application/json")) {
        const payload = await response.json();
        const text = typeof payload.text === "string" ? payload.text : undefined;
        let audioUrl: string | undefined;

        if (typeof payload.audio === "string") {
          if (payload.audio.startsWith("data:")) {
            audioUrl = payload.audio;
          } else if (payload.audio.startsWith("http")) {
            audioUrl = payload.audio;
          } else if (isProbablyBase64(payload.audio)) {
            const blobData = base64ToBlob(payload.audio, "audio/mpeg");
            audioUrl = URL.createObjectURL(blobData);
            objectUrlsRef.current.push(audioUrl);
          }
        }

      addMessage({
        id: `${Date.now()}-assistant`,
        role: "assistant",
        text: text || "텍스트 응답이 비어있습니다.",
        audioUrl,
      });
        return;
      }

      if (contentType.startsWith("audio/")) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        objectUrlsRef.current.push(audioUrl);
        addMessage({
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: "음성 응답을 받았습니다.",
          audioUrl,
        });
        return;
      }

      if (contentType.startsWith("text/")) {
        const text = await response.text();
        addMessage({
          id: `${Date.now()}-assistant`,
          role: "assistant",
          text: text || "텍스트 응답을 받았습니다.",
        });
        return;
      }

      handleError("Unexpected response format.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Chat request failed.";
      handleError(message);
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 p-4 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 z-50"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.96 }}
      >
        {isOpen ? <X className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-24 right-6 w-96 h-[520px] bg-white rounded-lg shadow-2xl border-2 border-gray-300 z-50 flex flex-col"
          >
            <div className="bg-blue-600 text-white p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-6 h-6" />
                  <div>
                  <h3 className="font-bold text-lg">Voice Assistant</h3>
                  <p className="text-xs text-blue-100">
                      음성 질문을 보내고 음성 답변을 받아보세요.
                  </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-blue-700 rounded"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 space-y-3">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start gap-2 ${
                    message.role === "user" ? "justify-end" : ""
                  }`}
                >
                  {message.role !== "user" && (
                    <div className="p-2 bg-blue-600 rounded-full flex-shrink-0">
                      <Mic className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`rounded-lg p-3 max-w-[80%] border-2 ${
                      message.role === "user"
                        ? "bg-blue-100 border-blue-300 text-blue-900"
                        : message.role === "system"
                        ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                        : "bg-white border-gray-200 text-gray-800"
                    }`}
                  >
                    {message.text && (
                      <p className="text-sm leading-relaxed">{message.text}</p>
                    )}
                    {message.audioUrl && (
                      <audio
                        className="mt-2 w-full"
                        controls
                        autoPlay
                        src={message.audioUrl}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 border-t-2 border-gray-200 bg-white rounded-b-lg">
              <div className="flex items-center justify-between gap-3">
                <motion.button
                  onClick={startRecording}
                  disabled={isBusy}
                  className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                    isRecording
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  } ${isBusy ? "opacity-60 cursor-not-allowed" : ""}`}
                  whileHover={{ scale: isBusy ? 1 : 1.04 }}
                  whileTap={{ scale: isBusy ? 1 : 0.96 }}
                >
                  {isRecording && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-red-400"
                      animate={{
                        scale: [1, 1.4, 1],
                        opacity: [0.7, 0.1, 0.7],
                      }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  )}
                  {isRecording ? (
                    <MicOff className="w-8 h-8 text-white relative z-10" />
                  ) : (
                    <Mic className="w-8 h-8 text-white relative z-10" />
                  )}
                </motion.button>

                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-700">
                    {isRecording
                      ? "녹음 중입니다... 다시 누르면 종료합니다."
                      : "눌러서 질문을 녹음하세요."}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {isBusy
                      ? "서버 응답을 기다리는 중입니다..."
                      : "미리 녹음된 파일을 업로드할 수 있습니다."}
                  </p>
                  {error && (
                    <p className="text-xs text-red-600 mt-1">{error}</p>
                  )}
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                  className={`p-3 rounded-lg border-2 border-gray-300 text-gray-600 hover:bg-gray-100 ${
                    isBusy ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  <Upload className="w-5 h-5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
