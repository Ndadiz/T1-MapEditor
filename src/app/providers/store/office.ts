import type { Floor } from "@entities/model/types";
import { makeAutoObservable } from "mobx";

class Office {
  name = "";
  address = "";
  floors: Floor[] = [{ id: ``, floorNumber: 1, objects: [], file: null }];
  constructor() {
    makeAutoObservable(this, {}, { deep: true });
  }

  setName(name: string) {
    this.name = name;
  }

  setAddress(address: string) {
    this.address = address;
  }

  setFloors = (floors: Floor[]) => {
    this.floors = floors;
  };

  
  setObjectLabels = (objectId: string, labels: string) => {
    for (const floor of this.floors) {
      const object = floor.objects.find((obj) => obj.id === objectId);
      if (object) {
        object.label = labels;
        break;
      }
    }
  };

  checkObjectById = (id: string) => {
    return this.floors.some((floor) =>
      floor.objects.some((obj) => obj.id === id)
    );
  };

  getObjectLabelsById = (objectId: string) => {
    for (const floor of this.floors) {
      const object = floor.objects.find((obj) => obj.id === objectId);
      if (object) {
        return object.label;
      }
    }
    return "";
  };

  addFloor(floor: Floor) {
    this.floors.push(floor);
  }

  removeFloor(floorId: string) {
    this.floors = this.floors.filter((floor) => floor.id !== floorId);
  }

  getFloorById(id: string) {
    return this.floors.find((floor) => floor.id === id);
  }

  get getFloors() {
    return this.floors.map((floor) => ({
      floorNumber: floor.floorNumber,
      objects: floor.objects.map((obj) => ({
        type: obj.type,
        x: obj.x,
        y: obj.y,
        label: obj.label
      })),
    }));
  }

  get getFloorsFiles() {
    return this.floors.map((floor) => ({
      id: floor.id,
      file: floor.file,
    }));
  }

  get floorsCount() {
    return this.floors.length;
  }

  updateFloorFile(floorId: string, file: Blob | null) {
    const floor = this.floors.find((f) => f.id === floorId);
    if (floor) {
      floor.file = file;
    }
  }
}

export default new Office();
