/* eslint-disable @typescript-eslint/no-explicit-any */
import Tree from "react-d3-tree";
import { useCenteredTree } from "./libs/useCenteredTree";

const renderForeignObjectNode = ({
  nodeDatum,
  foreignObjectProps,
  treeSide,
}: any) => {
  const transform = `scaleX(${treeSide === "left" ? -1 : 1})`;
  return (
    <g>
      <foreignObject {...foreignObjectProps}>
        <div className="bg-gray-200 rounded-xl">
          <div
            className="text-black text-xs font-semibold flex justify-between items-center p-2 rounded-t-lg"
            style={{
              backgroundColor: "#D4D4D4",
              transform,
            }}
          >
            <div>Some text</div>
          </div>
          <div
            className="p-2"
            style={{
              transform,
            }}
          >
            <div className="text-xs font-semibold text-[#3E4650] text-center flex justify-between">
              {nodeDatum.name}
            </div>
          </div>
        </div>
      </foreignObject>
    </g>
  );
};

const nodeSize = { x: 150, y: 150 };
const foreignObjectProps = {
  width: nodeSize.x,
  height: nodeSize.y,
  x: -nodeSize.x / 2,
  y: -nodeSize.y / 5,
};

const D3Tree = ({ treeData, treeSide, width, containerClassName }: any) => {
  const [translate, containerRef] = useCenteredTree();
  const transform = `scaleX(${treeSide === "left" ? -1 : 1})`;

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
        data={treeData}
        draggable={false}
        zoomable={false}
        translate={translate as any}
        pathFunc="step"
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
