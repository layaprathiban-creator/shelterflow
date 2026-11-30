import React from "react";
import { PawPrint } from "lucide-react";
import PrivateImage from "@/components/shared/PrivateImage";

export default function AnimalAvatar({ animal, size = "w-12 h-12" }) {
  if (animal.photo_url) return <PrivateImage src={animal.photo_url} alt={animal.name} className={`${size} rounded-full object-cover shrink-0`} />;
  return <div className={`${size} rounded-full bg-secondary flex items-center justify-center shrink-0`}><PawPrint className="w-1/2 h-1/2 text-primary" /></div>;
}