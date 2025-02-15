/* eslint-disable @typescript-eslint/no-explicit-any */
import { useRef } from "react";
import D3Tree from "../D3Tree";
import matches from "../demo-match.json";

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
  };
  children: TreeNode[];
};

const MOCK_DATA: MatchNode = {
  id: 62,
  match_status: "new",
  match_order: 11,
  level_order: 0,
  level: 1,
  parent_node: null,
  team_winner: null,
  position_blue: null,
  position_red: null,
  is_has_child: true,
  red: null,
  blue: null,
  childs: [
    {
      id: 63,
      match_status: "new",
      match_order: 8,
      level_order: 1,
      level: 2,
      parent_node: 62,
      team_winner: null,
      position_blue: null,
      position_red: null,
      is_has_child: true,
      red: null,
      blue: null,
      childs: [
        {
          id: 64,
          match_status: "new",
          match_order: 2,
          level_order: 1,
          level: 3,
          parent_node: 63,
          team_winner: null,
          position_blue: 1,
          position_red: null,
          is_has_child: true,
          red: null,
          blue: {
            id: 66,
            coach_member_id: 18,
            team_name: "Cái Răng",
            team_avatar: null,
            is_win: false,
          },
          childs: [
            {
              id: 65,
              match_status: "new",
              match_order: 1,
              level_order: 2,
              level: 4,
              parent_node: 64,
              team_winner: null,
              position_blue: 2,
              position_red: 3,
              is_has_child: false,
              red: {
                id: 68,
                coach_member_id: 9,
                team_name: "Vĩnh Chánh 1",
                team_avatar: null,
                is_win: false,
              },
              blue: {
                id: 74,
                coach_member_id: 1,
                team_name: "An Bình",
                team_avatar: null,
                is_win: false,
              },
              childs: [],
            },
          ],
        },
        {
          id: 66,
          match_status: "new",
          match_order: 3,
          level_order: 2,
          level: 3,
          parent_node: 63,
          team_winner: null,
          position_blue: 4,
          position_red: 5,
          is_has_child: false,
          red: {
            id: 72,
            coach_member_id: 20,
            team_name: "Định Mỹ",
            team_avatar: null,
            is_win: false,
          },
          blue: {
            id: 67,
            coach_member_id: 19,
            team_name: "Cái Răng",
            team_avatar: null,
            is_win: false,
          },
          childs: [],
        },
      ],
    },
    {
      id: 67,
      match_status: "new",
      match_order: 9,
      level_order: 2,
      level: 2,
      parent_node: 62,
      team_winner: null,
      position_blue: null,
      position_red: null,
      is_has_child: true,
      red: null,
      blue: null,
      childs: [
        {
          id: 68,
          match_status: "new",
          match_order: 4,
          level_order: 1,
          level: 3,
          parent_node: 67,
          team_winner: null,
          position_blue: 6,
          position_red: 7,
          is_has_child: false,
          red: {
            id: 69,
            coach_member_id: 5,
            team_name: "Vĩnh Trạch",
            team_avatar: null,
            is_win: false,
          },
          blue: {
            id: 73,
            coach_member_id: 2,
            team_name: "Vọng Thê",
            team_avatar: null,
            is_win: false,
          },
          childs: [],
        },
        {
          id: 69,
          match_status: "new",
          match_order: 5,
          level_order: 2,
          level: 3,
          parent_node: 67,
          team_winner: null,
          position_blue: 8,
          position_red: 9,
          is_has_child: false,
          red: {
            id: 70,
            coach_member_id: 4,
            team_name: "Tây Phú",
            team_avatar: null,
            is_win: false,
          },
          blue: {
            id: 71,
            coach_member_id: 3,
            team_name: "Vĩnh Khánh",
            team_avatar: null,
            is_win: false,
          },
          childs: [],
        },
      ],
    },
  ],
};

const calculateTreeWidth = (
  treeData: TreeNode,
  nodeWidth = 320,
  nodeSpacing = 60
) => {
  const getMaxWidth = (node: any) => {
    if (!node?.children || node?.children.length === 0) {
      return 1;
    }

    return node?.children.reduce(
      (sum: any, child: any) => sum + getMaxWidth(child),
      0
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
  isRed?: boolean
): TreeNode => {
  if (!data) return { name: "", children: [] };
  const node: TreeNode = {
    name: `Chưa có dữ liệu`,
    children: [],
    attributes: {
      isBlue,
      isRed,
      matchId: data.id,
    },
  };

  if (data.blue) {
    node.children.push({
      name: `Đội ${data.blue.team_name}`,
      attributes: { isWin: data.blue.is_win, isBlue: true, matchId: data.id },
      children: [],
    });
  } else if (data.is_has_child && data.childs.length > 0) {
    node.children.push(processMatchData(data.childs[0], true));
  }

  if (data.red) {
    node.children.push({
      name: `Đội ${data.red.team_name}`,
      attributes: { isWin: data.red.is_win, isRed: true, matchId: data.id },
      children: [],
    });
  } else if (data.is_has_child && data.childs.length > 1) {
    node.children.push(processMatchData(data.childs[1], false, true));
  } else {
    node.children.push(processMatchData(data.childs[0], false, true));
  }

  return node;
};

const TournamentBrackets = () => {
  const leftData = MOCK_DATA.childs[0];
  const rightData = MOCK_DATA.childs[1];
  const leftChilds = processMatchData(leftData, true);
  const rightChilds = processMatchData(rightData, false);
  const leftTreeWidth = calculateTreeWidth(leftChilds);
  const rightTreeWidth = calculateTreeWidth(rightChilds);

  return (
    <div
      className="flex justify-center items-center relative"
      style={{
        width: leftTreeWidth + rightTreeWidth,
      }}
    >
      <D3Tree treeData={leftChilds} treeSide="left" width={leftTreeWidth} />
      <div>
        <div className="text-[#fff] font-semibold text-xs w-[200px] h-[80px] bg-[#FDBD6C] text-center p-4 rounded-2xl flex flex-col justify-center items-center">
          <div>Trận đấu: 62</div>
          <div>Chung Kết</div>
        </div>
      </div>
      <D3Tree treeData={rightChilds} treeSide="right" width={rightTreeWidth} />
    </div>
  );
};

export default TournamentBrackets;
