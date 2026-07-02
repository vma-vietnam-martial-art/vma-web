/* eslint-disable @typescript-eslint/no-explicit-any */
import Tree, { TreeLinkDatum, TreeNodeDatum } from "react-d3-tree";

const nodeSize = { x: 120, y: 70 };
const foreignObjectProps = {
  width: nodeSize.x,
  height: nodeSize.y,
  x: -nodeSize.x / 2,
  y: -nodeSize.y / 2,
};

interface D3TreeProps {
  treeData: any;
  width: number;
  containerClassName?: string;
  onNodeClick?: (data: any) => void;
  runningMatchIds?: number[];
  focusedMatchId?: string;
}

const D3Tree = ({
  treeData,
  width,
  containerClassName,
  onNodeClick,
  runningMatchIds = [],
  focusedMatchId = "",
}: D3TreeProps) => {
  const renderForeignObjectNode = ({
    nodeDatum,
    foreignObjectProps: foProps,
  }: {
    nodeDatum: TreeNodeDatum;
    foreignObjectProps: any;
  }) => {
    const matchId = nodeDatum.attributes?.matchId as number;
    const isRunning = runningMatchIds.includes(matchId);
    const matchStatus = nodeDatum.attributes?.matchStatus as string | undefined;
    const isFocused = String(matchId) === focusedMatchId;
    const redTeamName = nodeDatum.attributes?.redTeamName || "Chờ đội";
    const blueTeamName = nodeDatum.attributes?.blueTeamName || "Chờ đội";
    const matchOrder = nodeDatum.attributes?.matchOrder || "?";
    const roundLabel = nodeDatum.attributes?.roundLabel || `Trận ${matchOrder}`;
    const isFinished = matchStatus === "finish";
    const isUpcoming = matchStatus === "new";

    let backgroundColor = "#FFFFFF";
    let borderColor = "#CBD5E1";
    let headerBgColor = "#64748B";
    let textColor = "#0F172A";

    if (isRunning) {
      backgroundColor = "#FEF3C7";
      borderColor = "#F59E0B";
      headerBgColor = "#F97316";
      textColor = "#7C2D12";
    } else if (isFinished) {
      backgroundColor = "#ECFDF5";
      borderColor = "#10B981";
      headerBgColor = "#059669";
      textColor = "#065F46";
    } else if (isUpcoming) {
      backgroundColor = "#EFF6FF";
      borderColor = "#3B82F6";
      headerBgColor = "#2563EB";
      textColor = "#1D4ED8";
    }

    if (isFocused) {
      borderColor = "#7C3AED";
      headerBgColor = "#7C3AED";
    }

    return (
      <g>
        <foreignObject {...foProps}>
          <div
            className={`rounded-md cursor-pointer transition-all duration-200 ${
              isRunning ? "animate-pulse" : ""
            }`}
            style={{
              pointerEvents: "auto",
              backgroundColor,
              border: `3px solid ${borderColor}`,
              width: nodeSize.x,
              height: nodeSize.y,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxShadow: isRunning
                ? `0 0 15px ${borderColor}60`
                : isFocused
                  ? `0 0 0 4px ${borderColor}20`
                  : "0 1px 4px rgba(0,0,0,0.1)",
            }}
            onClick={() => onNodeClick && onNodeClick(nodeDatum)}
          >
            <div
              style={{
                backgroundColor: headerBgColor,
                color: "#FFFFFF",
                padding: "2px 4px",
                fontSize: "9px",
                fontWeight: "bold",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                whiteSpace: "nowrap",
              }}
            >
              <span>{isRunning ? "🔥 " : ""}Trận {matchOrder}</span>
              <span>{isFocused ? "ĐANG XEM" : roundLabel}</span>
            </div>

            <div
              style={{
                flex: 1,
                display: "grid",
                gridTemplateRows: "1fr auto 1fr",
                alignItems: "center",
                padding: "3px 6px",
                gap: "2px",
              }}
            >
              <span
                style={{
                  color: textColor,
                  fontSize: "10px",
                  fontWeight: "600",
                  textAlign: "left",
                  wordBreak: "break-word",
                  lineHeight: 1.2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "-webkit-box",
                  WebkitLineClamp: 1,
                  WebkitBoxOrient: "vertical",
                }}
              >
                Đỏ: {redTeamName}
              </span>
              <span
                style={{
                  color: "#64748B",
                  fontSize: "8px",
                  fontWeight: "700",
                  textAlign: "center",
                }}
              >
                VS
              </span>
              <span
                style={{
                  color: textColor,
                  fontSize: "10px",
                  fontWeight: "600",
                  textAlign: "left",
                  wordBreak: "break-word",
                  lineHeight: 1.2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  display: "-webkit-box",
                  WebkitLineClamp: 1,
                  WebkitBoxOrient: "vertical",
                }}
              >
                Xanh: {blueTeamName}
              </span>
            </div>

            {isRunning && (
              <div
                style={{
                  backgroundColor: "#DC2626",
                  color: "#FFFFFF",
                  fontSize: "7px",
                  fontWeight: "bold",
                  textAlign: "center",
                  padding: "1px",
                }}
              >
                ĐANG ĐẤU
              </div>
            )}
          </div>
        </foreignObject>
      </g>
    );
  };

  const hasValidData =
    treeData &&
    (treeData.name || (treeData.children && treeData.children.length > 0));

  if (!hasValidData) {
    return (
      <div
        style={{
          width: Math.max(width, 200),
          minHeight: 100,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f9fafb",
          borderRadius: "8px",
          border: "2px dashed #d1d5db",
        }}
        className={`${containerClassName}`}
      >
        <div className="text-gray-400 text-center p-2 text-xs">
          Chưa có dữ liệu
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: Math.max(width, 200),
        minHeight: 100,
        overflow: "auto",
      }}
      className={`${containerClassName}`}
    >
      <Tree
        data={treeData}
        draggable={true}
        zoomable={true}
        translate={{ x: 80, y: 60 }}
        pathFunc="step"
        pathClassFunc={(link: TreeLinkDatum) => {
          const linkMatchId = link.source.data.attributes?.matchId as number;
          if (runningMatchIds.includes(linkMatchId)) {
            return "path-link-live";
          }
          return "path-link";
        }}
        separation={{ siblings: 1, nonSiblings: 1.2 }}
        orientation="horizontal"
        depthFactor={90}
        nodeSize={{ x: nodeSize.x + 10, y: nodeSize.y + 10 }}
        renderCustomNodeElement={(rd3tProps) =>
          renderForeignObjectNode({
            nodeDatum: rd3tProps.nodeDatum,
            foreignObjectProps,
          })
        }
      />
    </div>
  );
};

export default D3Tree;
