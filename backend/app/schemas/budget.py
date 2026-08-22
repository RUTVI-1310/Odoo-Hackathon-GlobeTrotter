from pydantic import BaseModel
from typing import List

class BudgetBreakdown(BaseModel):
    transport: float
    stay: float
    activities: float
    meals: float
    other: float

class SectionBudgetSummary(BaseModel):
    section_id: str
    section_title: str
    allocated_budget: float
    actual_cost: float
    breakdown: BudgetBreakdown

class TripBudgetResponse(BaseModel):
    trip_id: str
    total_allocated: float
    total_cost: float
    breakdown: BudgetBreakdown
    sections: List[SectionBudgetSummary]
