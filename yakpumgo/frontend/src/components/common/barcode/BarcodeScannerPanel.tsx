import { Wifi, WifiOff, Play, Square, Trash2, RefreshCw } from "lucide-react";
import { useBarcodeScanner } from "@/providers/BarcodeScannerProvider";

type BarcodeScannerPanelProps = {
  title?: string;
};

export function BarcodeScannerPanel({
  title = "바코드 스캔 연결",
}: BarcodeScannerPanelProps) {
  const {
    isConnected,
    scanStatus,
    codes,
    error,
    wsUrl,
    connect,
    disconnect,
    startScan,
    stopScan,
    forgetCode,
    clearCodes,
  } = useBarcodeScanner();

  return (
    <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="text-xs text-gray-500">
            {wsUrl ? wsUrl : "웹소켓 주소가 설정되지 않았습니다."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
              isConnected
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {isConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {isConnected ? "연결됨" : "연결 안됨"}
          </span>
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${
              scanStatus === "RUNNING"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {scanStatus === "RUNNING" ? "스캔 중" : "대기"}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-3 text-sm text-red-600 font-semibold">{error}</div>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={isConnected ? disconnect : connect}
          className={`px-4 py-2 rounded-lg font-semibold ${
            isConnected
              ? "bg-gray-200 hover:bg-gray-300 text-gray-700"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          {isConnected ? "연결 끊기" : "서버 연결"}
        </button>
        <button
          onClick={startScan}
          disabled={!isConnected}
          className="px-4 py-2 rounded-lg font-semibold bg-teal-600 hover:bg-teal-700 text-white disabled:bg-gray-300 disabled:text-gray-500"
        >
          <Play className="w-4 h-4 inline-block mr-1" />
          스캔 시작
        </button>
        <button
          onClick={stopScan}
          disabled={!isConnected}
          className="px-4 py-2 rounded-lg font-semibold bg-red-600 hover:bg-red-700 text-white disabled:bg-gray-300 disabled:text-gray-500"
        >
          <Square className="w-4 h-4 inline-block mr-1" />
          스캔 중지
        </button>
        <button
          onClick={clearCodes}
          disabled={codes.length === 0}
          className="px-4 py-2 rounded-lg font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-60"
        >
          <RefreshCw className="w-4 h-4 inline-block mr-1" />
          목록 비우기
        </button>
      </div>

      <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 min-h-[120px]">
        {codes.length === 0 ? (
          <div className="text-sm text-gray-500 text-center py-6">
            아직 인식된 바코드가 없습니다.
          </div>
        ) : (
          <div className="space-y-2">
            {codes.map((code) => (
              <div
                key={code}
                className="flex items-center justify-between gap-2 bg-white border border-gray-200 rounded-md px-3 py-2"
              >
                <div className="text-sm font-semibold text-gray-800">{code}</div>
                <button
                  onClick={() => forgetCode(code)}
                  className="p-1.5 rounded-md bg-gray-100 hover:bg-gray-200"
                >
                  <Trash2 className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
