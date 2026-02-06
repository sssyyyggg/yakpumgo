import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Mic, X, MicOff, Upload, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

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
      text: "안녕하세요! 음성으로 질문해 주세요. 질문을 녹음하려면 마이크 버튼을 누르세요.",
    },
  ]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const pendingAutoPlayIdRef = useRef<string | null>(null);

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

  const stopAllAudio = () => {
    audioElementsRef.current.forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
  };

  useEffect(() => {
    if (!isOpen) {
      pendingAutoPlayIdRef.current = null;
      stopAllAudio();
    }
  }, [isOpen]);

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

  const chatMutation = useMutation({
    mutationFn: async ({ blob, filename }: { blob: Blob; filename: string }) => {
      const formData = new FormData();
      formData.append("file", blob, filename);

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
          }
        }

        return { text: text || "Empty text response.", audioUrl, revoke: audioUrl?.startsWith("blob:") };
      }

      if (contentType.startsWith("audio/")) {
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        return { text: "Audio response received.", audioUrl, revoke: true };
      }

      if (contentType.startsWith("text/")) {
        const text = await response.text();
        return { text: text || "Text response received.", audioUrl: undefined, revoke: false };
      }

      throw new Error("Unexpected response format.");
    },
  });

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
      text: `음성이 전달되었습니다.`,
    });

    try {
      const result = await chatMutation.mutateAsync({ blob, filename });

      if (result.audioUrl && result.revoke) {
        objectUrlsRef.current.push(result.audioUrl);
      }

      const assistantId = `${Date.now()}-assistant`;
      if (result.audioUrl && isOpen) {
        pendingAutoPlayIdRef.current = assistantId;
      }
      addMessage({
        id: assistantId,
        role: "assistant",
        text: result.text,
        audioUrl: result.audioUrl,
      });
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
        className="fixed bottom-6 right-6 p-4 mac-solid-blue text-white rounded-full shadow-lg  z-50"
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
            <div className="mac-solid-blue text-white p-4 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-6 h-6" />
                  <div>
                    <h3 className="font-bold text-lg">Voice Assistant</h3>
                    <p className="text-xs text-blue-100">
                      음성으로 질문하고 답변을 받아보세요.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1  rounded"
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
                    <div className="p-2 mac-solid-blue rounded-full flex-shrink-0">
                      <Mic className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`rounded-lg p-3 max-w-[80%] border-2 ${
                      message.role === "user"
                        ? "mac-tint-blue mac-border-blue text-blue-900"
                        : message.role === "system"
                        ? "mac-tint-yellow mac-border-yellow text-yellow-800"
                        : "bg-white border-gray-200 text-gray-800"
                    }`}
                  >
                    {message.text && (
                      <p className="text-sm leading-relaxed">{message.text}</p>
                    )}
                    {message.audioUrl && (
                      <div className="mt-2 flex items-center gap-2">
                        <audio
                          autoPlay={message.id === pendingAutoPlayIdRef.current}
                          ref={(element) => {
                            if (element) {
                              audioElementsRef.current.set(message.id, element);
                            } else {
                              audioElementsRef.current.delete(message.id);
                            }
                          }}
                          onPlay={() => {
                            if (pendingAutoPlayIdRef.current === message.id) {
                              pendingAutoPlayIdRef.current = null;
                            }
                            audioElementsRef.current.forEach((audio, audioId) => {
                              if (audioId !== message.id) {
                                audio.pause();
                                audio.currentTime = 0;
                              }
                            });
                          }}
                          src={message.audioUrl}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const audio = audioElementsRef.current.get(message.id);
                            if (!audio) return;
                            audio.currentTime = 0;
                            audio.play().catch(() => {});
                          }}
                          className="px-3 py-1 text-xs font-semibold border-2 border-gray-300 rounded-md bg-white"
                        >
                          다시듣기
                        </button>
                      </div>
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
                      ? "mac-solid-red "
                      : "mac-solid-blue "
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
                  <p className="text-sm font-semibold text-gray-700 flex items-center">
                    {isBusy ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        오디오 전송 중...
                      </>
                    ) : isRecording ? (
                      "녹음중입니다. 완료되면 마이크 버튼을 다시 누르세요."
                    ) : (
                      "녹음하려면 마이크 버튼을 다시 누르세요."
                    )}
                  </p>
                  {error && (
                    <p className="text-xs mac-text-red mt-1">{error}</p>
                  )}
                </div>

                {/* <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                  className={`p-3 rounded-lg border-2 border-gray-300 text-gray-600  ${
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
                /> */}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
