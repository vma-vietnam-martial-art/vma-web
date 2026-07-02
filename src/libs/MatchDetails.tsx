import { useEffect } from "react";
import { useQuery } from "react-query";
import { Drawer } from "vaul";
import defaultAvatar from "../assets/avatar.svg";
import type { MatchDetail } from "./interfaces";
import { getMatchDetail } from "./services";
import type {
  LiveRoundState,
  LiveScoreState,
  RunningMatchItem,
  SparringSocketEvent,
} from "./useSocketIO";

type Props = {
  matchId: string;
  open: boolean;
  onClose: () => void;
  token: string;
  examId: string;
  contentId: string;
  liveScore?: LiveScoreState;
  liveRound?: LiveRoundState;
  runningMatch?: RunningMatchItem;
  lastSparringEvent?: SparringSocketEvent;
};

const getStatusLabel = (status?: string) => {
  if (status === "running") {
    return "Đang diễn ra";
  }
  if (status === "finish") {
    return "Đã kết thúc";
  }
  if (status === "new") {
    return "Sắp thi đấu";
  }
  return "Chưa xác định";
};

const getStatusClasses = (status?: string) => {
  if (status === "running") {
    return "bg-amber-100 text-amber-700";
  }
  if (status === "finish") {
    return "bg-emerald-100 text-emerald-700";
  }
  if (status === "new") {
    return "bg-sky-100 text-sky-700";
  }
  return "bg-slate-100 text-slate-700";
};

const getRoundLabel = (level?: number) => {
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

const TeamCard = ({
  title,
  colorClass,
  team,
}: {
  title: string;
  colorClass: string;
  team: MatchDetail["team_red"] | MatchDetail["team_blue"];
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div
        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colorClass}`}
      >
        {title}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <img
          src={team?.student_members?.[0]?.avatar || defaultAvatar}
          alt=""
          className="h-14 w-14 rounded-full bg-white p-2 ring-1 ring-slate-200"
        />
        <div className="min-w-0">
          <div className="truncate text-base font-semibold text-slate-900">
            {team?.team_name || "Chờ đội"}
          </div>
          <div className="truncate text-sm text-slate-500">
            {team?.student_members?.[0]?.name || "Chưa có vận động viên"}
          </div>
        </div>
      </div>

      {team?.student_members?.length ? (
        <div className="mt-3 space-y-2">
          {team.student_members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200"
            >
              <span className="truncate text-slate-700">{member.name}</span>
              <span className="ml-3 text-xs text-slate-400">
                {member.current_level != null
                  ? `Đai ${member.current_level}`
                  : ""}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

const MatchDetails = ({
  matchId,
  open,
  onClose,
  token,
  examId,
  contentId,
  liveScore,
  liveRound,
  runningMatch,
  lastSparringEvent,
}: Props) => {
  const {
    data: matchDetail,
    isLoading,
    refetch,
  } = useQuery<MatchDetail | null>(
    ["getMatchDetail", examId, contentId, matchId],
    async () => getMatchDetail(examId, contentId, matchId, token),
    {
      enabled: open && !!matchId,
      refetchOnWindowFocus: false,
    },
  );

  useEffect(() => {
    if (!open || !matchId || !lastSparringEvent?.matchId) {
      return;
    }

    if (Number(matchId) !== lastSparringEvent.matchId) {
      return;
    }

    if (
      lastSparringEvent.eventType === "sparring_score" ||
      lastSparringEvent.eventType === "sparring_round_score" ||
      lastSparringEvent.eventType === "sparring_round" ||
      lastSparringEvent.eventType === "sparring_round_time" ||
      lastSparringEvent.eventType === "sparring_start" ||
      lastSparringEvent.eventType === "sparring_end" ||
      lastSparringEvent.eventType === "sparring_end_update"
    ) {
      void refetch();
    }
  }, [lastSparringEvent, matchId, open, refetch]);

  const status = runningMatch?.match_status || matchDetail?.match_status;
  const roundNumber = liveRound?.roundNumber ?? liveScore?.roundNumber;
  const redScore =
    liveScore?.redScore ??
    matchDetail?.total_red_score ??
    runningMatch?.total_red_score ??
    0;
  const blueScore =
    liveScore?.blueScore ??
    matchDetail?.total_blue_score ??
    runningMatch?.total_blue_score ??
    0;
  const roundStatus = liveRound?.roundStatus;
  const liveClock = liveRound?.timeCounter;
  const liveSubClock = liveRound?.subTime;
  const winnerId =
    typeof matchDetail?.team_winner === "number"
      ? matchDetail.team_winner
      : matchDetail?.team_winner?.id;

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 mt-24 h-[82vh] rounded-t-[28px] bg-slate-100 outline-none">
          <div className="h-full rounded-t-[28px] bg-white">
            <div
              aria-hidden
              className="mx-auto mb-6 mt-3 h-1.5 w-14 rounded-full bg-slate-300"
            />

            {isLoading ? (
              <div className="flex h-full items-center justify-center text-slate-500">
                Đang tải chi tiết trận đấu...
              </div>
            ) : !matchDetail ? (
              <div className="flex h-full items-center justify-center text-slate-500">
                Không tải được chi tiết trận đấu
              </div>
            ) : (
              <div className="mx-auto h-[calc(82vh-32px)] max-w-3xl overflow-auto px-5 pb-8">
                <Drawer.Title className="text-center text-2xl font-semibold text-slate-900">
                  {matchDetail.match_name || `Trận ${matchDetail.match_order}`}
                </Drawer.Title>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(status)}`}
                  >
                    {getStatusLabel(status)}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    Trận #{matchDetail.match_order}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    Sân{" "}
                    {runningMatch?.running_yard ||
                      matchDetail.running_yard ||
                      "?"}
                  </span>
                  {typeof roundNumber === "number" && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      Round {roundNumber}
                    </span>
                  )}
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {getRoundLabel(matchDetail.level)}
                  </span>
                </div>

                <div className="mt-6 rounded-3xl bg-slate-950 px-5 py-4 text-white shadow-lg">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase tracking-[0.24em] text-slate-400">
                        Tỷ số tổng realtime
                      </div>
                      <div className="mt-1 text-sm text-slate-300">
                        {roundStatus ? `Trạng thái: ${roundStatus}` : "Đồng bộ từ hệ thống"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-semibold">
                        <span className="text-blue-400">{blueScore}</span>
                        <span className="px-2 text-slate-500">-</span>
                        <span className="text-rose-400">{redScore}</span>
                      </div>
                      {liveClock ? (
                        <div className="mt-1 text-sm text-slate-300">
                          {liveClock}
                          {liveSubClock ? ` • ${liveSubClock}` : ""}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <TeamCard
                    title="Đội Xanh"
                    colorClass="bg-sky-100 text-sky-700"
                    team={matchDetail.team_blue}
                  />
                  <TeamCard
                    title="Đội Đỏ"
                    colorClass="bg-rose-100 text-rose-700"
                    team={matchDetail.team_red}
                  />
                </div>

                {matchDetail.rounds?.length ? (
                  <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                    <div className="text-base font-semibold text-slate-900">
                      Kết quả từng hiệp ({matchDetail.rounds.length} hiệp)
                    </div>
                    <div className="mt-3 space-y-4">
                      {matchDetail.rounds.map((round) => (
                        <div
                          key={round.id}
                          className="rounded-2xl bg-white px-4 py-4 ring-1 ring-slate-200"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="text-base font-semibold text-slate-800">
                              HIỆP {round.round_number}
                            </div>
                            <div className="text-sm text-slate-400">
                              {round.current_time || "--:--"}
                            </div>
                          </div>

                          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                            <div>
                              <div className="text-4xl font-semibold text-blue-600">
                                {round.blue_score}
                              </div>
                              <div className="mt-1 text-sm text-slate-500">
                                Xanh
                              </div>
                            </div>
                            <div className="text-2xl font-semibold text-slate-300">
                              -
                            </div>
                            <div>
                              <div className="text-4xl font-semibold text-rose-600">
                                {round.red_score}
                              </div>
                              <div className="mt-1 text-sm text-slate-500">
                                Đỏ
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-600">
                            <div className="flex items-center justify-between gap-3">
                              <span>Lỗi (GAM)</span>
                              <span>
                                Xanh:{" "}
                                <strong className="text-blue-600">
                                  {round.blue_gam}
                                </strong>{" "}
                                • Đỏ:{" "}
                                <strong className="text-rose-600">
                                  {round.red_gam}
                                </strong>
                              </span>
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-3">
                              <div className="rounded-xl bg-slate-50 px-3 py-2">
                                <div className="text-xs font-semibold uppercase text-slate-400">
                                  Đầu
                                </div>
                                <div className="mt-1 font-semibold">
                                  <span className="text-blue-600">
                                    {round.blue_head}
                                  </span>
                                  <span className="px-1 text-slate-400">-</span>
                                  <span className="text-rose-600">
                                    {round.red_head}
                                  </span>
                                </div>
                              </div>
                              <div className="rounded-xl bg-slate-50 px-3 py-2">
                                <div className="text-xs font-semibold uppercase text-slate-400">
                                  Thân
                                </div>
                                <div className="mt-1 font-semibold">
                                  <span className="text-blue-600">
                                    {round.blue_trunk}
                                  </span>
                                  <span className="px-1 text-slate-400">-</span>
                                  <span className="text-rose-600">
                                    {round.red_trunk}
                                  </span>
                                </div>
                              </div>
                              <div className="rounded-xl bg-slate-50 px-3 py-2">
                                <div className="text-xs font-semibold uppercase text-slate-400">
                                  Đầu (kỹ thuật)
                                </div>
                                <div className="mt-1 font-semibold">
                                  <span className="text-blue-600">
                                    {round.blue_head_tech}
                                  </span>
                                  <span className="px-1 text-slate-400">-</span>
                                  <span className="text-rose-600">
                                    {round.red_head_tech}
                                  </span>
                                </div>
                              </div>
                              <div className="rounded-xl bg-slate-50 px-3 py-2">
                                <div className="text-xs font-semibold uppercase text-slate-400">
                                  Thân (kỹ thuật)
                                </div>
                                <div className="mt-1 font-semibold">
                                  <span className="text-blue-600">
                                    {round.blue_trunk_tech}
                                  </span>
                                  <span className="px-1 text-slate-400">-</span>
                                  <span className="text-rose-600">
                                    {round.red_trunk_tech}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-400">
                              <span>ID hiệp: #{round.id}</span>
                              <span>
                                Thắng hiệp:{" "}
                                {round.round_winner ===
                                matchDetail.team_blue?.id
                                  ? matchDetail.team_blue?.team_name
                                  : round.round_winner ===
                                      matchDetail.team_red?.id
                                    ? matchDetail.team_red?.team_name
                                    : "Chưa xác định"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                      Thông tin trận
                    </div>
                    <div className="mt-3 space-y-2 text-sm text-slate-700">
                      <div className="flex items-center justify-between gap-4">
                        <span>Mã trận</span>
                        <span className="font-semibold text-slate-900">
                          #{matchDetail.match_order}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Cấp vòng</span>
                        <span className="font-semibold text-slate-900">
                          {getRoundLabel(matchDetail.level)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Nhánh</span>
                        <span className="font-semibold text-slate-900">
                          {matchDetail.level_order}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Vị trí đỏ / xanh</span>
                        <span className="font-semibold text-slate-900">
                          {matchDetail.position_red ?? "?"} /{" "}
                          {matchDetail.position_blue ?? "?"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                      Kết quả
                    </div>
                    <div className="mt-3 space-y-2 text-sm text-slate-700">
                      <div className="flex items-center justify-between gap-4">
                        <span>Tổng điểm đỏ / xanh</span>
                        <span className="font-semibold text-slate-900">
                          {redScore} / {blueScore}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Đội thắng</span>
                        <span className="font-semibold text-slate-900">
                          {winnerId === matchDetail.team_red?.id
                            ? matchDetail.team_red?.team_name
                            : winnerId === matchDetail.team_blue?.id
                              ? matchDetail.team_blue?.team_name
                              : "Chưa xác định"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span>Nội dung</span>
                        <span className="font-semibold text-slate-900 text-right">
                          {matchDetail.sparring_content?.content_name ||
                            "Chưa rõ"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};

export default MatchDetails;
