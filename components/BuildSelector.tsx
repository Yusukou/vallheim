"use client";
import { Item } from "./ItemLibrary";
import { useState } from "react";

interface Props {
  library: Item[];
  title: string;
}

export default function BuildSelector({ library, title }: Props) {
  const [buildItems, setBuildItems] = useState<Item[]>([]);

  const addToBuild = (item: Item) => {
    if (buildItems.find((i) => i.id === item.id)) return; // éviter doublon
    setBuildItems([...buildItems, item]);
  };

  const removeFromBuild = (id: string) => {
    setBuildItems(buildItems.filter((i) => i.id !== id));
  };

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold mb-2">{title}</h3>

      <div className="flex flex-wrap gap-2 mb-4">
        {buildItems.map((item) => (
          <div key={item.id} className="flex flex-col items-center bg-[#121826] p-2 rounded border border-gray-700 relative">
            <img src={item.imageUrl} alt={item.name} className="w-12 h-12 mb-1" />
            <span className="text-gray-300 text-sm">{item.name}</span>
            <button
              onClick={() => removeFromBuild(item.id)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-red-600"
            >
              x
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {library.map((item) => (
          <button
            key={item.id}
            onClick={() => addToBuild(item)}
            className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm"
          >
            {item.name}
          </button>
        ))}
      </div>
    </div>
  );
}
