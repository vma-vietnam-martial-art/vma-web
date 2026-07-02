import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
} from "react";
import {
  SingleEliminationBracket,
  createTheme,
  type MatchComponentProps,
} from "@g-loot/react-tournament-brackets";
import { TOOL_AUTO, UncontrolledReactSVGPanZoom } from "react-svg-pan-zoom";
import MatchDetails from "./MatchDetails";
import { convertMatchTreeToBracket } from "./bracketConverter";
import type { MatchNode, Team } from "./interfaces";
import { getMatchByContentId } from "./services";
import useSocketIO, { type SparringSocketEvent } from "./useSocketIO";

const BRACKET_THEME = createTheme({
  fontFamily: '"Be Vietnam Pro", "Inter", "Segoe UI", sans-serif',
  roundHeaders: {
    background: "#1e293b",
  },
  matchBackground: {
    wonColor: "#ffffff",
    lostColor: "#ffffff",
  },
  border: {
    color: "#dbe7f5",
    highlightedColor: "#8b5cf6",
  },
  textColor: {
    highlighted: "#0f172a",
    main: "#334155",
    dark: "#64748b",
    disabled: "#94a3b8",
  },
  score: {
    text: {
      highlightedWonColor: "#0f172a",
      highlightedLostColor: "#0f172a",
    },
    background: {
      wonColor: "#eff6ff",
      lostColor: "#eff6ff",
    },
  },
  canvasBackground: "#f8fafc",
});

interface MatchBracketProps {
  examNanoid: string;
  sparringContentId: string;
  token?: string;
  focusMatchId?: string;
  focusMatchStatus?: string;
}

interface ViewportState {
  width: number;
  height: number;
  isCompact: boolean;
}

interface BracketResponsiveStyle {
  matchWidth: number;
  boxHeight: number;
  canvasPadding: number;
  spaceBetweenColumns: number;
  spaceBetweenRows: number;
  roundHeaderHeight: number;
  roundHeaderMarginBottom: number;
  roundHeaderFontSize: number;
  roundSeparatorWidth: number;
  connectorSeparation: number;
  horizontalOffset: number;
}

const getViewportState = (): ViewportState => {
  if (typeof window === "undefined") {
    return {
      width: 1280,
      height: 800,
      isCompact: false,
    };
  }

  return {
    width: window.innerWidth,
    height: window.innerHeight,
    isCompact: window.innerWidth < 768,
  };
};

const getResponsiveBracketStyle = (viewportWidth: number): BracketResponsiveStyle => {
  if (viewportWidth <= 360) {
    return {
      matchWidth: 146,
      boxHeight: 126,
      canvasPadding: 10,
      spaceBetweenColumns: 18,
      spaceBetweenRows: 12,
      roundHeaderHeight: 24,
      roundHeaderMarginBottom: 8,
      roundHeaderFontSize: 9,
      roundSeparatorWidth: 12,
      connectorSeparation: -8,
      horizontalOffset: 6,
    };
  }

  if (viewportWidth <= 390) {
    return {
      matchWidth: 156,
      boxHeight: 132,
      canvasPadding: 10,
      spaceBetweenColumns: 20,
      spaceBetweenRows: 14,
      roundHeaderHeight: 26,
      roundHeaderMarginBottom: 8,
      roundHeaderFontSize: 9.5,
      roundSeparatorWidth: 12,
      connectorSeparation: -9,
      horizontalOffset: 6,
    };
  }

  if (viewportWidth <= 430) {
    return {
      matchWidth: 168,
      boxHeight: 140,
      canvasPadding: 12,
      spaceBetweenColumns: 22,
      spaceBetweenRows: 16,
      roundHeaderHeight: 28,
      roundHeaderMarginBottom: 10,
      roundHeaderFontSize: 10,
      roundSeparatorWidth: 14,
      connectorSeparation: -10,
      horizontalOffset: 7,
    };
  }

  if (viewportWidth < 768) {
    return {
      matchWidth: 182,
      boxHeight: 152,
      canvasPadding: 12,
      spaceBetweenColumns: 24,
      spaceBetweenRows: 18,
      roundHeaderHeight: 30,
      roundHeaderMarginBottom: 10,
      roundHeaderFontSize: 11,
      roundSeparatorWidth: 16,
      connectorSeparation: -11,
      horizontalOffset: 8,
    };
  }

  return {
    matchWidth: 260,
    boxHeight: 214,
    canvasPadding: 22,
    spaceBetweenColumns: 68,
    spaceBetweenRows: 34,
    roundHeaderHeight: 38,
    roundHeaderMarginBottom: 16,
    roundHeaderFontSize: 14,
    roundSeparatorWidth: 28,
    connectorSeparation: -18,
    horizontalOffset: 14,
  };
};

const findMatchNode = (match: MatchNode | null, targetMatchId: number): MatchNode | null => {
  if (!match) {
    return null;
  }

  if (match.id === targetMatchId) {
    return match;
  }

  for (const child of match.childs || []) {
    const found = findMatchNode(child, targetMatchId);
    if (found) {
      return found;
    }
  }

  return null;
};

const normalizeTeam = (team: Team | null | undefined): Team | null => {
  if (!team) {
    return null;
  }

  const fallbackName =
    typeof (team as Team & { name?: string }).name === "string"
      ? (team as Team & { name?: string }).name
      : "";

  return {
    ...team,
    team_name: team.team_name || fallbackName || "",
    team_avatar: team.team_avatar ?? null,
  };
};

const flattenIncomingMatches = (matches: MatchNode[]): MatchNode[] => {
  const flattened: MatchNode[] = [];

  const visit = (match: MatchNode) => {
    flattened.push(match);
    (match.childs || []).forEach(visit);
  };

  matches.forEach(visit);
  return flattened;
};

const normalizeMatchNode = (match: MatchNode): MatchNode => ({
  ...match,
  red: normalizeTeam(match.red),
  blue: normalizeTeam(match.blue),
  childs: [],
});

const buildMatchTreeFromList = (matches: MatchNode[]): MatchNode | null => {
  if (matches.length === 0) {
    return null;
  }

  const normalizedMatches = flattenIncomingMatches(matches);
  const matchMap = new Map<number, MatchNode>();

  normalizedMatches.forEach((match) => {
    matchMap.set(match.id, normalizeMatchNode(match));
  });

  const roots: MatchNode[] = [];

  matchMap.forEach((match) => {
    if (match.parent_node != null) {
      const parent = matchMap.get(match.parent_node);
      if (parent) {
        parent.childs.push(match);
        return;
      }
    }

    roots.push(match);
  });

  const sortNode = (node: MatchNode) => {
    node.childs.sort((a, b) => {
      if (a.level !== b.level) {
        return b.level - a.level;
      }
      if (a.level_order !== b.level_order) {
        return a.level_order - b.level_order;
      }
      return a.match_order - b.match_order;
    });

    node.childs.forEach(sortNode);
  };

  roots.forEach(sortNode);
  roots.sort((a, b) => {
    if (a.level !== b.level) {
      return a.level - b.level;
    }
    if (a.level_order !== b.level_order) {
      return a.level_order - b.level_order;
    }
    return a.match_order - b.match_order;
  });

  return roots[0] ?? null;
};

const getStatusLabel = (status?: string) => {
  if (status === "running") {
    return "Đang đấu";
  }
  if (status === "finish") {
    return "Hoàn tất";
  }
  if (status === "new") {
    return "Sắp đấu";
  }
  return "Chưa rõ";
};

const getTeamMarker = (teamName?: string | null) => {
  if (!teamName) {
    return "?";
  }

  const trimmed = teamName.trim();
  return trimmed ? trimmed[0].toUpperCase() : "?";
};

const BracketViewer = ({
  children,
  width,
  height,
  scaleFactor,
  showMiniMap,
}: {
  children: ReactElement;
  bracketWidth: number;
  bracketHeight: number;
  width: number;
  height: number;
  scaleFactor: number;
  showMiniMap: boolean;
}) => {
  return (
    <UncontrolledReactSVGPanZoom
      width={width}
      height={height}
      background="#f8fafc"
      SVGBackground="#f8fafc"
      scaleFactor={scaleFactor}
      detectAutoPan={false}
      defaultTool={TOOL_AUTO}
      miniatureProps={{
        position: showMiniMap ? "right" : "none",
        width: 88,
        height: 120,
      }}
      toolbarProps={{
        position: "none",
      }}
    >
      {children}
    </UncontrolledReactSVGPanZoom>
  );
};

const BracketMatchCard = ({
  match,
  topParty,
  bottomParty,
  onMatchClick,
  computedStyles,
}: MatchComponentProps) => {
  const bracketMatch = match as MatchComponentProps["match"] & {
    displayName?: string;
    matchOrder?: number;
    matchStatus?: string;
    runningYard?: string | null;
  };
  const isRunning = bracketMatch.matchStatus === "running";
  const topName = topParty?.name?.trim() || "Chờ đội xanh";
  const bottomName = bottomParty?.name?.trim() || "Chờ đội đỏ";
  const topScore = topParty?.resultText || "0";
  const bottomScore = bottomParty?.resultText || "0";
  const cardWidth = computedStyles?.width ?? 260;
  const isMobileCard = cardWidth < 190;
  const outerRadius = isMobileCard ? 16 : 24;
  const innerRadius = isMobileCard ? 14 : 22;
  const outerPadding = isMobileCard ? 2 : 4;
  const headerPadding = isMobileCard ? "7px 10px" : "12px 16px";
  const bodyPadding = isMobileCard ? 10 : 16;
  const teamBadgeSize = isMobileCard ? 28 : 44;
  const headerTitleSize = isMobileCard ? 9 : 14;
  const statusFontSize = isMobileCard ? 8 : 11;
  const teamNameSize = isMobileCard ? 11 : 21;
  const teamMetaSize = isMobileCard ? 8 : 12;
  const scoreSize = isMobileCard ? 12 : 22;
  const footerSize = isMobileCard ? 8 : 12;
  const rowGap = isMobileCard ? 7 : 12;
  const borderGapTop = isMobileCard ? 8 : 14;
  const nameMaxWidth = isMobileCard ? 78 : 150;

  const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onMatchClick?.({
      match,
      topWon: Boolean(topParty?.isWinner),
      bottomWon: Boolean(bottomParty?.isWinner),
      event: event as unknown as ReactMouseEvent<HTMLAnchorElement, MouseEvent>,
    });
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        borderRadius: outerRadius,
        padding: outerPadding,
        background: isRunning
          ? "linear-gradient(180deg, rgba(251,191,36,0.25) 0%, rgba(255,255,255,0) 100%)"
          : "linear-gradient(180deg, rgba(59,130,246,0.12) 0%, rgba(255,255,255,0) 100%)",
        boxSizing: "border-box",
      }}
    >
      <button
        type="button"
        onClick={handleClick}
        onMouseDown={(event) => event.stopPropagation()}
        onTouchStart={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          height: "100%",
          border: isRunning ? "2px solid #f59e0b" : "1px solid #dbe7f5",
          borderRadius: innerRadius,
          background: "#ffffff",
          overflow: "hidden",
          boxShadow: isMobileCard
            ? "0 10px 20px rgba(37, 99, 235, 0.08)"
            : "0 18px 34px rgba(37, 99, 235, 0.10)",
          padding: 0,
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          textAlign: "left",
          fontFamily: '"Be Vietnam Pro", "Inter", "Segoe UI", sans-serif',
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: isMobileCard ? 6 : 12,
            padding: headerPadding,
            background: "linear-gradient(90deg, #3b82f6 0%, #1d4ed8 100%)",
            color: "#ffffff",
          }}
        >
          <div style={{ fontSize: headerTitleSize, fontWeight: 800, letterSpacing: "0.12em" }}>
            TRẬN {bracketMatch.matchOrder}
          </div>
          <div
            style={{
              borderRadius: 999,
              background: isRunning ? "rgba(255,255,255,0.18)" : "rgba(191,219,254,0.24)",
              padding: isMobileCard ? "3px 7px" : "4px 10px",
              fontSize: statusFontSize,
              fontWeight: 700,
              lineHeight: 1.1,
            }}
          >
            {getStatusLabel(bracketMatch.matchStatus)}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: bodyPadding,
            color: "#0f172a",
          }}
        >
          <div style={{ display: "grid", gap: rowGap }}>
            {[
              { name: topName, score: topScore, color: "#2563eb" },
              { name: bottomName, score: bottomScore, color: "#ef4444" },
            ].map((party, index) => (
              <div
                key={`${party.name}-${index}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: `${teamBadgeSize}px minmax(0, 1fr) auto`,
                  alignItems: "center",
                  gap: isMobileCard ? 7 : 12,
                }}
              >
                <div
                  style={{
                    width: teamBadgeSize,
                    height: teamBadgeSize,
                    borderRadius: 999,
                    background: party.color,
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: isMobileCard ? 12 : 20,
                    flexShrink: 0,
                  }}
                >
                  {getTeamMarker(party.name)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: teamNameSize,
                      lineHeight: isMobileCard ? 1.2 : 1.1,
                      fontWeight: 700,
                      color: "#1e293b",
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                      display: "-webkit-box",
                      WebkitLineClamp: isMobileCard ? 2 : 1,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: nameMaxWidth,
                      minHeight: isMobileCard ? 26 : undefined,
                    }}
                  >
                    {party.name}
                  </div>
                  <div style={{ marginTop: isMobileCard ? 1 : 4, fontSize: teamMetaSize, color: "#64748b" }}>
                    {index === 0 ? "Đội xanh" : "Đội đỏ"}
                  </div>
                </div>
                <div style={{ fontSize: scoreSize, fontWeight: 800, color: "#0f172a", lineHeight: 1 }}>
                  {party.score}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: borderGapTop,
              paddingTop: isMobileCard ? 7 : 12,
              borderTop: "1px solid #e2e8f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: isMobileCard ? 6 : 12,
            }}
          >
            <div style={{ fontSize: footerSize, color: "#64748b", minWidth: 0 }}>
              {bracketMatch.runningYard ? `Sân ${bracketMatch.runningYard}` : "Chưa gán sân"}
            </div>
            <div
              style={{
                fontSize: footerSize,
                fontWeight: 700,
                color: "#334155",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: isMobileCard ? 72 : 120,
              }}
            >
              {bracketMatch.displayName}
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};

const MatchBracket = ({
  examNanoid,
  sparringContentId,
  token = "",
  focusMatchId = "",
}: MatchBracketProps) => {
  const [matchNodes, setMatchNodes] = useState<MatchNode[]>([]);
  const [isLoadingMatch, setIsLoadingMatch] = useState(true);
  const [selectedMatchId, setSelectedMatchId] = useState<string>("");
  const [isMatchDetailsOpen, setIsMatchDetailsOpen] = useState(false);
  const [viewport, setViewport] = useState<ViewportState>(() => getViewportState());
  const [showMiniMap, setShowMiniMap] = useState(false);
  const normalizedFocusMatchId = Number(focusMatchId);

  const fetchMatchTree = useCallback(async () => {
    try {
      setIsLoadingMatch(true);
      const data = await getMatchByContentId(examNanoid, sparringContentId, token);
      setMatchNodes(data);
    } catch (error) {
      console.error("Error fetching match data:", error);
      setMatchNodes([]);
    } finally {
      setIsLoadingMatch(false);
    }
  }, [examNanoid, sparringContentId, token]);

  const handleSocketMatchUpdate = useCallback(() => {
    void fetchMatchTree();
  }, [fetchMatchTree]);

  const {
    runningMatches,
    liveScoresByMatchId,
    liveRoundsByMatchId,
    lastSparringEvent,
    connect,
    disconnect,
  } = useSocketIO({
    examNanoid,
    contentType: "sparring",
    role: "viewer",
    scope: "exam",
    onMatchUpdate: handleSocketMatchUpdate,
  });

  useEffect(() => {
    const handleResize = () => {
      setViewport(getViewportState());
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (examNanoid && sparringContentId) {
      connect();
      void fetchMatchTree();
    }
    return () => disconnect();
  }, [connect, disconnect, examNanoid, fetchMatchTree, sparringContentId]);

  const matchTree = useMemo(() => buildMatchTreeFromList(matchNodes), [matchNodes]);

  useEffect(() => {
    if (!matchTree || !Number.isFinite(normalizedFocusMatchId)) {
      return;
    }

    const focusedMatch = findMatchNode(matchTree, normalizedFocusMatchId);
    if (focusedMatch) {
      setSelectedMatchId(String(normalizedFocusMatchId));
      setIsMatchDetailsOpen(true);
    }
  }, [matchTree, normalizedFocusMatchId]);

  const runningMatchIds = useMemo(
    () =>
      runningMatches
        .filter((item) => item.sparring_content_id === Number(sparringContentId))
        .map((item) => item.id),
    [runningMatches, sparringContentId],
  );

  const runningMatchIdSet = useMemo(() => new Set(runningMatchIds), [runningMatchIds]);

  const selectedLiveScore = selectedMatchId
    ? liveScoresByMatchId[Number(selectedMatchId)]
    : undefined;
  const selectedLiveRound = selectedMatchId
    ? liveRoundsByMatchId[Number(selectedMatchId)]
    : undefined;
  const selectedRunningMatch = selectedMatchId
    ? runningMatches.find((item) => item.id === Number(selectedMatchId))
    : undefined;

  const bracketMatches = useMemo(() => {
    return convertMatchTreeToBracket(matchTree).map((match) => {
      const liveScore = liveScoresByMatchId[match.matchNodeId];
      const isRunning = runningMatchIdSet.has(match.matchNodeId);

      return {
        ...match,
        matchStatus: isRunning ? "running" : match.matchStatus,
        state: isRunning ? "SCORE_DONE" : match.state,
        participants: match.participants.map((participant) => {
          const score =
            participant.teamColor === "blue"
              ? liveScore?.blueScore ?? participant.score
              : liveScore?.redScore ?? participant.score;

          return {
            ...participant,
            resultText: participant.name ? String(score) : "",
            score,
          };
        }),
      };
    });
  }, [liveScoresByMatchId, matchTree, runningMatchIdSet]);

  const responsiveStyle = useMemo(
    () => getResponsiveBracketStyle(viewport.width),
    [viewport.width],
  );

  const viewerWidth = viewport.isCompact
    ? Math.max(viewport.width - 8, 280)
    : Math.max(Math.min(viewport.width - 64, 1320), 900);
  const viewerHeight = viewport.isCompact
    ? Math.max(Math.min(viewport.height - 210, 420), 280)
    : Math.max(Math.min(viewport.height - 180, 780), 560);

  if (isLoadingMatch) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg text-gray-500">Đang tải dữ liệu sơ đồ thi đấu...</div>
      </div>
    );
  }

  if (!matchTree) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-lg text-gray-500">Không có dữ liệu trận đấu</div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.08),_transparent_32%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_100%)]">
      <div className="mx-auto max-w-[1560px] px-1.5 pb-3 pt-2 sm:px-4 sm:pb-6 sm:pt-4 lg:px-6">
        <div className="rounded-[24px] border border-white/80 bg-white/80 p-1.5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:rounded-[32px] sm:p-4">
          <div className="flex flex-col gap-2 rounded-[20px] border border-slate-200/80 bg-white px-1.5 py-1.5 shadow-sm sm:rounded-[26px] sm:px-5 sm:py-4">
            <div className="flex items-center justify-end px-2 pt-2 sm:px-0 sm:pt-0">
              <button
                type="button"
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-800"
                onClick={() => setShowMiniMap((current) => !current)}
              >
                {showMiniMap ? "Ẩn minimap" : "Hiện minimap"}
              </button>
            </div>

            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="overflow-auto p-0.5 sm:p-3">
                <SingleEliminationBracket
                  matches={bracketMatches}
                  matchComponent={BracketMatchCard}
                  onMatchClick={({ match }: { match: { id: number | string; matchNodeId?: number | string } }) => {
                    const matchId = String(
                      match.matchNodeId ?? match.id,
                    );
                    setSelectedMatchId(matchId);
                    setIsMatchDetailsOpen(true);
                  }}
                  options={{
                    style: {
                      width: responsiveStyle.matchWidth,
                      boxHeight: responsiveStyle.boxHeight,
                      canvasPadding: responsiveStyle.canvasPadding,
                      spaceBetweenColumns: responsiveStyle.spaceBetweenColumns,
                      spaceBetweenRows: responsiveStyle.spaceBetweenRows,
                      roundHeader: {
                        isShown: true,
                        height: responsiveStyle.roundHeaderHeight,
                        marginBottom: responsiveStyle.roundHeaderMarginBottom,
                        fontSize: responsiveStyle.roundHeaderFontSize,
                        fontColor: "#ffffff",
                        backgroundColor: "#1e293b",
                        fontFamily: '"Be Vietnam Pro", "Inter", "Segoe UI", sans-serif',
                      },
                      connectorColor: "#a8b6cb",
                      connectorColorHighlight: "#6366f1",
                      roundSeparatorWidth: responsiveStyle.roundSeparatorWidth,
                      lineInfo: {
                        separation: responsiveStyle.connectorSeparation,
                        homeVisitorSpread: 0.52,
                      },
                      horizontalOffset: responsiveStyle.horizontalOffset,
                    },
                  }}
                  theme={BRACKET_THEME}
                  svgWrapper={({ children, ...props }: {
                    bracketWidth: number;
                    bracketHeight: number;
                    startAt: number[];
                    children: ReactElement;
                  }) => (
                    <BracketViewer
                      width={viewerWidth}
                      height={viewerHeight}
                      scaleFactor={1.1}
                      showMiniMap={showMiniMap}
                      {...props}
                    >
                      {children}
                    </BracketViewer>
                  )}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <MatchDetails
        matchId={selectedMatchId}
        open={isMatchDetailsOpen}
        onClose={() => setIsMatchDetailsOpen(false)}
        token={token}
        examId={examNanoid}
        contentId={sparringContentId}
        liveScore={selectedLiveScore}
        liveRound={selectedLiveRound}
        runningMatch={selectedRunningMatch}
        lastSparringEvent={lastSparringEvent as SparringSocketEvent | undefined}
      />
    </div>
  );
};

export default MatchBracket;
