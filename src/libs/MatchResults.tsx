/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useEffect, useState } from "react";
import type { MatchResult } from "./interfaces";
import { getMatchResults } from "./services";
import useSocketIO from "./useSocketIO";

interface MatchResultsProps {
  examNanoid: string;
  sparringContentId: string;
  token?: string;
}

const ROUND_NAMES: Record<number, string> = {
  0: "Tranh hạng 3",
  1: "Chung kết",
  2: "Bán kết",
  3: "Tứ kết",
};

const getRoundName = (level: number): string => {
  if (level >= 4) return `Vòng loại ${level - 3}`;
  return ROUND_NAMES[level] || `Vòng ${level}`;
};

const MatchResults = ({ examNanoid, sparringContentId, token = "" }: MatchResultsProps) => {
  const [results, setResults] = useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getMatchResults(examNanoid, sparringContentId, token || "");
      setResults(data || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching match results:", err);
      setError("Không thể tải kết quả trận đấu");
    } finally {
      setIsLoading(false);
    }
  }, [examNanoid, sparringContentId, token]);

  const { connect, disconnect, lastSparringEvent } = useSocketIO({
    examNanoid,
    contentType: "sparring",
    role: "viewer",
    scope: "exam",
  });

  useEffect(() => {
    if (examNanoid && sparringContentId) {
      connect();
      fetchResults();
    }
    return () => disconnect();
  }, [connect, disconnect, examNanoid, fetchResults, sparringContentId]);

  useEffect(() => {
    if (!lastSparringEvent) return;
    if (lastSparringEvent.contentId !== Number(sparringContentId)) return;

    if (
      lastSparringEvent.eventType === "sparring_end" ||
      lastSparringEvent.eventType === "sparring_end_update" ||
      lastSparringEvent.eventType === "sparring_match_running"
    ) {
      fetchResults();
    }
  }, [fetchResults, lastSparringEvent, sparringContentId]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="text-gray-500">Đang tải kết quả...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center p-8">
        <div className="text-4xl mb-4">🏆</div>
        <div className="text-gray-500">Chưa có kết quả trận đấu nào</div>
      </div>
    );
  }

  // Group results by level
  const groupedResults = results.reduce((acc, match) => {
    const level = match.level;
    if (!acc[level]) {
      acc[level] = [];
    }
    acc[level].push(match);
    return acc;
  }, {} as Record<number, MatchResult[]>);

  const levels = Object.keys(groupedResults)
    .map(Number)
    .sort((a, b) => b - a); // Sort descending (final first)

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4 text-center">Kết Quả Thi Đấu</h2>

      {levels.map((level) => (
        <div key={level} className="mb-6">
          <h3 className="text-lg font-semibold text-center mb-3 bg-gray-100 py-2 rounded">
            {getRoundName(level)}
          </h3>

          <div className="space-y-2">
            {groupedResults[level].map((match) => {
              const isRedWinner = match.red?.is_win === true || match.team_winner === match.red?.id;
              const isBlueWinner = match.blue?.is_win === true || match.team_winner === match.blue?.id;

              return (
                <div
                  key={match.id}
                  className="bg-white rounded-lg shadow p-3"
                >
                  {/* Round name */}
                  <div className="text-xs text-center text-gray-500 mb-2">
                    {match.round_name || getRoundName(match.level)}
                  </div>

                  {/* Teams with scores */}
                  <div className="flex items-center justify-between">
                    {/* Red Team */}
                    <div
                      className={`flex-1 p-2 rounded ${
                        isRedWinner
                          ? "bg-red-50 border-2 border-red-400"
                          : "bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          Đ
                        </span>
                        <span className="font-medium text-red-800 truncate">
                          {match.red?.team_name || "Chờ đội"}
                        </span>
                        {isRedWinner && (
                          <span className="text-green-500">✓</span>
                        )}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="px-3 flex items-center gap-1">
                      <span className="text-lg font-bold text-red-600">{match.total_red_score ?? 0}</span>
                      <span className="text-gray-400 font-bold text-sm">-</span>
                      <span className="text-lg font-bold text-blue-600">{match.total_blue_score ?? 0}</span>
                    </div>

                    {/* Blue Team */}
                    <div
                      className={`flex-1 p-2 rounded ${
                        isBlueWinner
                          ? "bg-blue-50 border-2 border-blue-400"
                          : "bg-gray-50"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                          X
                        </span>
                        <span className="font-medium text-blue-800 truncate">
                          {match.blue?.team_name || "Chờ đội"}
                        </span>
                        {isBlueWinner && (
                          <span className="text-green-500">✓</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MatchResults;
