from typing import Optional

from fastapi import Query


class PaginationParams:
    def __init__(
        self,
        page: int = Query(1, ge=1, description="Page number"),
        limit: int = Query(20, ge=1, le=100, description="Items per page"),
        sort: Optional[str] = Query(None, description="Sort field, prefix with - for desc"),
        q: Optional[str] = Query(None, description="Search query"),
    ):
        self.page = page
        self.limit = limit
        self.sort = sort
        self.q = q
        self.offset = (page - 1) * limit

    @property
    def is_desc(self) -> bool:
        return bool(self.sort and self.sort.startswith("-"))

    @property
    def sort_field(self) -> Optional[str]:
        if not self.sort:
            return None
        return self.sort.lstrip("-")
