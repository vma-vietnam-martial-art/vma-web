import type { MatchNode, Team } from "./interfaces";

export interface RTBParticipant {
  id: string;
  name?: string;
  isWinner: boolean;
  resultText: string;
  status: "PLAYED" | "NO_PARTY" | null;
  seed: number;
  teamColor: "blue" | "red";
  score: number;
  originalTeamId: number | null;
}

export interface RTBMatch {
  id: string;
  name: string;
  displayName: string;
  nextMatchId: string | null;
  tournamentRoundText: string;
  state: "NO_PARTY" | "SCORE_DONE" | "DONE";
  participants: RTBParticipant[];
  startTime: string;
  matchNodeId: number;
  matchOrder: number;
  matchStatus: string;
  runningYard: string | null;
  level: number;
  levelOrder: number;
  parentNode: number | null;
}

const MATCH_STATE = {
  new: "NO_PARTY",
  running: "SCORE_DONE",
  finish: "DONE",
  NEW: "NO_PARTY",
  RUNNING: "SCORE_DONE",
  FINISH: "DONE",
} as const;

const getRoundLabel = (level?: number): string => {
  if (level == null) {
    return "Chưa xác định";
  }
  if (level === 0) {
    return "Tranh hạng 3";
  }
  if (level === 1) {
    return "Chung kết";
  }
  if (level === 2) {
    return "Bán kết";
  }
  if (level === 3) {
    return "Tứ kết";
  }
  if (level === 4) {
    return "Vòng loại";
  }
  return `Vòng loại ${level - 3}`;
};

const toParticipant = (
  team: Team | null,
  slot: "blue" | "red",
  match: MatchNode,
): RTBParticipant => {
  const score = slot === "blue" ? match.total_blue_score ?? 0 : match.total_red_score ?? 0;
  const teamId = team?.id ?? null;

  return {
    id: teamId ? String(teamId) : `${match.id}-${slot}-pending`,
    name: team?.team_name,
    isWinner: teamId != null && match.team_winner === teamId,
    resultText: team ? String(score) : "",
    status: team ? "PLAYED" : "NO_PARTY",
    seed: slot === "blue" ? 1 : 2,
    teamColor: slot,
    score,
    originalTeamId: teamId,
  };
};

const flattenMatchTree = (node: MatchNode | null): MatchNode[] => {
  if (!node) {
    return [];
  }

  return [node, ...node.childs.flatMap((child) => flattenMatchTree(child))];
};

const getLevelOrder = (match: MatchNode, fallbackOrder: number) =>
  match.level_order && match.level_order > 0 ? match.level_order : fallbackOrder;

export const convertMatchTreeToBracket = (root: MatchNode | null): RTBMatch[] => {
  const matches = flattenMatchTree(root);

  return matches
    .sort((a, b) => {
      if (a.level !== b.level) {
        return b.level - a.level;
      }
      return getLevelOrder(a, a.match_order) - getLevelOrder(b, b.match_order);
    })
    .map((match, index) => {
      const levelOrder = getLevelOrder(match, index + 1);
      const participants = [
        toParticipant(match.blue, "blue", match),
        toParticipant(match.red, "red", match),
      ];

      return {
        id: String(match.id),
        name: `${String(levelOrder).padStart(3, "0")} - Trận ${match.match_order}`,
        displayName: match.match_name || `Trận ${match.match_order}`,
        nextMatchId: match.parent_node ? String(match.parent_node) : null,
        tournamentRoundText: getRoundLabel(match.level),
        state: MATCH_STATE[match.match_status as keyof typeof MATCH_STATE] || "NO_PARTY",
        participants,
        startTime: `Sân ${match.running_yard || "?"}`,
        matchNodeId: match.id,
        matchOrder: match.match_order,
        matchStatus: match.match_status,
        runningYard: match.running_yard || null,
        level: match.level,
        levelOrder,
        parentNode: match.parent_node,
      };
    });
};

export const findMatchById = (node: MatchNode, id: number): MatchNode | null => {
  if (node.id === id) {
    return node;
  }
  if (node.childs.length > 0) {
    for (const child of node.childs) {
      const found = findMatchById(child, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
};
