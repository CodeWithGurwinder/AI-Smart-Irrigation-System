from math import ceil
from typing import Any, Generic, List, Optional, TypeVar

from pydantic import BaseModel, Field

T = TypeVar("T")


class PaginationMeta(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class ApiResponse(BaseModel, Generic[T]):
    success: bool = True
    data: T
    meta: Optional[PaginationMeta] = None
    message: str = "OK"


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: List[str] = Field(default_factory=list)


class ErrorResponse(BaseModel):
    success: bool = False
    error: ErrorDetail


def build_pagination_meta(page: int, limit: int, total: int) -> PaginationMeta:
    total_pages = ceil(total / limit) if limit > 0 else 0
    return PaginationMeta(page=page, limit=limit, total=total, total_pages=total_pages)


def success_response(
    data: Any,
    message: str = "OK",
    meta: Optional[PaginationMeta] = None,
) -> dict:
    return ApiResponse(data=data, message=message, meta=meta).model_dump()
