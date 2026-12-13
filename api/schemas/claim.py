from datetime import datetime
from typing import List

from pydantic import BaseModel, Field, field_validator

from model.claim import Claim
from model.predictor import FEATURES


class ClaimSchema(BaseModel):
    """ Defines how a new customer record to be evaluated should be represented.

    Categorical features use the same numeric codes as the notebook."""

    name: str = Field("Customer A", min_length=1, max_length=140,
                      description="Label that identifies the record (can be a pseudonym)")
    age: int = Field(1, ge=0, le=3, description="0: 16-25, 1: 26-39, 2: 40-64, 3: 65+")
    gender: int = Field(0, ge=0, le=1, description="0: female, 1: male")
    driving_experience: int = Field(1, ge=0, le=3, description="0: 0-9y, 1: 10-19y, 2: 20-29y, 3: 30y+")
    education: int = Field(1, ge=0, le=2, description="0: none, 1: high school, 2: university")
    income: int = Field(2, ge=0, le=3,
                        description="0: poverty, 1: working class, 2: middle class, 3: upper class")
    credit_score: float = Field(0.5, ge=0, le=1, description="Credit score from 0 to 1")
    vehicle_ownership: int = Field(1, ge=0, le=1, description="0: no, 1: yes")
    vehicle_year: int = Field(0, ge=0, le=1, description="0: before 2015, 1: after 2015")
    married: int = Field(0, ge=0, le=1, description="0: no, 1: yes")
    children: int = Field(0, ge=0, le=1, description="0: no, 1: yes")
    annual_mileage: float = Field(12000, ge=0, le=100000, description="Miles driven per year")
    vehicle_type: int = Field(0, ge=0, le=1, description="0: sedan, 1: sports car")
    speeding_violations: int = Field(0, ge=0, le=50)
    duis: int = Field(0, ge=0, le=20, description="Driving under the influence records")
    past_accidents: int = Field(0, ge=0, le=50)

    @field_validator('name', mode='before')
    @classmethod
    def convert_text_to_string(cls, v):
        """Ensure text is always a stripped string, even if a number is passed"""
        return str(v).strip()

    def features(self) -> dict:
        """Returns only the model features, in the training column order."""
        return {feature: getattr(self, feature) for feature in FEATURES}


class SearchClaimSchema(BaseModel):
    """ Defines how the search structure should be. The search will be done only based on the record name."""

    name: str = "Customer A"


class ClaimViewSchema(ClaimSchema):
    """ Defines how a record will be returned, with the predicted outcome."""

    id: int = 1
    outcome: int = Field(0, description="Prediction: 0 = no claim, 1 = claim")
    date: str = "13-12-2026"


class ClaimsListSchema(BaseModel):
    """ Defines how a list of records will be returned."""

    claims: List[ClaimViewSchema]


class ClaimDeleteSchema(BaseModel):
    """ Defines how the data structure should be returned after a delete request."""

    message: str = "Record removed"
    claim: ClaimViewSchema


def show_claims(claims: List[Claim]):
    """ Returns a representation of the records following the schema defined in ClaimsListSchema."""

    return {"claims": [show_claim(claim) for claim in claims]}


def show_claim(claim: Claim):
    """ Returns a representation of the record following the schema defined in ClaimViewSchema."""

    result = {"id": claim.id, "name": claim.name}
    result.update({feature: getattr(claim, feature) for feature in FEATURES})
    result["outcome"] = claim.outcome
    result["date"] = datetime.strftime(claim.date, "%d-%m-%Y")
    return result
