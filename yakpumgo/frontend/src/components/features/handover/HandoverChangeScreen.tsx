import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, User } from "@/providers/AuthProvider";
import {
  Users,
  CreditCard,
  Mic,
  MicOff,
  ClipboardCheck,
  CheckCircle,
  AlertTriangle,
  Package,
  Shield,
  ArrowLeft,
} from "lucide-react";
import { motion } from "motion/react";

type ScreenState =
  | "input"
  | "memo"
  | "audit"
  | "handover-tag"
  | "handover-complete"
  | "takeover-tag"
  | "complete";

interface InventoryItem {
  id: string;
  medicineName: string;
  lotNumber: string;
  quantity: number;
  location: string;
  isNarcotic?: boolean;
  isScanned?: boolean;
}

export function HandoverChangeScreen() {
  const navigate = useNavigate();
  const { currentUser, login, logout } = useAuth();

  const [screenState, setScreenState] = useState<ScreenState>("input");
  const [newWorker, setNewWorker] = useState<User | null>(null);
  const [changeReason, setChangeReason] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [memoText, setMemoText] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTagging, setIsTagging] = useState(false);
  const [scannedItems, setScannedItems] = useState<InventoryItem[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutsRef = useRef<NodeJS.Timeout[]>([]);

  const scheduleTimeout = (fn: () => void, delayMs: number) => {
    const id = setTimeout(fn, delayMs);
    timeoutsRef.current.push(id);
    return id;
  };

  const systemInventory: InventoryItem[] = [
    {
      id: "1",
      medicineName: "Acetaminophen 500mg",
      lotNumber: "LOT-20250115-001",
      quantity: 150,
      location: "A-01",
    },
    {
      id: "2",
      medicineName: "Fentanyl 100mcg",
      lotNumber: "LOT-20240801-045",
      quantity: 45,
      location: "A-02",
      isNarcotic: true,
    },
    {
      id: "3",
      medicineName: "Amoxicillin 500mg",
      lotNumber: "LOT-20240615-023",
      quantity: 80,
      location: "A-03",
    },
  ];

  useEffect(() => {
    if (isRecording) {
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }

    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    };
  }, [isRecording]);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
      timeoutsRef.current = [];
    };
  }, []);

  const workers: User[] = [
    { id: 2, name: "Worker A", role: "Nurse" },
    { id: 3, name: "Worker B", role: "Pharmacist" },
    { id: 4, name: "Worker C", role: "Nurse" },
    { id: 5, name: "Worker D", role: "Pharmacist" },
  ];

  const reasons = ["Shift change", "Schedule update", "Emergency", "Other"];

  const handleStartRecording = () => {
    setIsRecording(true);
    setRecordingTime(0);
  };

  const handleStopRecording = () => {
    setIsRecording(false);
    scheduleTimeout(() => {
      const sttText =
        "Two items are expiring soon. Three items are pending replenishment. Temperature is within range.";
      setMemoText((prev) => (prev ? `${prev} ${sttText}` : sttText));
    }, 500);
  };

  const handleStartAudit = () => {
    if (!changeReason) {
      alert("Please select a reason for the change.");
      return;
    }
    setScreenState("memo");
  };

  const handleMemoComplete = () => {
    setScreenState("audit");
  };

  const handleScan = () => {
    setIsScanning(true);
    scheduleTimeout(() => {
      const unscannedItem = systemInventory.find(
        (item) => !scannedItems.some((scanned) => scanned.id === item.id)
      );
      if (unscannedItem) {
        setScannedItems([...scannedItems, { ...unscannedItem, isScanned: true }]);
      }
      setIsScanning(false);
    }, 1000);
  };

  const handleAuditComplete = () => {
    if (scannedItems.length < systemInventory.length) {
      alert("All items must be scanned.");
      return;
    }
    setScreenState("handover-tag");
  };

  const handleHandoverTag = () => {
    setIsTagging(true);
    scheduleTimeout(() => {
      setIsTagging(false);
      logout();
      setScreenState("handover-complete");
    }, 1500);
  };

  const handleTakeoverTag = () => {
    setIsTagging(true);
    scheduleTimeout(() => {
      setIsTagging(false);
      const taggedWorker = workers.find((w) => w.id !== currentUser?.id) || workers[0];
      setNewWorker(taggedWorker);
      setScreenState("complete");
      scheduleTimeout(() => {
        login(taggedWorker);
        navigate("/");
      }, 2000);
    }, 1500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (screenState === "input") {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 bg-white border-2 border-purple-300 rounded-lg hover:bg-purple-100 hover:border-purple-400 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-purple-700" />
            </button>

            <div className="p-2 bg-purple-600 rounded-lg">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl mb-1">Shift Handover</h2>
              <p className="text-gray-600">
                Complete the steps to change the responsible staff member.
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex gap-4">
              <div className="bg-white border-2 border-gray-300 rounded-lg p-6 flex-1">
                <h3 className="font-bold text-lg mb-3">Current Staff</h3>
                <div className="inline-block px-4 py-2 bg-blue-100 border-2 border-blue-300 rounded-lg">
                  <span className="text-lg font-bold text-blue-800">
                    {currentUser?.name || "Unknown"}
                  </span>
                </div>
              </div>

              <div className="bg-white border-2 border-gray-300 rounded-lg p-6 flex-1">
                <h3 className="font-bold text-lg mb-3">Next Staff</h3>
                <div className="inline-block px-4 py-2 bg-gray-100 border-2 border-gray-300 rounded-lg">
                  <span className="text-lg font-bold text-gray-700">Scan card</span>
                </div>
              </div>
            </div>

            <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
              <h3 className="font-bold text-lg mb-3">Reason *</h3>
              <div className="grid grid-cols-2 gap-3">
                {reasons.map((reason) => (
                  <button
                    key={reason}
                    onClick={() => setChangeReason(reason)}
                    className={`px-6 py-4 rounded-lg font-semibold text-lg border-2 shadow-md hover:shadow-lg transition-all ${
                      changeReason === reason
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white text-gray-700 border-gray-300 hover:border-purple-400"
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-yellow-50 border-2 border-yellow-300 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-yellow-800 mb-1">Process Overview</p>
                  <ul className="text-sm text-yellow-700 list-disc list-inside space-y-1">
                    <li>Voice memo (STT)</li>
                    <li>Inventory audit</li>
                    <li>Outgoing staff card scan</li>
                    <li>Incoming staff card scan</li>
                    <li>Auto-generated log</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleStartAudit}
            disabled={!changeReason || !currentUser}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <Users className="w-6 h-6" />
            Start Handover
          </button>
        </div>
      </div>
    );
  }

  if (screenState === "memo") {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">Step in progress</div>
              <h2 className="font-bold text-xl">
                {currentUser?.name} → New staff
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-600">1/4 Steps</div>
              <div className="text-sm font-semibold">Voice memo</div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8">
              <h3 className="font-bold text-lg mb-4">Handover Memo</h3>

              <div className="text-center mb-6">
                {isRecording ? (
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="inline-block p-6 bg-red-100 rounded-full mb-4"
                  >
                    <Mic className="w-16 h-16 text-red-600" />
                  </motion.div>
                ) : (
                  <div className="inline-block p-6 bg-gray-100 rounded-full mb-4">
                    <MicOff className="w-16 h-16 text-gray-600" />
                  </div>
                )}

                {isRecording ? (
                  <div>
                    <p className="text-xl font-bold text-red-600 mb-2">Recording...</p>
                    <p className="text-3xl font-bold text-gray-800">{formatTime(recordingTime)}</p>
                  </div>
                ) : (
                  <p className="text-lg text-gray-600">Press to start recording</p>
                )}
              </div>

              {!isRecording ? (
                <button
                  onClick={handleStartRecording}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-red-600 text-white rounded-lg font-bold text-lg hover:bg-red-700 mb-4"
                >
                  <Mic className="w-6 h-6" />
                  Start Recording
                </button>
              ) : (
                <button
                  onClick={handleStopRecording}
                  className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gray-600 text-white rounded-lg font-bold text-lg hover:bg-gray-700 mb-4"
                >
                  <MicOff className="w-6 h-6" />
                  Stop Recording
                </button>
              )}

              <textarea
                value={memoText}
                onChange={(e) => setMemoText(e.target.value)}
                placeholder="Transcription will appear here. You can edit it manually."
                className="w-full min-h-[200px] p-4 border-2 border-gray-300 rounded-lg text-base"
              />
            </div>

            <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <div className="text-sm text-blue-800">
                <strong>Tip:</strong> Record key issues, missing items, or pending tasks.
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setScreenState("input")}
            className="flex-1 px-6 py-4 bg-gray-600 text-white rounded-lg font-bold text-lg hover:bg-gray-700"
          >
            Back
          </button>
          <button
            onClick={handleMemoComplete}
            className="flex-1 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700"
          >
            Next: Audit
          </button>
        </div>
      </div>
    );
  }

  if (screenState === "audit") {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-purple-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">Scanning card...</p>
              <p className="text-gray-600 text-lg">Scan outgoing staff card.</p>
            </div>
          </div>
        )}

        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">Step in progress</div>
              <h2 className="font-bold text-xl">
                {currentUser?.name} → {newWorker?.name ?? "New staff"}
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{scannedItems.length}</div>
                <div className="text-xs text-gray-600">Scanned</div>
              </div>
              <div className="h-10 w-px bg-gray-300" />
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">{systemInventory.length}</div>
                <div className="text-xs text-gray-600">Total</div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
          <div className="flex items-center gap-8">
            <div className="flex-shrink-0">
              <motion.div
                animate={
                  isScanning
                    ? { scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }
                    : {}
                }
                transition={{ duration: 1, repeat: isScanning ? Infinity : 0 }}
                className="bg-gray-100 rounded-lg p-8"
              >
                <Package className="w-24 h-24 text-gray-600" />
              </motion.div>
            </div>

            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-3">
                {isScanning ? "Scanning..." : "Scan inventory items"}
              </h3>
              <p className="text-gray-600 mb-4">
                All items must be scanned before proceeding. (2/4)
              </p>
              <button
                onClick={handleScan}
                disabled={isScanning || scannedItems.length >= systemInventory.length}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-300"
              >
                Scan
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto mb-4">
          <h3 className="text-lg font-bold mb-3">
            Scanned Items ({scannedItems.length}/{systemInventory.length})
          </h3>
          {scannedItems.length === 0 ? (
            <div className="text-center py-12 text-gray-500">No items scanned yet.</div>
          ) : (
            <div className="space-y-2">
              {scannedItems.map((item) => (
                <div key={item.id} className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-bold text-lg">{item.medicineName}</h4>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        {item.isNarcotic && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                            <Shield className="w-3 h-3" />
                            Narcotic
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">LOT:</span>
                          <span className="font-semibold ml-2">{item.lotNumber}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Qty:</span>
                          <span className="font-semibold ml-2">{item.quantity}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Location:</span>
                          <span className="font-semibold ml-2">{item.location}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border-t-2 border-gray-200 pt-4">
          <button
            onClick={handleAuditComplete}
            disabled={scannedItems.length < systemInventory.length}
            className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            <ClipboardCheck className="w-6 h-6" />
            Complete Audit
          </button>
        </div>
      </div>
    );
  }

  if (screenState === "handover-tag") {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-purple-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">Scanning card...</p>
              <p className="text-gray-600 text-lg">Outgoing staff card required.</p>
            </div>
          </div>
        )}

        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">Step in progress</div>
              <h2 className="font-bold text-xl">
                {currentUser?.name} → New staff
              </h2>
            </div>
            <div className="text-right">
              <div className="text-xs text-gray-600">3/4 Steps</div>
              <div className="text-sm font-semibold">Outgoing scan</div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
              <div className="text-center mb-6">
                <div className="inline-block p-4 bg-purple-100 rounded-lg mb-4">
                  <CreditCard className="w-16 h-16 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Scan outgoing staff card</h3>
                <p className="text-gray-600">
                  The outgoing staff member must scan their RFID card.
                </p>
              </div>

              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg mb-6">
                <h4 className="font-bold text-blue-800 mb-2">Completed</h4>
                <div className="space-y-2 text-sm text-blue-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Voice memo recorded</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Audit completed ({systemInventory.length} items)</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleHandoverTag}
                disabled={isTagging}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-purple-600 text-white rounded-lg font-bold text-xl hover:bg-purple-700 disabled:bg-gray-300"
              >
                <CreditCard className="w-8 h-8" />
                Scan Outgoing Card
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screenState === "handover-complete") {
    return (
      <div className="flex flex-col h-[calc(100vh-180px)]">
        {isTagging && (
          <div className="fixed inset-0 bg-white bg-opacity-95 flex items-center justify-center z-50">
            <div className="text-center">
              <CreditCard className="w-20 h-20 mx-auto mb-4 text-blue-600 animate-pulse" />
              <p className="text-2xl font-bold mb-2">Scanning card...</p>
              <p className="text-gray-600 text-lg">Incoming staff card required.</p>
            </div>
          </div>
        )}

        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <div className="text-sm text-gray-600 mb-1">Outgoing scan complete</div>
              <h2 className="font-bold text-xl">Outgoing staff completed</h2>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full">
            <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
              <div className="text-center mb-6">
                <div className="inline-block p-4 bg-blue-100 rounded-lg mb-4">
                  <Users className="w-16 h-16 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold mb-2">Scan incoming staff card</h3>
                <p className="text-gray-600 mb-4">
                  Scan the RFID card for the incoming staff member.
                </p>
                <div className="inline-block px-4 py-2 bg-blue-50 border-2 border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Auto-assign:</strong> Incoming staff is identified by the card.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-purple-50 border-2 border-purple-200 rounded-lg mb-6">
                <h4 className="font-bold text-purple-800 mb-2">Summary</h4>
                <div className="space-y-2 text-sm text-purple-700">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-gray-600">Outgoing:</span>
                      <span className="font-semibold ml-2">{currentUser?.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Incoming:</span>
                      <span className="font-semibold ml-2 text-blue-600">Scan card</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Reason:</span>
                      <span className="font-semibold ml-2">{changeReason}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Total items:</span>
                      <span className="font-semibold ml-2">{systemInventory.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleTakeoverTag}
                disabled={isTagging}
                className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-blue-600 text-white rounded-lg font-bold text-xl hover:bg-blue-700 disabled:bg-gray-300"
              >
                <CreditCard className="w-8 h-8" />
                Scan Incoming Card
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="bg-green-50 border-2 border-green-300 rounded-lg p-8 mb-6">
        <div className="flex items-center gap-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
          <div>
            <h2 className="font-bold text-2xl mb-1">Handover Complete</h2>
            <p className="text-gray-600">The shift handover is finished.</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="max-w-3xl w-full">
          <div className="bg-white border-2 border-gray-300 rounded-lg p-8 mb-6">
            <div className="text-center mb-6">
              <CheckCircle className="w-20 h-20 mx-auto mb-4 text-green-600" />
              <h3 className="text-2xl font-bold mb-2">Handover logged</h3>
              <p className="text-gray-600">{newWorker?.name} has started the shift.</p>
            </div>

            <div className="bg-gray-50 border-2 border-gray-200 rounded-lg p-6 mb-6">
              <h4 className="font-bold text-lg mb-4">Handover Summary</h4>
              <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                <div>
                  <span className="text-gray-600">Outgoing:</span>
                  <span className="font-semibold ml-2">{currentUser?.name}</span>
                </div>
                <div>
                  <span className="text-gray-600">Incoming:</span>
                  <span className="font-semibold ml-2">{newWorker?.name}</span>
                </div>
                <div>
                  <span className="text-gray-600">Reason:</span>
                  <span className="font-semibold ml-2">{changeReason}</span>
                </div>
                <div>
                  <span className="text-gray-600">Time:</span>
                  <span className="font-semibold ml-2">{new Date().toLocaleString("ko-KR")}</span>
                </div>
                <div>
                  <span className="text-gray-600">Total items:</span>
                  <span className="font-semibold ml-2">{systemInventory.length}</span>
                </div>
                <div>
                  <span className="text-gray-600">Narcotics:</span>
                  <span className="font-semibold ml-2 text-red-600">
                    {systemInventory.filter((item) => item.isNarcotic).length}
                  </span>
                </div>
              </div>

              {memoText && (
                <div className="pt-4 border-t border-gray-300">
                  <div className="text-gray-600 text-sm mb-2">Memo:</div>
                  <div className="text-sm italic text-gray-700">"{memoText}"</div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-green-700">
                    <strong>Log created:</strong> Handover record saved.
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-700">
                    <strong>Shift change:</strong> Outgoing and incoming logs saved.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center text-gray-500 text-sm">
            Returning to the main screen...
          </div>
        </div>
      </div>
    </div>
  );
}
