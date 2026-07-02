declare module "@g-loot/react-tournament-brackets" {
  import type { ReactElement, MouseEvent } from "react";

  export type ParticipantType = {
    id: string | number;
    isWinner?: boolean;
    name?: string;
    status?: "PLAYED" | "NO_SHOW" | "WALK_OVER" | "NO_PARTY" | string | null;
    resultText?: string | null;
    [key: string]: unknown;
  };

  export type MatchType = {
    id: number | string;
    href?: string;
    name?: string;
    nextMatchId: number | string | null;
    nextLooserMatchId?: number | string;
    tournamentRoundText?: string;
    startTime: string;
    state: "PLAYED" | "NO_SHOW" | "WALK_OVER" | "NO_PARTY" | string;
    participants: ParticipantType[];
    [key: string]: unknown;
  };

  export type OptionsType = {
    width?: number;
    boxHeight?: number;
    canvasPadding?: number;
    spaceBetweenColumns?: number;
    spaceBetweenRows?: number;
    connectorColor?: string;
    connectorColorHighlight?: string;
    roundHeader?: {
      isShown?: boolean;
      height?: number;
      marginBottom?: number;
      fontSize?: number;
      fontColor?: string;
      backgroundColor?: string;
      fontFamily?: string;
      roundTextGenerator?: (currentRoundNumber: number, roundsTotalNumber: number) => string | undefined;
    };
    roundSeparatorWidth?: number;
    lineInfo?: {
      separation?: number;
      homeVisitorSpread?: number;
    };
    horizontalOffset?: number;
    wonBywalkOverText?: string;
    lostByNoShowText?: string;
  };

  export type ComputedOptionsType = OptionsType & {
    rowHeight?: number;
    columnWidth?: number;
  };

  export type MatchComponentProps = {
    match: MatchType;
    onMatchClick?: (args: {
      match: MatchType;
      topWon: boolean;
      bottomWon: boolean;
      event: MouseEvent<HTMLAnchorElement, globalThis.MouseEvent>;
    }) => void;
    onPartyClick?: (party: ParticipantType, partyWon: boolean) => void;
    onMouseEnter: (partyId: string | number) => void;
    onMouseLeave: () => void;
    topParty: ParticipantType;
    bottomParty: ParticipantType;
    topWon: boolean;
    bottomWon: boolean;
    topHovered: boolean;
    bottomHovered: boolean;
    topText: string;
    bottomText: string;
    connectorColor?: string;
    computedStyles?: ComputedOptionsType;
    teamNameFallback: string;
    resultFallback: (participant: ParticipantType) => string;
  };

  export type ThemeType = {
    fontFamily: string;
    transitionTimingFunction: string;
    disabledColor: string;
    roundHeaders: {
      background: string;
    };
    matchBackground: {
      wonColor: string;
      lostColor: string;
    };
    border: {
      color: string;
      highlightedColor: string;
    };
    textColor: {
      highlighted: string;
      main: string;
      dark: string;
      disabled: string;
    };
    score: {
      text: {
        highlightedWonColor: string;
        highlightedLostColor: string;
      };
      background: {
        wonColor: string;
        lostColor: string;
      };
    };
    canvasBackground: string;
  };

  export type SvgViewerProps = {
    height: number;
    width: number;
    bracketWidth: number;
    bracketHeight: number;
    children: ReactElement;
    startAt: number[];
    scaleFactor: number;
    background?: string;
    SVGBackground?: string;
  };

  export function createTheme<T>(customTheme?: ThemeType | T): ThemeType;

  export const SVGViewer: (props: SvgViewerProps) => JSX.Element;

  export const SingleEliminationBracket: (props: {
    matches: MatchType[];
    matchComponent: (props: MatchComponentProps) => JSX.Element;
    currentRound?: string;
    onMatchClick?: (args: { match: MatchType; topWon: boolean; bottomWon: boolean }) => void;
    onPartyClick?: (party: ParticipantType, partyWon: boolean) => void;
    svgWrapper?: (props: {
      bracketWidth: number;
      bracketHeight: number;
      startAt: number[];
      children: ReactElement;
    }) => ReactElement;
    theme?: ThemeType;
    options?: {
      style: OptionsType;
    };
  }) => JSX.Element;
}
