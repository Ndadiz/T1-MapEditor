import type { WallMarker } from "@entities/model/types";
import { useMarkerDrag } from "@shared/hooks/useMarkerDrag";
import { useMarkers } from "@shared/hooks/useMarkers";
import { useSvgPanZoom } from "@shared/hooks/useSvgPanZoom";
import type { SvgProps } from "@widgets/svg-map";
import officeStore from "app/providers/store/office";
import { observer } from "mobx-react-lite";
import { useRef, useCallback } from "react";

const wallThickness = 20;

function makeWallPolygon(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  thickness: number
) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len === 0) return [p1, p2, p2, p1];

  // вектор перпендикуляра
  const offsetX = (dy / len) * (thickness / 2);
  const offsetY = -(dx / len) * (thickness / 2);

  return [
    { x: p1.x + offsetX, y: p1.y + offsetY },
    { x: p2.x + offsetX, y: p2.y + offsetY },
    { x: p2.x - offsetX, y: p2.y - offsetY },
    { x: p1.x - offsetX, y: p1.y - offsetY },
  ];
}

export const SvgDrawMap = observer(
  ({
    selectedObjectType,
    currentFloor,
    mapObjects,
    isDeleteMode,
    handleDeleteMarker,
  }: SvgProps) => {
    const svgRef = useRef<SVGSVGElement | null>(null);

    useMarkerDrag(
      svgRef,
      currentFloor,
      officeStore.floors,
      officeStore.setFloors
    );

    const {
      isPanning,
      viewBox,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      handleZoom,
    } = useSvgPanZoom({
      svgRef,
      initialViewBox: { x: 0, y: 0, width: 1300, height: 600 },
    });

    // Преобразование координат SVG
    const getSvgCoordinates = useCallback(
      (event: React.MouseEvent<SVGSVGElement>) => {
        if (!svgRef.current) return { x: 0, y: 0 };

        const svg = svgRef.current;
        const point = svg.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;
        const svgPoint = point.matrixTransform(svg.getScreenCTM()?.inverse());

        return { x: svgPoint.x, y: svgPoint.y };
      },
      []
    );

    const {
      handleAddMarker,
      isDrawingWall,
      wallStartPoint,
      tempWall,
      setTempWall,
    } = useMarkers({
      floors: officeStore.floors,
      setFloors: officeStore.setFloors,
      currentFloor,
      getSvgCoordinates,
      makeWallPolygon,
      wallThickness,
    });

    // Движение мыши — предпросмотр
    const handleSvgMouseMove = useCallback(
      (event: React.MouseEvent<SVGSVGElement>) => {
        handleMouseMove(event);

        if (isDrawingWall && wallStartPoint && selectedObjectType === "wall") {
          const coords = getSvgCoordinates(event);
          const rectPoints = makeWallPolygon(
            wallStartPoint,
            coords,
            wallThickness
          );

          setTempWall({
            id: "preview_wall",
            points: rectPoints,
          });
        }
      },
      [handleMouseMove, isDrawingWall, wallStartPoint, selectedObjectType, getSvgCoordinates, setTempWall]
    );

    return (
      <svg
        ref={svgRef}
        width={1300}
        height={600}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
        style={{
          cursor:
            selectedObjectType
              ? "crosshair"
              : isPanning.current
              ? "grabbing"
              : "default",
        }}
        onClick={handleAddMarker(selectedObjectType!)}
        onWheel={handleZoom}
        onMouseDown={handleMouseDown}
        onMouseMove={handleSvgMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <defs>
          {/* сетка */}
          <pattern
            id="grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="object 20 0 L 0 0 0 20"
              fill="none"
              stroke="#e0e0e0"
              strokeWidth="4"
              opacity="0.5"
            />
          </pattern>

          {/* паттерн штриховки для стен */}
          <pattern
            id="hatchPattern"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line x1="0" y1="0" x2="0" y2="8" stroke="black" strokeWidth="2" />
          </pattern>
        </defs>

        {/* фон */}
        <rect width="10000" height="10000" fill="url(#grid)" x="0" y="0" />

        {/* временная стена при рисовании */}
        {isDrawingWall && tempWall && (
          <polygon
            points={tempWall.points
              .map((p: { x: number; y: number }) => `${p.x},${p.y}`)
              .join(" ")}
            stroke="black"
            fill="url(#hatchPattern)"
            strokeWidth="3"
            opacity="0.7"
          />
        )}

        {/* маркеры  и стена*/}
        {currentFloor?.objects.map((object) => {
          if (object.type === "wall") {
            // Отрисовка стен
            return (
              <polygon
                key={object.id}
                points={(object as WallMarker).points
                  .map((p) => `${p.x},${p.y}`)
                  .join(" ")}
                stroke="black"
                fill="url(#hatchPattern)"
                strokeWidth="3"
              />
            );
          } else {
            // Отрисовка обычных маркеров
            const obj = mapObjects.find((o) => o.id === object.type);
            return (
              <g key={object.id}>
                <image
                  className="marker"
                  id={object.id}
                  href={obj?.icon}
                  x={object.x}
                  y={object.y}
                  width={24}
                  height={24}
                  style={{
                    cursor: isDeleteMode ?"pointer":"move",
                  }}
                  onClick={
                    isDeleteMode ? () => handleDeleteMarker(object.id!) : undefined
                  }
                />
              </g>
            );
          }
        })}
      </svg>
    );
  }
);
