import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const SRC = "https://media.base44.com/images/public/6ac2e1e59c06a3b2777918c1/0b8be8baf_generated_image.png";

export default function FeatureGraphic() {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = canvasRef.current;
      const sy = (img.height - (img.width * 500) / 1024) / 2;
      c.getContext("2d").drawImage(img, 0, sy, img.width, (img.width * 500) / 1024, 0, 0, 1024, 500);
      setReady(true);
    };
    img.src = SRC;
  }, []);

  const download = () => {
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/png");
    a.download = "shelterflow-feature-graphic-1024x500.png";
    a.click();
  };

  return (
    <div className="p-4 space-y-3">
      <canvas ref={canvasRef} width={1024} height={500} className="w-full border" />
      <Button onClick={download} disabled={!ready}>Download 1024 x 500 PNG</Button>
    </div>
  );
}