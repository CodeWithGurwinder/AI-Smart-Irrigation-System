import uuid
from typing import List, Optional

from shapely.geometry import shape

from app.core.exceptions import ForbiddenException, NotFoundException
from app.domain.enums import FarmStatus
from app.models.farm import Farm
from app.models.user import User
from app.repositories.farm_repository import FarmRepository
from app.schemas import BoundaryRequest, FarmCreateRequest, FarmResponse, FarmUpdateRequest, GeoJSONPoint
from app.utils.geo import geojson_to_wkb, wkb_to_geojson


def farm_to_response(farm: Farm) -> FarmResponse:
    boundary = wkb_to_geojson(farm.boundary)
    centroid = wkb_to_geojson(farm.centroid)
    data = {
        "id": farm.id,
        "owner_id": farm.owner_id,
        "name": farm.name,
        "description": farm.description,
        "boundary": boundary,
        "centroid": centroid,
        "area_hectares": farm.area_hectares,
        "state": farm.state,
        "district": farm.district,
        "village": farm.village,
        "soil_properties": farm.soil_properties or {},
        "status": farm.status,
        "created_at": farm.created_at,
        "updated_at": farm.updated_at,
    }
    return FarmResponse.model_validate(data)


class FarmService:
    def __init__(self, farm_repo: FarmRepository):
        self.farm_repo = farm_repo

    def list_farms(
        self,
        user: User,
        q: Optional[str] = None,
        status: Optional[FarmStatus] = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[List[FarmResponse], int]:
        if user.role.value == "admin":
            farms = self.farm_repo.list_all(q=q, offset=offset, limit=limit)
            total = self.farm_repo.count_all(q=q)
        else:
            farms = self.farm_repo.list_by_owner(user.id, q=q, status=status, offset=offset, limit=limit)
            total = self.farm_repo.count_by_owner(user.id, q=q, status=status)
        return [farm_to_response(f) for f in farms], total

    def get_farm(self, farm_id: uuid.UUID, user: User) -> FarmResponse:
        farm = self._get_accessible_farm(farm_id, user)
        return farm_to_response(farm)

    def create_farm(self, user: User, data: FarmCreateRequest) -> FarmResponse:
        farm = Farm(
            owner_id=user.id,
            name=data.name,
            description=data.description,
            state=data.state,
            district=data.district,
            village=data.village,
            area_hectares=data.area_hectares,
            soil_properties=data.soil_properties,
            status=FarmStatus.ACTIVE,
        )
        if data.boundary:
            farm.boundary = geojson_to_wkb(data.boundary.model_dump())
            geom = shape(data.boundary.model_dump())
            centroid = geom.centroid
            farm.centroid = geojson_to_wkb(
                {"type": "Point", "coordinates": [centroid.x, centroid.y]}
            )
            if not data.area_hectares:
                farm.area_hectares = abs(geom.area) * 111 * 111 * 0.01
        self.farm_repo.create(farm)
        self.farm_repo.commit()
        return farm_to_response(farm)

    def update_farm(self, farm_id: uuid.UUID, user: User, data: FarmUpdateRequest) -> FarmResponse:
        farm = self._get_owned_farm(farm_id, user)
        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(farm, key, value)
        self.farm_repo.update(farm)
        self.farm_repo.commit()
        return farm_to_response(farm)

    def delete_farm(self, farm_id: uuid.UUID, user: User) -> None:
        farm = self._get_owned_farm(farm_id, user)
        farm.status = FarmStatus.ARCHIVED
        self.farm_repo.update(farm)
        self.farm_repo.commit()

    def set_boundary(self, farm_id: uuid.UUID, user: User, data: BoundaryRequest) -> FarmResponse:
        farm = self._get_owned_farm(farm_id, user)
        farm.boundary = geojson_to_wkb(data.boundary.model_dump())
        geom = shape(data.boundary.model_dump())
        centroid = geom.centroid
        farm.centroid = geojson_to_wkb({"type": "Point", "coordinates": [centroid.x, centroid.y]})
        farm.area_hectares = abs(geom.area) * 111 * 111 * 0.01
        self.farm_repo.update(farm)
        self.farm_repo.commit()
        return farm_to_response(farm)

    def get_statistics(self, farm_id: uuid.UUID, user: User) -> dict:
        farm = self._get_accessible_farm(farm_id, user)
        return {
            "farm_id": str(farm.id),
            "name": farm.name,
            "area_hectares": farm.area_hectares,
            "status": farm.status.value,
            "active_crops": len([c for c in farm.crops if c.is_active]) if farm.crops else 0,
        }

    def _get_owned_farm(self, farm_id: uuid.UUID, user: User) -> Farm:
        farm = self.farm_repo.get_owned(farm_id, user.id)
        if not farm:
            raise NotFoundException("Farm", farm_id)
        return farm

    def _get_accessible_farm(self, farm_id: uuid.UUID, user: User) -> Farm:
        if user.role.value == "admin":
            farm = self.farm_repo.get_by_id(farm_id)
        else:
            farm = self.farm_repo.get_owned(farm_id, user.id)
        if not farm:
            raise NotFoundException("Farm", farm_id)
        return farm
