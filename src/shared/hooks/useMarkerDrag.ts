import { useEffect } from "react";
import * as d3 from "d3";
import type { Floor, Marker } from "@entities/model/types";
import React from 'react'

export const useMarkerDrag = (
  svgRef: React.RefObject<SVGSVGElement | null>,
  currentFloor: Floor,
  floors: Floor[],
  setFloors: (floors: Floor[]) => void 
) => {
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);

    const dragBehavior = d3.drag<SVGImageElement, Marker>()
      .on("drag", function (event) {
        d3.select(this)
          .attr("x", event.x)
          .attr("y", event.y);
      })
      .on("end", function (event) {
        const index = d3.select(this).attr("data-index");

        
        setFloors(
          floors.map(floor =>
            floor.id === currentFloor.id
              ? {
                  ...floor,
                  objects: floor.objects.map((object, i) =>
                    i.toString() === index
                      ? { ...object, x: event.x, y: event.y }
                      : object
                  ),
                }
              : floor
          )
        );
      });

    svg
      .selectAll<SVGImageElement, Marker>("image.marker")
      .data(currentFloor.objects)
      .attr("data-index", (_, i) => i)
      .call(dragBehavior);

    return () => {
      svg.selectAll("image.marker").on(".drag", null);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgRef, currentFloor.id, setFloors, currentFloor.objects]);
};

