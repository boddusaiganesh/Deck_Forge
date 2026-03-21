"""
Collaboration API Routes
"""

import uuid
import logging
from datetime import datetime
from typing import List, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.services.database import get_connection, UserStorage
from app.services.auth_service import get_current_user, User
from app.services.notification_service import NotificationServiceWrapper

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["collaboration"])


class InviteCollaboratorRequest(BaseModel):
    email: str
    role: Literal["editor", "viewer", "commenter"] = "viewer"


class UpdateCollaboratorRequest(BaseModel):
    role: Literal["editor", "viewer", "commenter"]


def get_notification_service():
    conn = get_connection()
    return NotificationServiceWrapper(conn)


@router.get("/decks/{deck_id}/collaborators")
async def list_collaborators(
    deck_id: str,
    current_user: User = Depends(get_current_user)
):
    """List all collaborators for a deck."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Verify access
    cursor.execute("SELECT user_id FROM presentations WHERE id = ?", (deck_id,))
    deck = cursor.fetchone()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    
    owner_id = deck[0]
    
    # Check if user is owner or collaborator
    if owner_id != current_user.id:
        cursor.execute("""
            SELECT role FROM deck_collaborators 
            WHERE deck_id = ? AND user_id = ?
        """, (deck_id, current_user.id))
        if not cursor.fetchone():
            raise HTTPException(status_code=403, detail="Not authorized")
    
    # Get collaborators
    cursor.execute("""
        SELECT dc.*, u.name, u.email, u.avatar_url
        FROM deck_collaborators dc
        LEFT JOIN users u ON dc.user_id = u.id
        WHERE dc.deck_id = ?
    """, (deck_id,))
    
    collaborators = []
    for row in cursor.fetchall():
        collaborators.append({
            "id": row[0],
            "deck_id": row[1],
            "user_id": row[2],
            "role": row[3],
            "invited_by": row[4],
            "invited_at": row[5],
            "accepted_at": row[6],
            "user_name": row[7],
            "user_email": row[8],
            "user_avatar": row[9],
            "online": False
        })
    
    # Add owner
    owner = UserStorage.get_by_id(owner_id)
    if owner:
        collaborators.insert(0, {
            "id": "owner",
            "deck_id": deck_id,
            "user_id": owner_id,
            "role": "owner",
            "invited_by": owner_id,
            "invited_at": owner.get("created_at", ""),
            "accepted_at": owner.get("created_at", ""),
            "user_name": owner.get("name"),
            "user_email": owner.get("email"),
            "user_avatar": owner.get("avatar_url"),
            "online": False
        })
    
    return collaborators


@router.post("/decks/{deck_id}/collaborators")
async def invite_collaborator(
    deck_id: str,
    request: InviteCollaboratorRequest,
    current_user: User = Depends(get_current_user),
    notification_service: NotificationServiceWrapper = Depends(get_notification_service)
):
    """Invite a collaborator to a deck."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Verify ownership
    cursor.execute("SELECT user_id FROM presentations WHERE id = ?", (deck_id,))
    deck = cursor.fetchone()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    if deck[0] != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can invite collaborators")
    
    # Find user by email
    invitee = UserStorage.get_by_email(request.email)
    if not invitee:
        raise HTTPException(status_code=404, detail="User not found")
    
    invitee_id = invitee["id"]
    
    # Check if already a collaborator
    cursor.execute("""
        SELECT id FROM deck_collaborators WHERE deck_id = ? AND user_id = ?
    """, (deck_id, invitee_id))
    if cursor.fetchone():
        raise HTTPException(status_code=400, detail="User is already a collaborator")
    
    # Create collaboration
    collab_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()
    
    cursor.execute("""
        INSERT INTO deck_collaborators (id, deck_id, user_id, role, invited_by, invited_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (collab_id, deck_id, invitee_id, request.role, current_user.id, now))
    conn.commit()
    
    # Send notification
    await notification_service.notify_collaboration_invite(
        invitee_id=invitee_id,
        inviter_name=current_user.name,
        deck_title="",  # Would need to fetch
        deck_id=deck_id,
        role=request.role
    )
    
    return {
        "id": collab_id,
        "deck_id": deck_id,
        "user_id": invitee_id,
        "role": request.role,
        "invited_by": current_user.id,
        "invited_at": now
    }


@router.put("/collaborators/{collaborator_id}")
async def update_collaborator_role(
    collaborator_id: str,
    request: UpdateCollaboratorRequest,
    current_user: User = Depends(get_current_user)
):
    """Update a collaborator's role."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Get collaborator info
    cursor.execute("""
        SELECT dc.deck_id, p.user_id 
        FROM deck_collaborators dc
        JOIN presentations p ON dc.deck_id = p.id
        WHERE dc.id = ?
    """, (collaborator_id,))
    
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Collaborator not found")
    
    if row[1] != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can update roles")
    
    cursor.execute("""
        UPDATE deck_collaborators SET role = ? WHERE id = ?
    """, (request.role, collaborator_id))
    conn.commit()
    
    return {"id": collaborator_id, "role": request.role}


@router.delete("/collaborators/{collaborator_id}")
async def remove_collaborator(
    collaborator_id: str,
    current_user: User = Depends(get_current_user)
):
    """Remove a collaborator."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Get collaborator info
    cursor.execute("""
        SELECT dc.deck_id, p.user_id 
        FROM deck_collaborators dc
        JOIN presentations p ON dc.deck_id = p.id
        WHERE dc.id = ?
    """, (collaborator_id,))
    
    row = cursor.fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Collaborator not found")
    
    if row[1] != current_user.id:
        raise HTTPException(status_code=403, detail="Only owner can remove collaborators")
    
    cursor.execute("DELETE FROM deck_collaborators WHERE id = ?", (collaborator_id,))
    conn.commit()
    
    return {"status": "removed"}
