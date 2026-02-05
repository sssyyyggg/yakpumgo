import { useCallback, useEffect, useRef } from 'react';

export type OnScanFn = (raw: string) => Promise<void> | void;

export function useBarcodeScanner(opts: {
  wsUrl?: string;
  onScan: OnScanFn;
  cooldownMs?: number;
  beepSrc?: string;
}) {
  const { wsUrl, onScan, cooldownMs = 1500, beepSrc } = opts;
  const wsRef = useRef<WebSocket | null>(null);
  const lastRef = useRef<{ code: string; time: number }>({ code: '', time: 0 });
  const onScanRef = useRef<OnScanFn>(onScan);

  // always keep latest handler
  useEffect(() => { onScanRef.current = onScan; }, [onScan]);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playBeep = useCallback(async () => {
    if (!beepSrc) return;
    try {
      if (!audioRef.current) {
        const a = new Audio(beepSrc);
        a.preload = 'auto';
        audioRef.current = a;
      }
      audioRef.current.currentTime = 0;
      await audioRef.current.play().catch(() => {});
    } catch {}
  }, [beepSrc]);

  const handleRaw = useCallback(async (raw?: string) => {
    const trimmed = String(raw ?? '').trim();
    if (!trimmed) return;
    const now = Date.now();
    if (lastRef.current.code === trimmed && now - lastRef.current.time < (cooldownMs || 1500)) return;
    lastRef.current = { code: trimmed, time: now };
    await playBeep();
    try { await onScanRef.current(trimmed); } catch (e) { console.error('scan handler error', e); }
  }, [cooldownMs, playBeep]);

  const start = useCallback(() => {
    if (!wsUrl) return;
    if (wsRef.current) return;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    ws.onopen = () => {
      try { ws.send(JSON.stringify({ action: 'START' })); } catch (e) { console.error('ws START failed', e); }
    };
    ws.onmessage = (ev) => {
      const raw = String(ev.data ?? '');
      if (!raw) return;
      try {
        const msg = JSON.parse(raw);
        if (!msg || typeof msg !== 'object') {
          console.warn('invalid message:', msg);
          return;
        }
        
        // Handle different message types
        switch (msg.type) {
          case 'SCAN_RESULT':
            // msg.data is an array of barcode strings
            if (Array.isArray(msg.data)) {
              msg.data.forEach((barcode: string) => handleRaw(barcode));
            } else if (typeof msg.data === 'string') {
              handleRaw(msg.data);
            }
            break;
          case 'STATUS_CHANGE':
            // status changed (started/stopped) - just log
            console.log('[WS] status changed:', msg.data);
            break;
          case 'ERROR':
            // error from server
            console.error('[WS] server error:', msg.data);
            break;
          default:
            console.warn('[WS] unknown message type:', msg.type);
        }
      } catch (e) {
        console.error('ws message parse error:', e);
      }
    };
    ws.onclose = () => { wsRef.current = null; };
    ws.onerror = (e) => { console.error('ws error', e); };
  }, [wsUrl, handleRaw]);

  const stop = useCallback(() => { try { wsRef.current?.close(); } catch {} finally { wsRef.current = null; } }, []);

  const manualScan = useCallback((raw: string) => handleRaw(raw), [handleRaw]);

  const sendMessage = useCallback((msg: any) => {
    try { if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) wsRef.current.send(typeof msg === 'string' ? msg : JSON.stringify(msg)); }
    catch (e) { console.error('ws send failed', e); }
  }, []);

  useEffect(() => { return () => { stop(); }; }, [stop]);

  return { start, stop, manualScan, sendMessage };
}
