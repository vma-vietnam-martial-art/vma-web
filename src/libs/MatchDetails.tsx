import { useQuery } from "react-query";
import { Drawer } from "vaul";
import { getMatchDetail } from "./services";
import defaultAvatar from "../assets/avatar.svg";

type StudentMember = {
  id: number;
  student: string;
  current_level: number;
  is_rank: boolean;
  name: string;
  avatar: string | null;
  created_at: string;
  updated_at: string;
};

type Team = {
  id: number;
  coach_member: number;
  sparring_content: number;
  student_members: StudentMember[];
  team_name: string;
  position: number;
  is_win: boolean;
  created_at: string;
};

type Match = {
  id: number;
  match_name: string;
  match_status: string;
  match_order: number;
  level_order: number;
  team_blue: Team;
  team_red: Team;
  team_winner: Team | null;
  level: number;
  parent_node: number;
  position_blue: number;
  position_red: number;
  is_has_child: boolean;
};

type Props = {
  matchId: string;
  open: boolean;
  onClose: () => void;
  token: string;
  examId: string;
  contentId: string;
};

const MatchDetails = ({
  matchId,
  open,
  onClose,
  token,
  examId,
  contentId,
}: Props) => {
  const { data: matchDetail, isLoading: isLoadingGetMatchDetail } = useQuery<
    Array<Match>
  >(
    ["getMatchDetail", matchId],
    async () => {
      return await getMatchDetail(examId, contentId, matchId, token);
    },
    {
      enabled: !!token && !!matchId,
    }
  );

  const data = matchDetail?.[0];
  return (
    <Drawer.Root open={open} onOpenChange={onClose}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content className="bg-gray-100 flex flex-col rounded-t-[10px] mt-24 h-fit fixed bottom-0 left-0 right-0 outline-none">
          <div className="p-4 bg-white rounded-t-[10px] flex-1">
            {isLoadingGetMatchDetail ? (
              <div className="w-full h-full flex justify-center items-center">
                <svg
                  className="mr-3 -ml-1 size-6 animate-spin text-gray-500"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              </div>
            ) : (
              <div className="h-[480px]">
                <div
                  aria-hidden
                  className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-gray-300 mb-8
                  "
                />
                <div className="max-w-md mx-auto h-[460px] overflow-auto no-scrollbar">
                  <Drawer.Title className="font-semibold mb-4 text-gray-900 text-center">
                    {data?.match_name}
                  </Drawer.Title>

                  <div className="flex flex-col items-center gap-8">
                    <div className="flex flex-col items-center">
                      <img
                        src={
                          data?.team_blue?.student_members?.[0]?.avatar ||
                          defaultAvatar
                        }
                        alt=""
                        className="w-16 h-16 rounded-full bg-gray-100 p-2"
                      />
                      <div className="mt-2 font-semibold">
                        {data?.team_blue?.student_members?.[0]?.name}
                      </div>
                      <div>{data?.team_blue?.team_name}</div>
                    </div>
                    <div>VS</div>
                    <div className="flex flex-col items-center">
                      <img
                        src={
                          data?.team_red?.student_members?.[0]?.avatar ||
                          defaultAvatar
                        }
                        alt=""
                        className="w-16 h-16 rounded-full bg-gray-100 p-2"
                      />
                      <div className="mt-2 font-semibold text-nowrap">
                        {data?.team_red?.student_members?.[0]?.name}
                      </div>
                      <div>{data?.team_red?.team_name}</div>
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
