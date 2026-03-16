import { useRef, useState } from "react";
type Props = {
    svgRef: React.RefObject<SVGSVGElement | null>,
    initialViewBox: { x: number; y: number; width: number; height: number },
}
export function useSvgPanZoom({svgRef, initialViewBox}: Props) {
  const isPanning = useRef(false);
  const lastPoint = useRef({ x: 0, y: 0 });
  const [viewBox, setViewBox] = useState(initialViewBox);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1) {
      e.preventDefault();
      isPanning.current = true;
      lastPoint.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning.current) return;
    const dx = e.clientX - lastPoint.current.x;
    const dy = e.clientY - lastPoint.current.y;

    setViewBox((prev) => ({
      ...prev,
      x: prev.x - dx,
      y: prev.y - dy,
    }));

    lastPoint.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 1) isPanning.current = false;
  };

  const handleZoom = (e: React.WheelEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const { width, height, x, y } = viewBox;
    const rect = svgRef.current.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    const zoomFactor = 0.1;
    const direction = e.deltaY < 0 ? 1 : -1;

    const newWidth = width * (1 - direction * zoomFactor);
    const newHeight = height * (1 - direction * zoomFactor);
    const newX = x + (offsetX / rect.width) * (width - newWidth);
    const newY = y + (offsetY / rect.height) * (height - newHeight);

    setViewBox({ x: newX, y: newY, width: newWidth, height: newHeight });
  };

  return { isPanning, svgRef, viewBox, setViewBox, handleMouseDown, handleMouseMove, handleMouseUp, handleZoom };
}
