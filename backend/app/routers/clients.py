from typing import List
from fastapi import APIRouter, HTTPException
from app.models.client import ClientSummary, ClientDetail
from app.services.data_loader import DataStore

router = APIRouter(prefix="/clients", tags=["Clients"])

@router.get("", response_model=List[ClientSummary])
def list_clients():
    """List all clients with a short summary each."""
    store = DataStore.get_instance()
    return store.get_clients_summary()

@router.get("/{client_id}", response_model=ClientDetail)
def get_client(client_id: str):
    """Get a client's profile, call summaries, and feedback history."""
    store = DataStore.get_instance()
    client = store.get_client_by_id(client_id)
    if not client:
        raise HTTPException(status_code=404, detail=f"Client '{client_id}' not found.")
    return client
