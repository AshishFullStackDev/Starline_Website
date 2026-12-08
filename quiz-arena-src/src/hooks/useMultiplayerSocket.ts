import { useCallback, useEffect, useRef, useState } from 'react';
import { getQuizWsUrl } from '../api/quizApi';
import { MultiplayerRoomState } from '../types';

export type WsConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting' | 'failed';

const MAX_RECONNECT_ATTEMPTS = 3;

export function useMultiplayerSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<WsConnectionStatus>('idle');
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [room, setRoom] = useState<MultiplayerRoomState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [myAnswerIndex, setMyAnswerIndex] = useState<number | null>(null);
  const [error, setError] = useState<string>('');

  const joinParamsRef = useRef<{ roomCode: string; playerName: string; playerId?: string; uid?: string } | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const connectTimeoutRef = useRef<number | null>(null);
  const pingIntervalRef = useRef<number | null>(null);
  const closedByUserRef = useRef(false);
  const attemptsRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (reconnectTimerRef.current) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (connectTimeoutRef.current) {
      window.clearTimeout(connectTimeoutRef.current);
      connectTimeoutRef.current = null;
    }
    if (pingIntervalRef.current) {
      window.clearInterval(pingIntervalRef.current);
      pingIntervalRef.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    closedByUserRef.current = true;
    joinParamsRef.current = null;
    attemptsRef.current = 0;
    clearTimers();
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnected(false);
    setConnectionStatus('idle');
    setReconnectAttempt(0);
    setRoom(null);
    setPlayerId(null);
    setMyAnswerIndex(null);
    setError('');
  }, [clearTimers]);

  const openSocket = useCallback(
    (params: { roomCode: string; playerName: string; playerId?: string; uid?: string }, isRetry: boolean) => {
      clearTimers();

      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {}
        wsRef.current = null;
      }

      setConnectionStatus(isRetry ? 'reconnecting' : 'connecting');

      let ws: WebSocket;
      try {
        ws = new WebSocket(getQuizWsUrl());
      } catch {
        setConnected(false);
        setConnectionStatus('failed');
        setError('Live WebSocket connection is unavailable on this browser or network.');
        return;
      }
      wsRef.current = ws;

      // Guard against hung WebSocket handshakes on restricted networks
      connectTimeoutRef.current = window.setTimeout(() => {
        if (ws.readyState !== WebSocket.OPEN) {
          try {
            ws.close();
          } catch {}
        }
      }, 6000);

      ws.onopen = () => {
        if (connectTimeoutRef.current) {
          window.clearTimeout(connectTimeoutRef.current);
          connectTimeoutRef.current = null;
        }
        attemptsRef.current = 0;
        setReconnectAttempt(0);
        setConnected(true);
        setConnectionStatus('connected');
        setError('');
        ws.send(
          JSON.stringify({
            type: 'join',
            roomCode: params.roomCode,
            playerName: params.playerName,
            playerId: params.playerId,
            uid: params.uid
          })
        );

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
        clearTimers();
        setConnected(false);
        if (closedByUserRef.current || !joinParamsRef.current) return;

        const nextAttempt = attemptsRef.current + 1;
        attemptsRef.current = nextAttempt;
        setReconnectAttempt(nextAttempt);

        if (nextAttempt <= MAX_RECONNECT_ATTEMPTS) {
          setConnectionStatus('reconnecting');
          reconnectTimerRef.current = window.setTimeout(() => {
            if (!closedByUserRef.current && joinParamsRef.current) {
              openSocket(joinParamsRef.current, true);
            }
          }, 2200);
        } else {
          setConnectionStatus('failed');
          setError('Live WebSocket connection failed after 3 attempts.');
        }
      };

      ws.onerror = () => {
        if (!closedByUserRef.current) {
          setError('Connection interrupted — checking live sync...');
        }
      };
    },
    [clearTimers]
  );

  const connectAndJoin = useCallback(
    (params: { roomCode: string; playerName: string; playerId?: string; uid?: string }) => {
      closedByUserRef.current = false;
      attemptsRef.current = 0;
      setReconnectAttempt(0);
      setError('');
      joinParamsRef.current = params;
      openSocket(params, false);
    },
    [openSocket]
  );

  const retryConnection = useCallback(() => {
    if (!joinParamsRef.current) return;
    closedByUserRef.current = false;
    attemptsRef.current = 0;
    setReconnectAttempt(0);
    setError('');
    openSocket(joinParamsRef.current, false);
  }, [openSocket]);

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
      clearTimers();
      if (wsRef.current) wsRef.current.close();
    };
  }, [clearTimers]);

  return {
    connected,
    connectionStatus,
    reconnectAttempt,
    room,
    playerId,
    myAnswerIndex,
    error,
    connectAndJoin,
    retryConnection,
    startMatch,
    submitAnswer,
    disconnect
  };
}
