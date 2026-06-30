import uuid

from fastapi import APIRouter, Depends

from app.core.dependencies import (
    CurrentUser,
    get_crop_type_repo,
    get_farm_crop_repo,
    get_farm_repo,
    get_user_repo,
)
from app.core.pagination import PaginationParams
from app.core.responses import build_pagination_meta, success_response
from app.domain.enums import FarmStatus
from app.repositories.farm_repository import CropTypeRepository, FarmCropRepository, FarmRepository
from app.repositories.user_repository import UserRepository
from app.schemas import (
    BoundaryRequest,
    CropTypeResponse,
    FarmCreateRequest,
    FarmCropCreateRequest,
    FarmCropResponse,
    FarmCropUpdateRequest,
    FarmUpdateRequest,
    UserResponse,
    UserUpdateRequest,
)
from app.services.farm_service import FarmService
from app.services.platform_service import CropService

router = APIRouter(tags=["Users & Farms"])


def get_farm_service(farm_repo: FarmRepository = Depends(get_farm_repo)) -> FarmService:
    return FarmService(farm_repo)


def get_crop_service(
    crop_type_repo: CropTypeRepository = Depends(get_crop_type_repo),
    farm_crop_repo: FarmCropRepository = Depends(get_farm_crop_repo),
    farm_repo: FarmRepository = Depends(get_farm_repo),
) -> CropService:
    return CropService(crop_type_repo, farm_crop_repo, farm_repo)


@router.patch("/users/me", response_model=dict, summary="Update current user profile")
def update_profile(
    data: UserUpdateRequest,
    current_user: CurrentUser,
    user_repo: UserRepository = Depends(get_user_repo),
):
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(current_user, key, value)
    user_repo.update(current_user)
    user_repo.commit()
    return success_response(UserResponse.model_validate(current_user).model_dump(), "Profile updated")


@router.get("/farms", response_model=dict, summary="List farms")
def list_farms(
    current_user: CurrentUser,
    pagination: PaginationParams = Depends(),
    status: str | None = None,
    service: FarmService = Depends(get_farm_service),
):
    farm_status = FarmStatus(status) if status else None
    farms, total = service.list_farms(
        current_user, q=pagination.q, status=farm_status, offset=pagination.offset, limit=pagination.limit
    )
    meta = build_pagination_meta(pagination.page, pagination.limit, total)
    return success_response([f.model_dump(mode="json") for f in farms], meta=meta)


@router.post("/farms", response_model=dict, summary="Create farm", status_code=201)
def create_farm(data: FarmCreateRequest, current_user: CurrentUser, service: FarmService = Depends(get_farm_service)):
    farm = service.create_farm(current_user, data)
    return success_response(farm.model_dump(mode="json"), "Farm created")


@router.get("/farms/{farm_id}", response_model=dict, summary="Get farm details")
def get_farm(farm_id: uuid.UUID, current_user: CurrentUser, service: FarmService = Depends(get_farm_service)):
    farm = service.get_farm(farm_id, current_user)
    return success_response(farm.model_dump(mode="json"))


@router.patch("/farms/{farm_id}", response_model=dict, summary="Update farm")
def update_farm(
    farm_id: uuid.UUID,
    data: FarmUpdateRequest,
    current_user: CurrentUser,
    service: FarmService = Depends(get_farm_service),
):
    farm = service.update_farm(farm_id, current_user, data)
    return success_response(farm.model_dump(mode="json"), "Farm updated")


@router.delete("/farms/{farm_id}", response_model=dict, summary="Delete farm")
def delete_farm(farm_id: uuid.UUID, current_user: CurrentUser, service: FarmService = Depends(get_farm_service)):
    service.delete_farm(farm_id, current_user)
    return success_response(None, "Farm archived")


@router.put("/farms/{farm_id}/boundary", response_model=dict, summary="Set farm boundary")
def set_boundary(
    farm_id: uuid.UUID,
    data: BoundaryRequest,
    current_user: CurrentUser,
    service: FarmService = Depends(get_farm_service),
):
    farm = service.set_boundary(farm_id, current_user, data)
    return success_response(farm.model_dump(mode="json"), "Boundary updated")


@router.get("/farms/{farm_id}/boundary", response_model=dict, summary="Get farm boundary")
def get_boundary(farm_id: uuid.UUID, current_user: CurrentUser, service: FarmService = Depends(get_farm_service)):
    farm = service.get_farm(farm_id, current_user)
    return success_response({"boundary": farm.boundary.model_dump() if farm.boundary else None})


@router.get("/farms/{farm_id}/statistics", response_model=dict, summary="Get farm statistics")
def farm_statistics(
    farm_id: uuid.UUID, current_user: CurrentUser, service: FarmService = Depends(get_farm_service)
):
    return success_response(service.get_statistics(farm_id, current_user))


@router.get("/crop-types", response_model=dict, summary="List crop types")
def list_crop_types(
    current_user: CurrentUser,
    service: CropService = Depends(get_crop_service),
):
    return success_response([c.model_dump(mode="json") for c in service.list_crop_types()])


@router.get("/farms/{farm_id}/crops", response_model=dict, summary="List crops on farm")
def list_farm_crops(
    farm_id: uuid.UUID,
    current_user: CurrentUser,
    service: CropService = Depends(get_crop_service),
):
    crops = service.list_farm_crops(farm_id, current_user)
    return success_response([c.model_dump(mode="json") for c in crops])


@router.post("/farms/{farm_id}/crops", response_model=dict, summary="Add crop to farm", status_code=201)
def add_farm_crop(
    farm_id: uuid.UUID,
    data: FarmCropCreateRequest,
    current_user: CurrentUser,
    service: CropService = Depends(get_crop_service),
):
    crop = service.add_crop(farm_id, current_user, data)
    return success_response(crop.model_dump(mode="json"), "Crop added")


@router.patch("/farms/{farm_id}/crops/{crop_id}", response_model=dict, summary="Update farm crop")
def update_farm_crop(
    farm_id: uuid.UUID,
    crop_id: uuid.UUID,
    data: FarmCropUpdateRequest,
    current_user: CurrentUser,
    service: CropService = Depends(get_crop_service),
):
    crop = service.update_crop(farm_id, crop_id, current_user, data)
    return success_response(crop.model_dump(mode="json"), "Crop updated")


@router.delete("/farms/{farm_id}/crops/{crop_id}", response_model=dict, summary="Remove farm crop")
def remove_farm_crop(
    farm_id: uuid.UUID,
    crop_id: uuid.UUID,
    current_user: CurrentUser,
    service: CropService = Depends(get_crop_service),
):
    service.remove_crop(farm_id, crop_id, current_user)
    return success_response(None, "Crop removed")
