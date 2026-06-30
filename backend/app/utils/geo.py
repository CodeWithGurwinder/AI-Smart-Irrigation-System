from typing import Any, Dict, List, Optional

from geoalchemy2.shape import from_shape, to_shape
from shapely.geometry import mapping, shape


def geojson_to_wkb(geojson: Dict[str, Any]):
    geom = shape(geojson)
    return from_shape(geom, srid=4326)


def wkb_to_geojson(wkb_element) -> Optional[Dict[str, Any]]:
    if wkb_element is None:
        return None
    return mapping(to_shape(wkb_element))


def point_geojson(lng: float, lat: float) -> Dict[str, Any]:
    return {"type": "Point", "coordinates": [lng, lat]}
