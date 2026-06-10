/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { useQuery } from "react-query";
import D3Tree from "../D3Tree";
import MatchDetails from "./MatchDetails";
import { getMatchByContentId } from "./services";

type Team = {
  id: number;
  coach_member_id: number;
  team_name: string;
  team_avatar: string | null;
  is_win: boolean;
};

type MatchNode = {
  id: number;
  match_status: "new" | string; // Expand if there are other statuses
  match_order: number;
  level_order: number;
  level: number;
  parent_node: number | null;
  team_winner: number | null;
  position_blue: number | null;
  position_red: number | null;
  is_has_child: boolean;
  red: Team | null;
  blue: Team | null;
  childs: MatchNode[];
};

export type TreeNode = {
  name: string;
  attributes?: {
    isWin?: boolean;
    isBlue?: boolean;
    isRed?: boolean;
    matchId?: number;
    matchOrder?: number;
  };
  children: TreeNode[];
};

const calculateTreeWidth = (
  treeData: TreeNode,
  nodeWidth = 320,
  nodeSpacing = 60,
) => {
  const getMaxWidth = (node: any) => {
    if (!node?.children || node?.children.length === 0) {
      return 1;
    }

    return node?.children.reduce(
      (sum: any, child: any) => sum + getMaxWidth(child),
      0,
    );
  };

  const width = getMaxWidth(treeData);
  return width * (nodeWidth + nodeSpacing);
};

/**
 * Process match data to get the tree data for D3Tree component
 */
const processMatchData = (
  data: MatchNode,
  isBlue?: boolean,
  isRed?: boolean,
): TreeNode => {
  if (!data) return { name: "", children: [] };
  const node: TreeNode = {
    name: `Chưa có dữ liệu`,
    children: [],
    attributes: {
      isBlue,
      isRed,
      matchId: data.id,
      matchOrder: data.match_order,
    },
  };

  if (data.blue) {
    node.children.push({
      name: `Đội ${data.blue.team_name}`,
      attributes: {
        isWin: data.blue.is_win,
        isBlue: true,
        matchId: data.id,
        matchOrder: data.match_order,
      },
      children: [],
    });
  } else if (data.is_has_child && data.childs && data.childs.length > 0) {
    node.children.push(processMatchData(data.childs[0], true));
  }

  if (data.red) {
    node.children.push({
      name: `Đội ${data.red.team_name}`,
      attributes: {
        isWin: data.red.is_win,
        isRed: true,
        matchId: data.id,
        matchOrder: data.match_order,
      },
      children: [],
    });
  } else if (data.is_has_child && data.childs && data.childs.length > 1) {
    node.children.push(processMatchData(data.childs[1], false, true));
  } else if (data.childs && data.childs.length > 0) {
    node.children.push(processMatchData(data.childs[0], false, true));
  }

  return node;
};

const TournamentBrackets = () => {
  const [open, setOpen] = React.useState(false);
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token") || "";
  const examId = params.get("exam_id") || "";
  const contentId = params.get("content_id") || "";
  const [selectedMatch, setSelectedMatch] = React.useState<TreeNode | null>(
    null,
  );

  const { data, isLoading } = useQuery<any>(
    "getMatchByContentId",
    async () => {
      return await getMatchByContentId(examId, contentId, token);
    },
    {
      enabled: !!token,
    },
  );

  if (isLoading) {
    return (
      <div className="w-full h-screen flex justify-center items-center">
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
    );
  }

  const d = Array.isArray(data) ? data[0] : data;

  if (!d) {
    return (
      <div className="w-full h-screen flex flex-col justify-center items-center text-gray-500 bg-[#f8fafb]">
        <svg
          className="size-16 text-gray-300 mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span className="text-lg font-medium">Không tìm thấy thông tin giải đấu</span>
        <p className="text-sm text-gray-400 mt-1">
          Vui lòng kiểm tra lại tham số đường dẫn (token, exam_id, content_id).
        </p>
      </div>
    );
  }

  const leftData = d?.childs?.[0];
  const rightData = d?.childs?.[1];
  const leftChilds = processMatchData(leftData, true);
  const rightChilds = processMatchData(rightData, false);
  const leftTreeWidth = calculateTreeWidth(leftChilds);
  const rightTreeWidth = calculateTreeWidth(rightChilds);

  return (
    <>
      <div
        className="flex justify-center items-center relative"
        style={{
          width: leftTreeWidth + rightTreeWidth,
        }}
      >
        <D3Tree
          treeData={leftChilds}
          treeSide="left"
          width={leftTreeWidth}
          onNodeClick={(data: any) => {
            setOpen(true);
            setSelectedMatch(data);
          }}
        />
        <div>
          <div className="text-[#fff] font-semibold text-xs w-[200px] h-[80px] bg-[#FDBD6C] text-center p-4 rounded-2xl flex flex-col justify-center items-center">
            <div>Trận đấu: {d?.match_order}</div>
            <div>Chung Kết</div>
          </div>
        </div>
        <D3Tree
          treeData={rightChilds}
          treeSide="right"
          width={rightTreeWidth}
          onNodeClick={(data: any) => {
            setOpen(true);
            setSelectedMatch(data);
          }}
        />
      </div>

      <MatchDetails
        examId={examId}
        contentId={contentId}
        token={token}
        matchId={selectedMatch?.attributes?.matchId?.toString() || ""}
        open={open}
        onClose={() => {
          setOpen(false);
          setSelectedMatch(null);
        }}
      />
    </>
  );
};

export default TournamentBrackets;
