"""Seed crop types and admin user."""

from app.core.security import hash_password
from app.domain.enums import UserRole
from app.infrastructure.database import SessionLocal
from app.models.farm import CropType
from app.models.user import User

CROP_TYPES = [
    ("rice", "Oryza sativa", 1200),
    ("wheat", "Triticum aestivum", 450),
    ("cotton", "Gossypium hirsutum", 700),
    ("maize", "Zea mays", 500),
    ("sugarcane", "Saccharum officinarum", 1500),
    ("soybean", "Glycine max", 450),
    ("vegetables", "Mixed", 350),
]

STAGES = ["seedling", "vegetative", "flowering", "maturity", "harvest_ready"]


def seed():
    db = SessionLocal()
    try:
        if db.query(CropType).count() == 0:
            for name, scientific, water in CROP_TYPES:
                db.add(
                    CropType(
                        name=name,
                        scientific_name=scientific,
                        growth_stages=STAGES,
                        kc_coefficients={"vegetative": 1.0, "flowering": 1.2, "maturity": 0.8},
                        water_requirement_base=water,
                    )
                )

        admin = db.query(User).filter(User.email == "admin@agripulse.ai").first()
        if not admin:
            db.add(
                User(
                    email="admin@agripulse.ai",
                    password_hash=hash_password("admin12345"),
                    full_name="Platform Admin",
                    role=UserRole.ADMIN,
                    email_verified=True,
                    is_active=True,
                )
            )

        farmer = db.query(User).filter(User.email == "farmer@agripulse.ai").first()
        if not farmer:
            db.add(
                User(
                    email="farmer@agripulse.ai",
                    password_hash=hash_password("farmer12345"),
                    full_name="Demo Farmer",
                    role=UserRole.FARMER,
                    email_verified=True,
                    phone="+919876543210",
                    phone_verified=True,
                    is_active=True,
                )
            )

        db.commit()
        print("Seed data applied successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
