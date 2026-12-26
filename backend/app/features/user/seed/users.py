import os

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.features.user.models.persistence import User
from app.features.user.service.auth import hash_password


def seed_user(session: Session) -> None:
    username = os.getenv("AUTH_SEED_USERNAME", "").strip()
    password = os.getenv("AUTH_SEED_PASSWORD", "")
    display_name = os.getenv("AUTH_SEED_DISPLAY_NAME", "Dew Mist Admin").strip() or "Dew Mist Admin"
    if not username or not password:
        return

    session.execute(
        insert(User)
        .values(username=username, display_name=display_name, password_hash=hash_password(password))
        .on_conflict_do_nothing(index_elements=[User.username])
    )
