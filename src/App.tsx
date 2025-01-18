import {
  Background,
  Controls,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import CustomNode from "./CustomNode";

const nodeTypes = {
  custom: CustomNode,
};

function App() {
  // Assuming you have the MOCK_DATA (or replace with your actual data query)
  const MOCK_DATA = {
    id: 46,
    match_status: "new",
    match_order: null,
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
        id: 47,
        match_status: "new",
        match_order: null,
        level_order: 1,
        level: 2,
        parent_node: 46,
        team_winner: null,
        position_blue: null,
        position_red: null,
        is_has_child: true,
        red: null,
        blue: null,
        childs: [
          {
            id: 48,
            match_status: "new",
            match_order: null,
            level_order: 1,
            level: 3,
            parent_node: 47,
            team_winner: null,
            position_blue: 1,
            position_red: 2,
            is_has_child: false,
            red: {
              id: 67,
              coach_member_id: 19,
              team_name: "Cái Răng",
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
            id: 49,
            match_status: "new",
            match_order: null,
            level_order: 2,
            level: 3,
            parent_node: 47,
            team_winner: null,
            position_blue: 3,
            position_red: 4,
            is_has_child: false,
            red: {
              id: 69,
              coach_member_id: 5,
              team_name: "Vĩnh Trạch",
              team_avatar: null,
              is_win: false,
            },
            blue: {
              id: 68,
              coach_member_id: 9,
              team_name: "Vĩnh Chánh 1",
              team_avatar: null,
              is_win: false,
            },
            childs: [],
          },
        ],
      },
      {
        id: 50,
        match_status: "new",
        match_order: null,
        level_order: 2,
        level: 2,
        parent_node: 46,
        team_winner: null,
        position_blue: null,
        position_red: 7,
        is_has_child: true,
        red: {
          id: 70,
          coach_member_id: 4,
          team_name: "Tây Phú",
          team_avatar: null,
          is_win: false,
        },
        blue: null,
        childs: [
          {
            id: 51,
            match_status: "new",
            match_order: null,
            level_order: 1,
            level: 3,
            parent_node: 50,
            team_winner: null,
            position_blue: 5,
            position_red: 6,
            is_has_child: false,
            red: {
              id: 71,
              coach_member_id: 3,
              team_name: "Vĩnh Khánh",
              team_avatar: null,
              is_win: false,
            },
            blue: {
              id: 70,
              coach_member_id: 4,
              team_name: "Tây Phú",
              team_avatar: null,
              is_win: false,
            },
            childs: [],
          },
        ],
      },
    ],
  };

  // Function to generate graph data dynamically
  function generateGraphDataWithSeparation(mockData: any) {
    const nodes: any[] = [];
    const edges: any[] = [];

    const traverseTree = (
      node: any,
      x: number,
      y: number,
      side: "left" | "right"
    ) => {
      nodes.push({
        id: `${node.id}`,
        data: { label: `${node.id}` },
        position: { x, y },
        type: "custom",
        sourcePosition: side === "left" ? "right" : "left",
        targetPosition: side === "left" ? "left" : "right",
      });

      if (node.red) {
        const redNodeId = `${node.id}-red`;
        nodes.push({
          type: "custom",
          id: redNodeId,
          data: { label: `RED: ${node.red.team_name}` },
          position: { x: x - (side === "left" ? 250 : -250), y: y + 50 },
          sourcePosition: side === "left" ? "right" : "left",
          targetPosition: side === "left" ? "left" : "right",
        });
        edges.push({
          id: `${redNodeId}-${node.id}`,
          source: redNodeId,
          target: `${node.id}`,
          type: "smoothstep",
          arrowHeadType: "arrowclosed",
        });
      }

      if (node.blue) {
        const blueNodeId = `${node.id}-blue`;
        nodes.push({
          type: "custom",
          id: blueNodeId,
          data: { label: `BLUE: ${node.blue.team_name}` },
          position: { x: x - (side === "left" ? 250 : -250), y: y - 50 },
          sourcePosition: side === "left" ? "right" : "left",
          targetPosition: side === "left" ? "left" : "right",
        });
        edges.push({
          id: `${blueNodeId}-${node.id}`,
          source: blueNodeId,
          target: `${node.id}`,
          type: "smoothstep",
          arrowHeadType: "arrowclosed",
        });
      }

      if (node.childs && node.childs.length > 0) {
        const childYSpacing = 250;
        const childX = x + (side === "left" ? -250 : 250);
        node.childs.forEach((child: any, index: number) => {
          const childY =
            y + (index - (node.childs.length - 1) / 2) * childYSpacing;

          edges.push({
            id: `${node.id}-${child.id}`,
            source: `${child.id}`,
            target: `${node.id}`,
            type: "smoothstep",
          });

          traverseTree(child, childX, childY, side);
        });
      }
    };

    // Add the root node (id: 54) at the center (x: 0, y: 0)
    nodes.push({
      type: "custom",
      id: `${mockData.id}`,
      data: { label: `Root: ${mockData.id}` },
      position: { x: 0, y: 0 }, // Centered position
      sourcePosition: "right",
      targetPosition: "left",
    });

    // Add left child (id: 55)
    const leftChild = mockData.childs[0];
    if (leftChild) {
      nodes.push({
        id: `${leftChild.id}`,
        data: { label: `Child Left: ${leftChild.id}` },
        position: { x: -250, y: 0 }, // Left of root node
        sourcePosition: "right",
        targetPosition: "left",
      });
      edges.push({
        id: `${mockData.id}-${leftChild.id}`,
        source: `${leftChild.id}`,
        target: `${mockData.id}`,
        type: "smoothstep",
      });

      traverseTree(leftChild, -200, 0, "left");
    }

    // // Add right child (id: 59)
    // const rightChild = mockData.childs[1];
    // if (rightChild) {
    //   nodes.push({
    //     id: `${rightChild.id}`,
    //     data: { label: `Child Right: ${rightChild.id}` },
    //     position: { x: 250, y: 0 }, // Right of root node
    //     sourcePosition: "right",
    //     targetPosition: "left",
    //   });
    //   edges.push({
    //     id: `${mockData.id}-${rightChild.id}`,
    //     source: `${rightChild.id}`,
    //     target: `${mockData.id}`,
    //     type: "smoothstep",
    //   });

    //   traverseTree(rightChild, 200, 0, "right");
    // }

    return { nodes, edges };
  }

  const { nodes: initialNodes, edges: initialEdges } =
    generateGraphDataWithSeparation(MOCK_DATA);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}

export default App;
