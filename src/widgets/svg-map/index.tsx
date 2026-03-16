import { useMarkerDrag } from "@shared/hooks/useMarkerDrag";
import { observer } from "mobx-react-lite";
import { useCallback, useRef, useState } from "react";
import officeStore from "app/providers/store/office";
import type { Floor, MapObject } from "@entities/model/types";
import { useSvgPanZoom } from "@shared/hooks/useSvgPanZoom";
import { useMarkers } from "@shared/hooks/useMarkers";
import TagModal from "@features/add-tag";

export type SvgProps = {
  selectedObjectType: string | null;
  currentFloor: Floor;
  mapObjects: MapObject[];
  isDeleteMode: boolean;
  handleDeleteMarker: (markerId: string) => void;
};
export const SvgMap = observer(
  ({
    selectedObjectType,
    currentFloor,
    mapObjects,
    isDeleteMode,
    handleDeleteMarker,
  }: SvgProps) => {
    const [imageUrlCache, setImageUrlCache] = useState<Record<string, string>>(
      {}
    );
    const [openTagModal, setOpenTagModal] = useState<boolean>(false);
    const [labels, setLabels] = useState<string>('');
    const svgRef = useRef<SVGSVGElement | null>(null);
    const [objectId, setObjectId] = useState<string>('')
    useMarkerDrag(
      svgRef,
      currentFloor,
      officeStore.floors,
      officeStore.setFloors
    );

    const getCurrentFloorImageSrc = useCallback(() => {
      console.log("Current floor file:", currentFloor?.file);
      console.log("Is Blob:", currentFloor?.file instanceof Blob);
      console.log("Is File:", currentFloor?.file instanceof File);

      if (currentFloor?.file && currentFloor.file instanceof Blob) {
        const floorId = currentFloor.id;
        console.log("Creating URL for floor:", floorId);

        if (!imageUrlCache[floorId]) {
          const url = URL.createObjectURL(currentFloor.file);
          console.log("Created URL:", url);
          setImageUrlCache((prev) => ({ ...prev, [floorId]: url }));
          return url;
        }
        console.log("Using cached URL:", imageUrlCache[floorId]);
        return imageUrlCache[floorId];
      }
      console.log("No valid file found");
      return null;
    }, [currentFloor, imageUrlCache]);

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

    const { handleAddMarker} = useMarkers({
      floors: officeStore.floors,
      setFloors: officeStore.setFloors,
      currentFloor,
    });

    const handleAddObjectTag = async (id: string) => {
        const labels = officeStore.getObjectLabelsById(id)
        setLabels(labels);
        setObjectId(id);
        setOpenTagModal(true);
        return labels;
    };

    return (
      <>
      <svg
        ref={svgRef}
        width="100%"
        height={600}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`}
        style={{
          cursor: selectedObjectType
            ? "crosshair"
            : isPanning.current
            ? "grabbing"
            : "default",
        }}
        onClick={handleAddMarker(selectedObjectType!)}
        onWheel={handleZoom}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp} // сброс если ушли за пределы
      >
        <image
          href={getCurrentFloorImageSrc() || ""}
          x={0}
          y={0}
          width={1300}
          height={600}
        />
        {currentFloor?.objects.map((m, i) => {
          const obj = mapObjects.find((o) => o.id === m.type);
          return (
            <g key={i}>
              <image
                className="marker"
                id={m.id}
                href={obj?.icon}
                x={m.x}
                y={m.y}
                width={24}
                height={24}
                style={{
                  cursor: isDeleteMode ? "pointer" : "move",
                }}
                onClick={
                  isDeleteMode ? () => handleDeleteMarker(m.id!) : undefined
                }
                onDoubleClick={() => handleAddObjectTag(m.id!)}
              />
            </g>
          );
        })}
      </svg>
      <TagModal 
      objectId ={objectId}
      labels={labels} 
      openTagModal={openTagModal} 
      setOpenTagModal={setOpenTagModal} />
      </>
    );
  }
);

export default SvgMap;
