from sqlalchemy.orm import Session

from app.features.user.seed.users import seed_user
from app.runtime import get_engine


def main() -> None:
    with Session(get_engine()) as session, session.begin():
        seed_user(session)


if __name__ == "__main__":
    main()
