export interface MatchDetail {
  id: number;
  match_status: string;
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
  childs: MatchDetail[];
}

interface Team {
  id: number;
  coach_member_id: number;
  team_name: string;
  team_avatar: string | null;
  is_win: boolean;
}
