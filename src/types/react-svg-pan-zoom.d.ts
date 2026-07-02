declare module "react-svg-pan-zoom" {
  import type { Component, ReactElement } from "react";

  export const TOOL_AUTO: string;

  export class UncontrolledReactSVGPanZoom extends Component<{
    width: number;
    height: number;
    background?: string;
    SVGBackground?: string;
    scaleFactor?: number;
    detectAutoPan?: boolean;
    miniatureProps?: {
      position?: string;
      background?: string;
      width?: number;
      height?: number;
    };
    toolbarProps?: {
      position?: string;
    };
    defaultTool?: string;
    children: ReactElement;
  }> {
    closeMiniature(): void;
    openMiniature(): void;
  }
}
