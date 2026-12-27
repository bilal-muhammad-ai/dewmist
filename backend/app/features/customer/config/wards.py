WARD_NAMES: tuple[str, ...] = tuple(f"Ward {number}" for number in range(1, 11))
ALLOWED_WARD_NAMES: frozenset[str] = frozenset(WARD_NAMES)
