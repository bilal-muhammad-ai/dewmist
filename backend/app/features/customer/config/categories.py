CATEGORY_NAMES: tuple[str, ...] = (
    "residential",
    "shop",
    "institute",
    "distributor",
    "corporate",
    "other",
)
ALLOWED_CATEGORY_NAMES: frozenset[str] = frozenset(CATEGORY_NAMES)

PREFERRED_DELIVERY_TIMES: tuple[str, ...] = ("morning", "afternoon", "evening")
ALLOWED_PREFERRED_DELIVERY_TIMES: frozenset[str] = frozenset(PREFERRED_DELIVERY_TIMES)
