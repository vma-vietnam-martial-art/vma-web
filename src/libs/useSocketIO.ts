import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import client, { SOCKET_SERVER } from "./client";

type ContentType = "sparring" | "form";
type RealtimeScope = "exam" | "yard";

export interface RunningMatchItem {
  id: number;
  match_status?: string;
  sparring_content_id?: number;
  running_yard?: string | null;
  total_red_score?: number;
  total_blue_score?: number;
  match_order?: number;
  level?: number;
  red?: {
    id?: number;
    team_name?: string;
  } | null;
  blue?: {
    id?: number;
    team_name?: string;
  } | null;
  sparring_content?: {
    id?: number;
    content_name?: string;
  } | null;
}

export interface MatchRunningState {
  sparrings: RunningMatchItem[];
  forms: unknown[];
}

export interface LiveScoreState {
  matchId: number;
  contentId?: number;
  roundNumber?: number;
  redScore: number;
  blueScore: number;
  redRoundScore: number;
  blueRoundScore: number;
  redHead?: number;
  redTrunk?: number;
  redGam?: number;
  redHeadTech?: number;
  redTrunkTech?: number;
  blueHead?: number;
  blueTrunk?: number;
  blueGam?: number;
  blueHeadTech?: number;
  blueTrunkTech?: number;
  runningYard?: string | null;
  updatedAt: number;
}

export interface LiveRoundState {
  matchId: number;
  roundNumber?: number;
  roundStatus?: string;
  timeKeyActive?: number;
  timeCounter?: string;
  subTimeTitle?: string;
  subTime?: string;
  updatedAt: number;
}

export interface SparringSocketEvent {
  eventType: string;
  examNanoid?: string;
  yard?: string;
  matchId?: number;
  contentId?: number;
  roundNumber?: number;
  roundStatus?: string;
  timeKeyActive?: number;
  timeCounter?: string;
  subTimeTitle?: string;
  subTime?: string;
  redScore?: number;
  blueScore?: number;
  redRoundScore?: number;
  blueRoundScore?: number;
  redHead?: number;
  redTrunk?: number;
  redGam?: number;
  redHeadTech?: number;
  redTrunkTech?: number;
  blueHead?: number;
  blueTrunk?: number;
  blueGam?: number;
  blueHeadTech?: number;
  blueTrunkTech?: number;
  runningYard?: string | null;
  match?: Record<string, unknown>;
  roundList?: unknown[];
}

interface UseSocketOptions {
  examNanoid: string;
  contentType?: ContentType;
  role?: string;
  scope?: RealtimeScope;
  yard?: string;
  onMatchRunning?: (data: SparringSocketEvent) => void;
  onMatchUpdate?: (data: SparringSocketEvent) => void;
}

interface UseSocketReturn {
  isConnected: boolean;
  matchRunning: MatchRunningState | null;
  runningMatches: RunningMatchItem[];
  liveScoresByMatchId: Record<number, LiveScoreState>;
  liveRoundsByMatchId: Record<number, LiveRoundState>;
  lastSparringEvent: SparringSocketEvent | null;
  connect: () => void;
  disconnect: () => void;
}

const FALLBACK_SYNC_MS = 20000;

const toNumber = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (
    typeof value === "string" &&
    value.trim() !== "" &&
    Number.isFinite(Number(value))
  ) {
    return Number(value);
  }
  return undefined;
};

const normalizeRunningMatch = (item: any): RunningMatchItem => ({
  id: toNumber(item?.id) || 0,
  match_status: item?.match_status ?? item?.matchStatus,
  sparring_content_id:
    toNumber(item?.sparring_content_id) ??
    toNumber(item?.sparring_content?.id) ??
    toNumber(item?.sparringContent?.id),
  running_yard: item?.running_yard ?? item?.runningYard ?? null,
  total_red_score:
    toNumber(item?.total_red_score) ?? toNumber(item?.totalRedScore),
  total_blue_score:
    toNumber(item?.total_blue_score) ?? toNumber(item?.totalBlueScore),
  match_order: toNumber(item?.match_order) ?? toNumber(item?.matchOrder),
  level: toNumber(item?.level),
  red: item?.red ?? item?.team_red ?? item?.teamRed ?? null,
  blue: item?.blue ?? item?.team_blue ?? item?.teamBlue ?? null,
  sparring_content: item?.sparring_content ?? item?.sparringContent ?? null,
});

const normalizeEvent = (eventType: string, data: any): SparringSocketEvent => {
  const match = data?.match ?? data?.matchRunning ?? data;

  return {
    eventType: data?.eventType || eventType,
    examNanoid: data?.examNanoid ?? data?.exam_nanoid,
    yard: data?.yard != null ? String(data.yard) : undefined,
    matchId: toNumber(data?.matchId ?? data?.match_id ?? match?.id),
    contentId: toNumber(
      data?.contentId ??
        data?.content_id ??
        match?.sparring_content_id ??
        match?.sparring_content?.id ??
        match?.sparringContent?.id,
    ),
    roundNumber: toNumber(data?.roundNumber ?? data?.round_number ?? data?.round),
    roundStatus: data?.roundStatus ?? data?.round_status,
    timeKeyActive: toNumber(data?.timeKeyActive ?? data?.time_key_active),
    timeCounter: data?.timeCounter,
    subTimeTitle: data?.subTimeTitle,
    subTime: data?.subTime,
    redScore: toNumber(data?.redScore ?? data?.red_score),
    blueScore: toNumber(data?.blueScore ?? data?.blue_score),
    redRoundScore: toNumber(data?.redRoundScore ?? data?.red_round_score),
    blueRoundScore: toNumber(data?.blueRoundScore ?? data?.blue_round_score),
    redHead: toNumber(data?.redHead ?? data?.red_head),
    redTrunk: toNumber(data?.redTrunk ?? data?.red_trunk),
    redGam: toNumber(data?.redGam ?? data?.red_gam),
    redHeadTech: toNumber(data?.redHeadTech ?? data?.red_head_tech),
    redTrunkTech: toNumber(data?.redTrunkTech ?? data?.red_trunk_tech),
    blueHead: toNumber(data?.blueHead ?? data?.blue_head),
    blueTrunk: toNumber(data?.blueTrunk ?? data?.blue_trunk),
    blueGam: toNumber(data?.blueGam ?? data?.blue_gam),
    blueHeadTech: toNumber(data?.blueHeadTech ?? data?.blue_head_tech),
    blueTrunkTech: toNumber(data?.blueTrunkTech ?? data?.blue_trunk_tech),
    runningYard:
      data?.runningYard ??
      data?.running_yard ??
      match?.running_yard ??
      match?.runningYard ??
      null,
    match,
    roundList: data?.roundList ?? data?.round_list,
  };
};

const mergeRunningMatch = (
  current: MatchRunningState | null,
  event: SparringSocketEvent,
): MatchRunningState | null => {
  if (!event.matchId) {
    return current;
  }

  const next = current
    ? { ...current, sparrings: [...current.sparrings] }
    : { sparrings: [], forms: [] };
  const index = next.sparrings.findIndex((item) => item.id === event.matchId);
  const existing = index >= 0 ? next.sparrings[index] : undefined;
  const payloadMatch = normalizeRunningMatch(event.match || {});

  const merged: RunningMatchItem = {
    ...(existing || {}),
    ...payloadMatch,
    id: event.matchId,
    sparring_content_id:
      event.contentId ?? payloadMatch.sparring_content_id ?? existing?.sparring_content_id,
    match_status:
      payloadMatch.match_status ??
      existing?.match_status ??
      (event.eventType === "sparring_end" ? "finish" : "running"),
    running_yard:
      event.runningYard ?? payloadMatch.running_yard ?? existing?.running_yard ?? null,
    total_red_score:
      event.redScore ?? payloadMatch.total_red_score ?? existing?.total_red_score,
    total_blue_score:
      event.blueScore ?? payloadMatch.total_blue_score ?? existing?.total_blue_score,
  };

  if (event.eventType === "sparring_end") {
    if (index >= 0) {
      next.sparrings.splice(index, 1);
    }
    return next;
  }

  if (index >= 0) {
    next.sparrings[index] = merged;
  } else {
    next.sparrings.push(merged);
  }

  return next;
};

const useSocketIO = ({
  examNanoid,
  contentType = "sparring",
  role = "viewer",
  scope = "exam",
  yard = "1",
  onMatchRunning,
  onMatchUpdate,
}: UseSocketOptions): UseSocketReturn => {
  const socketRef = useRef<Socket | null>(null);
  const pollingRef = useRef<number | null>(null);
  const activeMatchIdRef = useRef<number | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [matchRunning, setMatchRunning] = useState<MatchRunningState | null>(null);
  const [liveScoresByMatchId, setLiveScoresByMatchId] = useState<
    Record<number, LiveScoreState>
  >({});
  const [liveRoundsByMatchId, setLiveRoundsByMatchId] = useState<
    Record<number, LiveRoundState>
  >({});
  const [lastSparringEvent, setLastSparringEvent] =
    useState<SparringSocketEvent | null>(null);

  const clearPolling = useCallback(() => {
    if (pollingRef.current) {
      window.clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  const syncRunningMatches = useCallback(async () => {
    if (!examNanoid) {
      return;
    }

    try {
      const response = await client.get(`/exam/${examNanoid}/match-running/`);
      const data = response.data?.details || response.data;
      const sparrings = Array.isArray(data?.sparrings)
        ? data.sparrings
            .map(normalizeRunningMatch)
            .filter((item: RunningMatchItem) => item.id)
        : [];

      setMatchRunning({
        sparrings,
        forms: Array.isArray(data?.forms) ? data.forms : [],
      });

      if (sparrings[0]?.id) {
        activeMatchIdRef.current = sparrings[0].id;
      }
    } catch (error) {
      console.error("Failed to sync running matches:", error);
    }
  }, [examNanoid]);

  const mergeLiveScore = useCallback((event: SparringSocketEvent) => {
    if (typeof event.matchId !== "number") {
      return;
    }

    activeMatchIdRef.current = event.matchId;

    setLiveScoresByMatchId((prev) => {
      const previousScore = prev[event.matchId!];
      return {
        ...prev,
        [event.matchId!]: {
          matchId: event.matchId!,
          contentId: event.contentId ?? previousScore?.contentId,
          roundNumber: event.roundNumber ?? previousScore?.roundNumber,
          redScore: event.redScore ?? previousScore?.redScore ?? 0,
          blueScore: event.blueScore ?? previousScore?.blueScore ?? 0,
          redRoundScore: event.redRoundScore ?? previousScore?.redRoundScore ?? 0,
          blueRoundScore:
            event.blueRoundScore ?? previousScore?.blueRoundScore ?? 0,
          redHead: event.redHead ?? previousScore?.redHead,
          redTrunk: event.redTrunk ?? previousScore?.redTrunk,
          redGam: event.redGam ?? previousScore?.redGam,
          redHeadTech: event.redHeadTech ?? previousScore?.redHeadTech,
          redTrunkTech: event.redTrunkTech ?? previousScore?.redTrunkTech,
          blueHead: event.blueHead ?? previousScore?.blueHead,
          blueTrunk: event.blueTrunk ?? previousScore?.blueTrunk,
          blueGam: event.blueGam ?? previousScore?.blueGam,
          blueHeadTech: event.blueHeadTech ?? previousScore?.blueHeadTech,
          blueTrunkTech: event.blueTrunkTech ?? previousScore?.blueTrunkTech,
          runningYard: event.runningYard ?? previousScore?.runningYard ?? null,
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const mergeRoundState = useCallback((event: SparringSocketEvent) => {
    const matchId = event.matchId ?? activeMatchIdRef.current ?? undefined;
    if (typeof matchId !== "number") {
      return;
    }

    activeMatchIdRef.current = matchId;

    setLiveRoundsByMatchId((prev) => {
      const previousRound = prev[matchId];
      return {
        ...prev,
        [matchId]: {
          matchId,
          roundNumber: event.roundNumber ?? previousRound?.roundNumber,
          roundStatus: event.roundStatus ?? previousRound?.roundStatus,
          timeKeyActive: event.timeKeyActive ?? previousRound?.timeKeyActive,
          timeCounter: event.timeCounter ?? previousRound?.timeCounter,
          subTimeTitle: event.subTimeTitle ?? previousRound?.subTimeTitle,
          subTime: event.subTime ?? previousRound?.subTime,
          updatedAt: Date.now(),
        },
      };
    });
  }, []);

  const connect = useCallback(() => {
    if (!examNanoid) {
      return;
    }

    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    clearPolling();

    const token =
      localStorage.getItem("token") || localStorage.getItem("access_token") || "";
    const query: Record<string, string> = {
      exam_nanoid: examNanoid,
      role,
      content_type: contentType,
      scope,
    };

    if (scope === "yard") {
      query.yard = yard;
    }

    if (token) {
      query.token = token;
    }

    const socket = io(SOCKET_SERVER, {
      query,
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
      setIsConnected(true);
      syncRunningMatches();
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error);
      setIsConnected(false);
      syncRunningMatches();
    });

    const handleMatchEvent = (eventType: string, payload: any) => {
      const event = normalizeEvent(eventType, payload);
      if (typeof event.matchId === "number") {
        activeMatchIdRef.current = event.matchId;
      }
      setLastSparringEvent(event);
      return event;
    };

    socket.on("sparring_match_running", (payload) => {
      const event = handleMatchEvent("sparring_match_running", payload);
      setMatchRunning((prev) => mergeRunningMatch(prev, event));
      onMatchRunning?.(event);
      onMatchUpdate?.(event);
    });

    socket.on("sparring_score", (payload) => {
      const event = handleMatchEvent("sparring_score", payload);
      mergeLiveScore(event);
      setMatchRunning((prev) => mergeRunningMatch(prev, event));
      onMatchUpdate?.(event);
    });

    socket.on("sparring_round_score", (payload) => {
      const event = handleMatchEvent("sparring_round_score", payload);
      mergeLiveScore(event);
      setMatchRunning((prev) => mergeRunningMatch(prev, event));
      onMatchUpdate?.(event);
    });

    socket.on("sparring_round", (payload) => {
      const event = handleMatchEvent("sparring_round", payload);
      mergeRoundState(event);
      onMatchUpdate?.(event);
    });

    socket.on("sparring_round_time", (payload) => {
      const event = handleMatchEvent("sparring_round_time", payload);
      mergeRoundState(event);
      onMatchUpdate?.(event);
    });

    socket.on("sparring_start", (payload) => {
      const event = handleMatchEvent("sparring_start", payload);
      setMatchRunning((prev) => mergeRunningMatch(prev, event));
      onMatchUpdate?.(event);
    });

    socket.on("sparring_end", (payload) => {
      const event = handleMatchEvent("sparring_end", payload);
      mergeLiveScore(event);
      mergeRoundState(event);
      setMatchRunning((prev) => mergeRunningMatch(prev, event));
      onMatchUpdate?.(event);
    });

    socket.on("sparring_end_update", (payload) => {
      const event = handleMatchEvent("sparring_end_update", payload);
      onMatchUpdate?.(event);
    });

    socketRef.current = socket;
    syncRunningMatches();
    pollingRef.current = window.setInterval(syncRunningMatches, FALLBACK_SYNC_MS);
  }, [
    clearPolling,
    contentType,
    examNanoid,
    mergeLiveScore,
    mergeRoundState,
    onMatchRunning,
    onMatchUpdate,
    role,
    scope,
    syncRunningMatches,
    yard,
  ]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    clearPolling();
    activeMatchIdRef.current = null;
    setIsConnected(false);
    setMatchRunning(null);
    setLiveScoresByMatchId({});
    setLiveRoundsByMatchId({});
    setLastSparringEvent(null);
  }, [clearPolling]);

  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      clearPolling();
    };
  }, [clearPolling]);

  const runningMatches = useMemo(
    () => matchRunning?.sparrings || [],
    [matchRunning],
  );

  return {
    isConnected,
    matchRunning,
    runningMatches,
    liveScoresByMatchId,
    liveRoundsByMatchId,
    lastSparringEvent,
    connect,
    disconnect,
  };
};

export default useSocketIO;
