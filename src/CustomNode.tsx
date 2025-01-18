import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";

function CustomNode({ data }: { data: any }) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-teal-500">
      <div className="flex">
        <div className="rounded-full w-12 h-12 flex justify-center items-center bg-gray-100">
          {data.emoji}
        </div>
        <div className="ml-2">
          <div className="text-lg font-bold">{data.label}</div>
          <div className="text-gray-500">data-data</div>
        </div>
      </div>

      {/* <Handle
        type="target"
        position={Position.Left}
        className="h-16 !bg-teal-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="h-16 !bg-teal-500"
      /> */}
    </div>
  );
}

export default memo(CustomNode);
