import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Mic, X, MicOff, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuthStore } from "@/store/authStore";

type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  text?: string;
  audioUrl?: string;
  tableData?: TableBlock[];
};

type TableBlock = {
  type?: string;
  title?: string;
  html?: string;
};

const stripTableHeading = (html: string) =>
  html.replace(/<h3[^>]*>[\s\S]*?<\/h3>/i, "");

const addTableClass = (html: string) => {
  if (/<table[^>]*class=/.test(html)) {
    return html.replace(
      /<table([^>]*?)class=(["'])([^"']*)(\2)([^>]*?)>/i,
      '<table$1class=$2$3 chatbot-table$4$5>'
    );
  }
  return html.replace(/<table(\s|>)/i, '<table class="chatbot-table"$1');
};

const formatTableHtml = (html: string) => addTableClass(stripTableHeading(html));

const resolveChatBase = () => {
  const direct = import.meta.env.VITE_CHAT_ENDPOINT as string | undefined;
  if (direct && direct.length > 0) {
    return direct.replace(/\/chat\/?$/, "").replace(/\/+$/, "");
  }

  const base =
    (import.meta.env.VITE_CHAT_BASE as string | undefined) ||
    (import.meta.env.VITE_BACKEND_BASE as string | undefined) ||
    "";

  if (base) {
    return base.replace(/\/+$/, "");
  }

  return "http://localhost:8000";
};

const buildChatUrl = (sessionId?: string) => {
  const base = resolveChatBase();
  if (!sessionId) {
    return `${base}/chat`;
  }
  const url = new URL(`${base}/chat`);
  url.searchParams.set("session_id", sessionId);
  return url.toString();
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
  const currentUser = useAuthStore((state) => state.currentUser);
  const [isOpen, setIsOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [modalTables, setModalTables] = useState<TableBlock[]>([]);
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

  const updateMessage = (id: string, updates: Partial<ChatMessage>) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, ...updates } : message
      )
    );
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
    mutationFn: async ({
      blob,
      filename,
      sessionId,
    }: {
      blob: Blob;
      filename: string;
      sessionId: number | string;
    }) => {
      const formData = new FormData();
      formData.append("file", blob, filename);

      const response = await fetch(buildChatUrl(String(sessionId)), {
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
        const text =
          typeof payload.agent_msg === "string"
            ? payload.agent_msg
            : typeof payload.text === "string"
            ? payload.text
            : undefined;
        const tableData = Array.isArray(payload.table_data)
          ? (payload.table_data as TableBlock[])
          : undefined;
        const userText =
          typeof payload.user_msg === "string"
            ? payload.user_msg
            : typeof payload.user_text === "string"
            ? payload.user_text
            : typeof payload.userText === "string"
            ? payload.userText
            : typeof payload.transcript === "string"
            ? payload.transcript
            : typeof payload.stt_text === "string"
            ? payload.stt_text
            : undefined;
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

        return {
          text: text || "Empty text response.",
          audioUrl,
          tableData,
          userText,
          revoke: audioUrl?.startsWith("blob:"),
        };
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

  const sendAudio = async (blob: Blob, filename: string) => {
    setIsBusy(true);
    if (!currentUser) {
      handleError("사용자 정보를 찾을 수 없습니다. 다시 로그인해 주세요.");
      setIsBusy(false);
      return;
    }
    const userMessageId = `${Date.now()}-user`;
    addMessage({
      id: userMessageId,
      role: "user",
      text: `음성이 전달되었습니다.`,
    });

    try {
      const result = await chatMutation.mutateAsync({
        blob,
        filename,
        sessionId: currentUser.id,
      });

      if (result.audioUrl && result.revoke) {
        objectUrlsRef.current.push(result.audioUrl);
      }

      if (result.userText) {
        updateMessage(userMessageId, { text: result.userText });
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
        tableData: result.tableData,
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
                    {(message.audioUrl ||
                      (message.tableData && message.tableData.length > 0)) && (
                      <div className="mt-2 flex items-center gap-2">
                        {message.audioUrl && (
                          <>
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
                              다시 듣기
                            </button>
                          </>
                        )}
                        {message.tableData && message.tableData.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setModalTables(message.tableData || []);
                              setIsTableModalOpen(true);
                            }}
                            className="px-3 py-1 text-xs font-semibold border-2 border-blue-200 rounded-md bg-blue-50 text-blue-700"
                          >
                            참조 데이터 보기
                          </button>
                        )}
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

      <AnimatePresence>
        {isTableModalOpen && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-3xl bg-white rounded-xl shadow-2xl border-2 border-gray-200 overflow-hidden"
              initial={{ y: 20, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.98 }}
              transition={{ duration: 0.18 }}
            >
              <style>{`
                .chatbot-table {
                  width: 100%;
                  border-collapse: collapse;
                  font-size: 13px;
                }
                .chatbot-table thead th {
                  background: #f8fafc;
                  color: #334155;
                  font-weight: 700;
                  border: 1px solid #e2e8f0;
                  padding: 8px 10px;
                  text-align: left;
                }
                .chatbot-table tbody td {
                  border: 1px solid #e2e8f0;
                  padding: 8px 10px;
                  color: #0f172a;
                }
                .chatbot-table tbody tr:nth-child(even) {
                  background: #f8fafc;
                }
                .chatbot-table tbody tr:hover {
                  background: #eef2ff;
                }
              `}</style>
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gray-50">
                <div>
                  <h3 className="text-lg font-bold text-gray-800">참조 데이터</h3>
                  <p className="text-xs text-gray-500">
                    AI가 참조한 테이블 데이터입니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTableModalOpen(false)}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="max-h-[60vh] overflow-y-auto p-6 space-y-6">
                {modalTables.length === 0 ? (
                  <p className="text-sm text-gray-500">표시할 데이터가 없습니다.</p>
                ) : (
                  modalTables.map((table, index) => (
                    <div key={`${table.title || "table"}-${index}`} className="space-y-3">
                      <h4 className="text-base font-semibold text-gray-800">
                        {table.title || "참조 데이터"}
                      </h4>
                      {table.html ? (
                        <div
                          className="rounded-lg border border-gray-200 bg-white p-4 overflow-x-auto"
                          dangerouslySetInnerHTML={{
                            __html: formatTableHtml(table.html),
                          }}
                        />
                      ) : (
                        <p className="text-sm text-gray-500">테이블 HTML이 없습니다.</p>
                      )}
                    </div>
                  ))
                )}
              </div>
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsTableModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold border-2 border-gray-300 rounded-md bg-white"
                >
                  닫기
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
