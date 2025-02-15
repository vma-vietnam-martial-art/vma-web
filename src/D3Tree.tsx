/* eslint-disable @typescript-eslint/no-explicit-any */
import Tree, { TreeLinkDatum, TreeNodeDatum } from "react-d3-tree";
import { useCenteredTree } from "./libs/useCenteredTree";

const nodeSize = { x: 150, y: 150 };
const foreignObjectProps = {
  width: nodeSize.x,
  height: nodeSize.y,
  x: -nodeSize.x / 2,
  y: -nodeSize.y / 5,
};

const D3Tree = ({
  treeData,
  treeSide,
  width,
  containerClassName,
  onNodeClick,
}: any) => {
  const [translate, containerRef] = useCenteredTree();
  const transform = `scaleX(${treeSide === "left" ? -1 : 1})`;

  const renderForeignObjectNode = ({
    nodeDatum,
    foreignObjectProps,
    treeSide,
  }: {
    nodeDatum: TreeNodeDatum;
    foreignObjectProps: any;
    treeSide: string;
  }) => {
    const transform = `scaleX(${treeSide === "left" ? -1 : 1})`;
    const backgroundColor = {
      blue: "#7BBEF1",
      red: "#F45E5C",
    };

    const borderColor = {
      blue: "#7BBEF1",
      red: "#F45E5C",
    };

    const textColor = {
      blue: "#fff",
      red: "#fff",
    };

    return (
      <g>
        <foreignObject
          {...foreignObjectProps}
          style={{
            transform,
            transformOrigin: "center",
          }}
        >
          <div
            className="rounded-2xl"
            style={{
              pointerEvents: "auto",
              backgroundColor: nodeDatum.attributes?.isBlue
                ? backgroundColor.blue
                : backgroundColor.red,
              border: `1.5px solid ${
                nodeDatum.attributes?.isBlue
                  ? borderColor.blue
                  : borderColor.red
              }`,
            }}
            onClick={() => onNodeClick(nodeDatum)}
          >
            <div
              className="text-xs font-semibold flex justify-center items-center px-2 pt-2 rounded-t-2xl"
              style={{
                color: nodeDatum.attributes?.isBlue
                  ? textColor.blue
                  : textColor.red,
                backgroundColor: nodeDatum.attributes?.isBlue
                  ? backgroundColor.blue
                  : backgroundColor.red,
              }}
            >
              Trận đấu: {nodeDatum.attributes?.matchOrder}
            </div>
            <div className="p-2">
              <div
                className="text-xs font-semibold text-center flex justify-center"
                style={{
                  color: nodeDatum.attributes?.isBlue
                    ? textColor.blue
                    : textColor.red,
                }}
              >
                {nodeDatum.name}
              </div>
            </div>
          </div>
        </foreignObject>
      </g>
    );
  };

  return (
    <div
      style={{
        width,
        height: "100vh",
        transform,
      }}
      className={containerClassName}
      ref={containerRef as any}
    >
      <Tree
        svgClassName="custom-svg"
        data={treeData}
        draggable={false}
        zoomable={false}
        translate={translate as any}
        pathFunc="step"
        pathClassFunc={(link: TreeLinkDatum) => {
          if (link.source.data.attributes?.matchId === 66) {
            return ["path-link", "path-link-live"].join(" ");
          }
          return ["path-link"].join(" ");
        }}
        separation={{ siblings: 0.8, nonSiblings: 1 }}
        orientation="horizontal"
        depthFactor={240}
        renderCustomNodeElement={(rd3tProps) =>
          renderForeignObjectNode({
            ...rd3tProps,
            foreignObjectProps,
            treeSide,
          })
        }
      />
    </div>
  );
};

export default D3Tree;
