// TreeNode.jsx
import React from 'react';

const TreeNode = ({ node, level }) => {
  return (
    <div className={`ml-${level * 4} my-2`}>
      <div className="p-2 rounded bg-blue-100 shadow-md">
        👤 {node.wallet_address}
      </div>
      <div className="ml-4 border-l border-gray-300 pl-4">
        {node.children && node.children.map(child => (
          <TreeNode key={child.PTC_REF_ID} node={child} level={level + 1} />
        ))}
      </div>
    </div>
  );
};

export default TreeNode;
