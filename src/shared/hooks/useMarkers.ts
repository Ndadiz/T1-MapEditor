import type { Floor, WallMarker } from "@entities/model/types";
import { useState } from "react";

type MarkerProps = {
    floors: Floor[], 
    setFloors: (floors: Floor[]) => void, 
    currentFloor: Floor,
    getSvgCoordinates?: (event: React.MouseEvent<SVGSVGElement>) => { x: number; y: number };
    makeWallPolygon?: (start: { x: number; y: number }, end: { x: number; y: number }, thickness: number) => { x: number; y: number }[];
    wallThickness?: number;
}

type Polygon = {
  id: string;
  points: { x: number; y: number }[];
};

export function useMarkers({
    floors, 
    setFloors, 
    currentFloor, 
    getSvgCoordinates, 
    makeWallPolygon, 
    wallThickness,
}: MarkerProps) {

  const [isDrawingWall, setIsDrawingWall] = useState(false);
  const [wallStartPoint, setWallStartPoint] = useState<{ x: number; y: number } | null>(null);
  const [tempWall, setTempWall] = useState<Polygon | null>(null);

  const handleAddMarker = (selectedObjectType: string) => {
    return (e: React.MouseEvent<SVGSVGElement>) => {
      if (!selectedObjectType) return;

      if (selectedObjectType === "wall") {
        e.stopPropagation();
        let coords = { x: 0, y: 0 }
        if( getSvgCoordinates){
          coords = getSvgCoordinates(e);
        }
        if (!isDrawingWall) {
          // первый клик — начало стены
          setIsDrawingWall(true);
          setWallStartPoint(coords);
          setTempWall({
            id: `wall_${Date.now()}`,
            points: [],
          });
        } else {
          // второй клик — конец стены
          if (wallStartPoint) {
            const rectPoints = makeWallPolygon!(
              wallStartPoint,
              coords,
              wallThickness!
            );

            const wallMarker: WallMarker = {
              id: `wall_${Date.now()}`,
              x: wallStartPoint.x,
              y: wallStartPoint.y,
              type: "wall",
              points: rectPoints,
              endPoint: coords,
              thickness: wallThickness,
              label:''
            };

            setFloors(
              floors.map((floor) =>
                floor.id === currentFloor.id
                  ? {
                      ...floor,
                      objects: [...floor.objects, wallMarker],

                    }
                  : floor
              )
            );

            setIsDrawingWall(false);
            setWallStartPoint(null);
            setTempWall(null);
          }
        }
        return;
      }

      // Обычные маркеры
      const svg = e.currentTarget;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;

      const CTM = svg.getScreenCTM();
      if (!CTM) return;

      const svgP = pt.matrixTransform(CTM.inverse());
      
      setFloors(
        floors.map((floor) =>
          floor.id === currentFloor.id
            ? {
                ...floor,
                objects: [
                  ...floor.objects,
                  {
                    id: `${Date.now()}`,
                    x: svgP.x - 12,
                    y: svgP.y - 12,
                    type: selectedObjectType,
                    label:''
                  },
                ],
              }
            : floor
        )
      );

    };
  };


  return {
    handleAddMarker,
    isDrawingWall,
    setIsDrawingWall,
    wallStartPoint,
    setWallStartPoint,
    tempWall,
    setTempWall
  };
}