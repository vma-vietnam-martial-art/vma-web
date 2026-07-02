export type MatchStatus = "new" | "running" | "finish" | string;

export interface StudentMember {
  id: number | string;
  student?: string;
  current_level?: number | string;
  is_rank?: boolean;
  name: string;
  avatar: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface TeamSchema {
  id: number;
  coach_member_id?: number;
  coach_member?: number;
  team_name: string;
  team_avatar: string | null;
  is_win?: boolean;
}

export type Team = TeamSchema;

export interface TeamDetail {
  id: number;
  coach_member: number;
  sparring_content: number;
  student_members: StudentMember[];
  team_name: string;
  position: number;
  is_win: boolean;
  created_at?: string;
}

export interface SparringContentSummary {
  id: number;
  content_name?: string;
  content_type?: "sparring" | "form" | string;
  is_multiple_member?: boolean;
  order?: number | null;
}

export interface PlannedMedals {
  team_count: number;
  gold: number;
  silver: number;
  bronze: number;
  total: number;
  mode: string;
  has_third_place_match: boolean;
  ready: boolean;
  note: string;
}

export interface SparringContentDetail {
  id: number;
  exam: string;
  content_name?: string;
  order?: number | null;
  content_type?: "sparring" | "form" | string;
  total_student?: number;
  total_team?: number;
  is_multiple_member?: boolean;
  is_show_ui?: boolean;
  is_published?: boolean;
  planned_medals?: PlannedMedals;
}

export interface MatchNode {
  id: number;
  match_name?: string;
  match_status: MatchStatus;
  running_yard?: string | null;
  match_order: number;
  level_order: number;
  level: number;
  parent_node: number | null;
  team_winner: number | null;
  position_blue: number | null;
  position_red: number | null;
  is_has_child: boolean;
  red: TeamSchema | null;
  blue: TeamSchema | null;
  childs: MatchNode[];
  sparring_content?: SparringContentSummary;
  total_red_score?: number;
  total_blue_score?: number;
}

export interface MatchRound {
  id: number;
  match: number;
  round_number: number;
  current_time: string;
  blue_score: number;
  red_score: number;
  red_head_tech: number;
  blue_head_tech: number;
  red_trunk_tech: number;
  blue_trunk_tech: number;
  red_head: number;
  blue_head: number;
  red_trunk: number;
  blue_trunk: number;
  red_gam: number;
  blue_gam: number;
  round_winner: string | number | null;
}

export interface MatchDetail {
  id: number;
  match_name: string;
  match_status: MatchStatus;
  running_yard?: string | null;
  match_order: number;
  level_order: number;
  level: number;
  parent_node: number | null;
  position_blue: number | null;
  position_red: number | null;
  is_has_child: boolean;
  team_winner: TeamDetail | number | null;
  team_red: TeamDetail | null;
  team_blue: TeamDetail | null;
  sparring_content?: SparringContentSummary;
  rounds?: MatchRound[];
  total_red_score?: number;
  total_blue_score?: number;
}

export interface MatchResult extends MatchNode {
  round_name?: string;
  rounds?: MatchRound[];
}
