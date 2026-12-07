import { useCallback, useEffect, useRef, useState } from 'react';
import { MultiplayerRoomState } from '../types';

export function useMultiplayerSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [room, setRoom] = useState<MultiplayerRoomState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [myAnswerIndex, setMyAnswerIndex] = useState<number | null>(null);
  const [error, setError] = useState<string>('');
  const joinParamsRef = useRef<{ roomCode: string; playerName: string; playerId?: string; uid?: string } | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const closedByUserRef = useRef(false);

  const disconnect = useCallback(() => {
    closedByUserRef.current = true;
    joinParamsRef.current = null;
    if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
    if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnected(false);
    setRoom(null);
    setPlayerId(null);
    setMyAnswerIndex(null);
  }, []);

  const connectAndJoin = useCallback((params: { roomCode: string; playerName: string; playerId?: string; uid?: string }) => {
    closedByUserRef.current = false;
    joinParamsRef.current = params;
    setError('');

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/quiz-arena`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      setError('');
      ws.send(JSON.stringify({
        type: 'join',
        roomCode: params.roomCode,
        playerName: params.playerName,
        playerId: params.playerId,
        uid: params.uid
      }));

      if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'ping' }));
        }
      }, 20000);
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === 'error') {
          setError(msg.error || 'Multiplayer connection error');
          return;
        }
        if (msg.type === 'joined') {
          setPlayerId(msg.playerId);
          setRoom(msg.room);
          return;
        }
        if (msg.type === 'answer:ack') {
          setMyAnswerIndex(msg.optionIndex);
          return;
        }
        if (msg.type === 'question:start') {
          setMyAnswerIndex(null);
          setRoom(msg.room);
          return;
        }
        if (msg.type === 'room:state' || msg.type === 'question:reveal' || msg.type === 'match:finished') {
          setRoom(msg.room);
        }
      } catch {
        // ignore parse errors
      }
    };

    ws.onclose = () => {
      setConnected(false);
      if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
      if (!closedByUserRef.current && joinParamsRef.current) {
        reconnectTimerRef.current = window.setTimeout(() => {
          if (joinParamsRef.current) {
            connectAndJoin(joinParamsRef.current);
          }
        }, 2500);
      }
    };

    ws.onerror = () => {
      setError('WebSocket connection lost. Reconnecting...');
    };
  }, []);

  const startMatch = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'start' }));
    }
  }, []);

  const submitAnswer = useCallback((questionId: string, optionIndex: number) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setMyAnswerIndex(optionIndex);
      wsRef.current.send(JSON.stringify({ type: 'answer', questionId, optionIndex }));
    }
  }, []);

  useEffect(() => {
    return () => {
      closedByUserRef.current = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (pingIntervalRef.current) window.clearInterval(pingIntervalRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  return {
    connected,
    room,
    playerId,
    myAnswerIndex,
    error,
    connectAndJoin,
    startMatch,
    submitAnswer,
    disconnect
  };
}
