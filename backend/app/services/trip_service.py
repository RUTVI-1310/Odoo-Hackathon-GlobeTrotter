from psycopg import AsyncConnection
from typing import List, Dict, Any
from uuid import UUID
from datetime import date

from app.repositories.trip_repository import TripRepository
from app.repositories.section_repository import SectionRepository
from app.repositories.activity_repository import ActivityRepository
from app.schemas.trip import TripCreateRequest, TripUpdateRequest
from app.schemas.budget import TripBudgetResponse, BudgetBreakdown, SectionBudgetSummary
from app.core.exceptions import NotFoundError, ForbiddenError, AppException

class TripService:
    def __init__(self, db: AsyncConnection):
        self.trip_repo = TripRepository(db)
        self.section_repo = SectionRepository(db)
        self.activity_repo = ActivityRepository(db)
        
    def _compute_status(self, start_date: date, end_date: date) -> str:
        today = date.today()
        if today < start_date:
            return "upcoming"
        elif start_date <= today <= end_date:
            return "ongoing"
        else:
            return "completed"

    def _enhance_with_status(self, trip: Dict[str, Any]) -> Dict[str, Any]:
        trip["status"] = self._compute_status(trip["start_date"], trip["end_date"])
        return trip

    async def create(self, user_id: UUID, data: TripCreateRequest) -> Dict[str, Any]:
        if data.end_date < data.start_date:
            raise AppException("end_date cannot be before start_date", status_code=400)
            
        trip_data = data.model_dump(exclude_unset=True)
        trip = await self.trip_repo.create(user_id, trip_data)
        return self._enhance_with_status(trip)
        
    async def get_detail(self, user_id: UUID, trip_id: UUID) -> Dict[str, Any]:
        trip = await self.trip_repo.get_by_id(trip_id)
        if not trip:
            raise NotFoundError("Trip not found")
            
        if trip["user_id"] != user_id and not trip["is_public"]:
            raise ForbiddenError("You do not have access to this trip")
            
        return self._enhance_with_status(trip)
        
    async def list_for_user(self, user_id: UUID, status: str = None) -> List[Dict[str, Any]]:
        trips = await self.trip_repo.list_for_user(user_id)
        enhanced_trips = [self._enhance_with_status(t) for t in trips]
        
        if status:
            return [t for t in enhanced_trips if t["status"] == status]
        return enhanced_trips
        
    async def update(self, user_id: UUID, trip_id: UUID, data: TripUpdateRequest) -> Dict[str, Any]:
        trip = await self.trip_repo.get_by_id(trip_id)
        if not trip:
            raise NotFoundError("Trip not found")
            
        if trip["user_id"] != user_id:
            raise ForbiddenError("You do not have permission to modify this trip")
            
        update_data = data.model_dump(exclude_unset=True)
        if not update_data:
            return self._enhance_with_status(trip)
            
        if "start_date" in update_data or "end_date" in update_data:
            new_start = update_data.get("start_date", trip["start_date"])
            new_end = update_data.get("end_date", trip["end_date"])
            if new_end < new_start:
                raise AppException("end_date cannot be before start_date", status_code=400)
                
        updated_trip = await self.trip_repo.update(trip_id, update_data)
        return self._enhance_with_status(updated_trip)
        
    async def delete(self, user_id: UUID, trip_id: UUID) -> None:
        trip = await self.trip_repo.get_by_id(trip_id)
        if not trip:
            raise NotFoundError("Trip not found")
            
        if trip["user_id"] != user_id:
            raise ForbiddenError("You do not have permission to delete this trip")
            
        await self.trip_repo.delete(trip_id)

    async def get_itinerary(self, user_id: UUID, trip_id: UUID) -> Dict[str, Any]:
        trip = await self.get_detail(user_id, trip_id)
        sections = await self.trip_repo.get_aggregated_itinerary(trip_id)
        
        itinerary = []
        for section in sections:
            days = section.pop("days", [])
            itinerary.append({
                "section": section,
                "days": days
            })
            
        return {"trip": trip, "itinerary": itinerary}

    async def get_budget(self, user_id: UUID, trip_id: UUID) -> TripBudgetResponse:
        trip = await self.get_detail(user_id, trip_id)
        section_aggregations = await self.trip_repo.get_aggregated_budget(trip_id)
        
        total_allocated = 0.0
        total_cost = 0.0
        trip_breakdown = {"transport": 0.0, "stay": 0.0, "activities": 0.0, "meals": 0.0, "other": 0.0}
        
        section_summaries = []
        
        for section in section_aggregations:
            allocated = float(section.get("allocated_budget") or 0.0)
            actual_cost = float(section.get("actual_cost") or 0.0)
            
            total_allocated += allocated
            total_cost += actual_cost
            
            section_breakdown = {
                "transport": float(section.get("transport") or 0.0),
                "stay": float(section.get("stay") or 0.0),
                "activities": float(section.get("activities") or 0.0),
                "meals": float(section.get("meals") or 0.0),
                "other": float(section.get("other") or 0.0)
            }
            
            for k, v in section_breakdown.items():
                trip_breakdown[k] += v
                    
            section_summaries.append(SectionBudgetSummary(
                section_id=str(section["section_id"]),
                section_title=section["section_title"],
                allocated_budget=allocated,
                actual_cost=actual_cost,
                breakdown=BudgetBreakdown(**section_breakdown)
            ))
            
        return TripBudgetResponse(
            trip_id=str(trip_id),
            total_allocated=total_allocated,
            total_cost=total_cost,
            breakdown=BudgetBreakdown(**trip_breakdown),
            sections=section_summaries
        )
