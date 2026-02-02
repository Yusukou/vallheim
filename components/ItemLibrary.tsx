"use client";
import { useState } from "react";

export interface Item {
  id: string;
  name: string;
  imageUrl: string;
}

interface Props {
  library: Item[];
  setLibrary: (items: Item[]) => void;
}

export default function ItemLibrary({ library, setLibrary }: Props) {
  const [newName, setNewName] = useState("");
  const [newImage, setNewImage] = useState<File | null>(null);

  const handleAddItem = () => {
    if (!newName || !newImage) return;
    const imageUrl = URL.createObjectURL(newImage);
    const newItem: Item = { id: Date.now().toString(), name: newName, imageUrl };
    setLibrary([...library, newItem]);
    setNewName("");
    setNewImage(null);
  };

  const handleDelete = (id: string) => {
    setLibrary(library.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-2">Bibliothèque d’items</h3>

      <div className="grid grid-cols-4 gap-4">
        {library.map((item) => (
          <div key={item.id} className="flex flex-col items-center bg-[#121826] p-2 rounded border border-gray-700 relative">
            <img src={item.imageUrl} alt={item.name} className="w-12 h-12 mb-1" />
            <span className="text-gray-300 text-sm">{item.name}</span>
            <button
              onClick={() => handleDelete(item.id)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center hover:bg-red-600"
            >
              x
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 mt-4 p-4 bg-[#0b111a] rounded border border-gray-700">
        <input
          type="text"
          placeholder="Nom de l’item"
          className="p-2 rounded border border-gray-700 bg-[#121826] text-white"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setNewImage(e.target.files?.[0] || null)}
          className="text-gray-300"
        />
        <button
          onClick={handleAddItem}
          className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded mt-2"
        >
          Ajouter l’item
        </button>
      </div>
    </div>
  );
}
