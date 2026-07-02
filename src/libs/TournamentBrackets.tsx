import React from "react";
import MatchBracket from "./MatchBracket";

const TournamentBrackets: React.FC = () => {
  const params = React.useMemo(() => new URLSearchParams(window.location.search), []);
  const token = params.get("token") || "";
  const examId = params.get("exam_id") || "";
  const contentId = params.get("content_id") || "";
  const focusMatchId = params.get("focus_match_id") || "";
  const focusMatchStatus = params.get("focus_match_status") || "";

  if (!examId || !contentId) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-700">
            Thiếu tham số trận đấu
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Cần `exam_id` và `content_id` trên query string.
          </div>
        </div>
      </div>
    );
  }

  return (
    <MatchBracket
      examNanoid={examId}
      sparringContentId={contentId}
      token={token}
      focusMatchId={focusMatchId}
      focusMatchStatus={focusMatchStatus}
    />
  );
};

export default TournamentBrackets;
