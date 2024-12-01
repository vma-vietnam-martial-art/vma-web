/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { useQuery } from "react-query";
import "./App.css";
import { getMatchByContentId } from "./libs/services";
import {
  Background,
  Controls,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { MatchDetail } from "./libs/interfaces";

function App() {
  // const params = new URLSearchParams(window.location.search);
  // const contentId = params.get("contentId");
  // const examId = params.get("examId");
  // const token = params.get("token");

  // const { data, isLoading } = useQuery<Array<MatchDetail>>(
  //   ["getMatchByContentId"],
  //   async () => {
  //     return await getMatchByContentId("0f0BczSoTn", "1");
  //   },
  //   {
  //     cacheTime: 0,
  //   }
  // );

  // React.useEffect(() => {
  //   if (token) {
  //     localStorage.setItem("token", token);
  //   }
  // }, [token]);

  const MOCK_DATA = {
    id: 54,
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
        id: 55,
        match_status: "new",
        match_order: null,
        level_order: 1,
        level: 2,
        parent_node: 54,
        team_winner: null,
        position_blue: null,
        position_red: null,
        is_has_child: true,
        red: null,
        blue: null,
        childs: [
          {
            id: 56,
            match_status: "new",
            match_order: null,
            level_order: 1,
            level: 3,
            parent_node: 55,
            team_winner: null,
            position_blue: 1,
            position_red: null,
            is_has_child: true,
            red: null,
            blue: {
              id: 71,
              coach_member_id: 3,
              team_name: "Vĩnh Khánh",
              team_avatar: null,
              is_win: false,
            },
            childs: [
              {
                id: 57,
                match_status: "new",
                match_order: null,
                level_order: 2,
                level: 4,
                parent_node: 56,
                team_winner: null,
                position_blue: 2,
                position_red: 3,
                is_has_child: false,
                red: {
                  id: 66,
                  coach_member_id: 18,
                  team_name: "Cái Răng",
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
            id: 58,
            match_status: "new",
            match_order: null,
            level_order: 2,
            level: 3,
            parent_node: 55,
            team_winner: null,
            position_blue: 4,
            position_red: 5,
            is_has_child: false,
            red: {
              id: 67,
              coach_member_id: 19,
              team_name: "Cái Răng",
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
        id: 59,
        match_status: "new",
        match_order: null,
        level_order: 2,
        level: 2,
        parent_node: 54,
        team_winner: null,
        position_blue: null,
        position_red: null,
        is_has_child: true,
        red: null,
        blue: null,
        childs: [
          {
            id: 60,
            match_status: "new",
            match_order: null,
            level_order: 1,
            level: 3,
            parent_node: 59,
            team_winner: null,
            position_blue: 6,
            position_red: 7,
            is_has_child: false,
            red: {
              id: 73,
              coach_member_id: 2,
              team_name: "Vọng Thê",
              team_avatar: null,
              is_win: false,
            },
            blue: {
              id: 72,
              coach_member_id: 20,
              team_name: "Định Mỹ",
              team_avatar: null,
              is_win: false,
            },
            childs: [],
          },
          {
            id: 61,
            match_status: "new",
            match_order: null,
            level_order: 2,
            level: 3,
            parent_node: 59,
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
              id: 69,
              coach_member_id: 5,
              team_name: "Vĩnh Trạch",
              team_avatar: null,
              is_win: false,
            },
            childs: [],
          },
        ],
      },
    ],
  };

  const initialNodes = [
    {
      id: "54",
      data: { label: "54" },
      position: { x: 0, y: 0 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "55",
      data: { label: "55" },
      position: { x: -250, y: 0 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "59",
      data: { label: "59" },
      position: { x: 250, y: 0 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "56",
      data: { label: "56" },
      position: { x: -500, y: -150 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "58",
      data: { label: "58" },
      position: { x: -500, y: 150 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "58-blue",
      data: { label: "BLUE" },
      position: { x: -750, y: 75 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "58-red",
      data: { label: "RED" },
      position: { x: -750, y: 225 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "57",
      data: { label: "57" },
      position: { x: -750, y: -150 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "57-red",
      data: { label: "RED" },
      position: { x: -1000, y: -75 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "57-blue",
      data: { label: "BLUE" },
      position: { x: -1000, y: -225 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "60",
      data: { label: "60" },
      position: { x: 500, y: -150 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "60-red",
      data: { label: "RED" },
      position: { x: 750, y: -75 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "60-blue",
      data: { label: "BLUE" },
      position: { x: 750, y: -225 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "61",
      data: { label: "61" },
      position: { x: 500, y: 150 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "61-blue",
      data: { label: "BLUE" },
      position: { x: 750, y: 75 },
      sourcePosition: "right",
      targetPosition: "left",
    },
    {
      id: "61-red",
      data: { label: "RED" },
      position: { x: 750, y: 225 },
      sourcePosition: "right",
      targetPosition: "left",
    },
  ];

  const initialEdges = [
    { id: "54-55", source: "55", target: "54", type: "smoothstep" },
    { id: "54-59", source: "54", target: "59", type: "smoothstep" },
    { id: "55-56", source: "56", target: "55", type: "smoothstep" },
    { id: "55-58", source: "58", target: "55", type: "smoothstep" },
    { id: "56-57", source: "57", target: "56", type: "smoothstep" },
    { id: "59-60", source: "59", target: "60", type: "smoothstep" },
    { id: "59-61", source: "59", target: "61", type: "smoothstep" },
    {
      id: "57-red",
      source: "57-red",
      target: "57",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "57-blue",
      source: "57-blue",
      target: "57",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "58-red",
      source: "58-red",
      target: "58",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "58-blue",
      source: "58-blue",
      target: "58",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "60-red",
      source: "60",
      target: "60-red",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "60-blue",
      source: "60",
      target: "60-blue",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "61-red",
      source: "61",
      target: "61-red",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
    {
      id: "61-blue",
      source: "61",
      target: "61-blue",
      type: "smoothstep",
      arrowHeadType: "arrowclosed",
    },
  ];

  // const [nodes] = useNodesState(initialNodes);
  // const [edges] = useEdgesState(initialEdges);

  function generateGraphDataWithSeparation(mockData: any) {
    const nodes: any[] = [];
    const edges: any[] = [];

    const traverseTree = (
      node: any,
      x: number,
      y: number,
      side: "left" | "right"
    ) => {
      // Add the current node
      nodes.push({
        id: `${node.id}`,
        data: { label: `${node.id}` },
        position: { x, y },
        sourcePosition: side === "left" ? "right" : "left",
        targetPosition: side === "left" ? "left" : "right",
      });

      // Add "RED" and "BLUE" child nodes if they exist
      if (node.red) {
        const redNodeId = `${node.id}-red`;
        nodes.push({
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

      // Add edges between parent and child nodes
      if (node.childs && node.childs.length > 0) {
        const childYSpacing = 175; // Vertical spacing between child nodes
        const childX = x + (side === "left" ? -250 : 250); // Horizontal spacing
        node.childs.forEach((child: any, index: number) => {
          const childY =
            y + (index - (node.childs.length - 1) / 2) * childYSpacing;

          edges.push({
            id: `${node.id}-${child.id}`,
            source: `${child.id}`,
            target: `${node.id}`,
            type: "smoothstep",
          });

          // Recursively position child nodes
          traverseTree(child, childX, childY, side);
        });
      }
    };

    // Start traversal from the root node, split sides for initial children
    if (mockData.childs && mockData.childs.length > 0) {
      const ySpacing = 0; // Vertical spacing between main branches
      mockData.childs.forEach((child: any, index: number) => {
        const side = index % 2 === 0 ? "left" : "right"; // Alternate sides
        const xStart = side === "left" ? -300 : 300; // Initial x position
        const yStart = index * ySpacing - (mockData.childs.length - 1) * 150;

        edges.push({
          id: `${mockData.id}-${child.id}`,
          source: `${child.id}`,
          target: `${mockData.id}`,
          type: "smoothstep",
        });

        traverseTree(child, xStart, yStart, side);
      });
    }

    // Add the root node
    nodes.push({
      id: `${mockData.id}`,
      data: { label: `${mockData.id}` },
      position: { x: 0, y: -150 },
      sourcePosition: "right",
      targetPosition: "left",
    });

    return { nodes, edges };
  }

  // Usage
  const { nodes: n, edges: e } = generateGraphDataWithSeparation(MOCK_DATA);
  const [nodes, _, onNodesChange] = useNodesState(n);
  const [edges, setEdges, onEdgesChange] = useEdgesState(e);

  return (
    <div id="treeWrapper" style={{ width: "100%", height: "98vh" }}>
      <ReactFlow
        fitView
        nodes={n}
        edges={e}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}

export default App;
