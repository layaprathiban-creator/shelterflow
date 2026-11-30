import React from "react";

const LOGO_URL = "https://media.base44.com/images/public/6ac2e1e59c06a3b2777918c1/aea769a95_logo.png";

export default function Logo({ size = 72, text = true }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <img src={LOGO_URL} alt="ShelterFlow logo" width={size} height={size} style={{ width: size, height: size }} className="object-contain rounded-2xl" />
      {text && <span className="font-heading text-3xl font-semibold tracking-tight text-primary">ShelterFlow</span>}
    </div>
  );
}