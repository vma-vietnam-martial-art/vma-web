/* eslint-disable @typescript-eslint/no-explicit-any */
import D3Tree from "../D3Tree";

const calculateTreeWidth = (
  treeData: any,
  nodeWidth = 320,
  nodeSpacing = 60
) => {
  const getMaxWidth = (node: any) => {
    if (!node.children || node.children.length === 0) {
      return 1;
    }
    return node.children.reduce(
      (sum: any, child: any) => sum + getMaxWidth(child),
      0
    );
  };

  const width = getMaxWidth(treeData[0]);
  return width * (nodeWidth + nodeSpacing);
};

const TournamentBrackets = () => {
  const myTreeData = [
    {
      name: "Gaurang Torvekar",
      attributes: {
        keyA: "val A",
      },
      children: [
        {
          name: "Avadhoot",
          attributes: {
            keyA: "val A",
          },
          children: [
            {
              name: "Richard",
            },
            {
              name: "Constantine",
              children: [
                {
                  name: "Mia",
                },
              ],
            },
          ],
        },
        {
          name: "Mia",
        },
      ],
    },
  ];

  const leftTreeWidth = calculateTreeWidth(myTreeData);
  const rightTreeWidth = calculateTreeWidth(myTreeData);
  return (
    <div
      className="flex justify-center items-center h-screen"
      style={{ width: leftTreeWidth + rightTreeWidth }}
    >
      <D3Tree treeData={myTreeData} treeSide="left" width={leftTreeWidth} />
      <div>
        <div className="text-gray-800 w-[200px] h-[120px] bg-gray-200 text-center p-4 rounded-lg flex justify-center items-center">
          Root
        </div>
      </div>
      <D3Tree treeData={myTreeData} treeSide="right" width={leftTreeWidth} />
    </div>
  );
};

export default TournamentBrackets;
