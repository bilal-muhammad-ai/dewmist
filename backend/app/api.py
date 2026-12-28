from fastapi import APIRouter, Depends

from app.features.customer.api.customers import router as customer_router
from app.features.user.api.auth import get_current_user

private_api = APIRouter(dependencies=[Depends(get_current_user)])
private_api.include_router(customer_router)
