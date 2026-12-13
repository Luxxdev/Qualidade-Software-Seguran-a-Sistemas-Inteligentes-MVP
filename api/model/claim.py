from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String

from model.base import Base


class Claim(Base):
    """A customer record with the 15 model features and the predicted outcome."""

    __tablename__ = 'claim'

    id = Column("pk_claim", Integer, primary_key=True)
    name = Column(String(140), unique=True)

    age = Column(Integer)
    gender = Column(Integer)
    driving_experience = Column(Integer)
    education = Column(Integer)
    income = Column(Integer)
    credit_score = Column(Float)
    vehicle_ownership = Column(Integer)
    vehicle_year = Column(Integer)
    married = Column(Integer)
    children = Column(Integer)
    annual_mileage = Column(Float)
    vehicle_type = Column(Integer)
    speeding_violations = Column(Integer)
    duis = Column(Integer)
    past_accidents = Column(Integer)

    outcome = Column(Integer)
    date = Column(DateTime, default=datetime.now)

    def __init__(self, name: str, features: dict, outcome: int):
        """Creates a Claim record

        Arguments:
            name: label that identifies the record (can be a pseudonym).
            features: the 15 model features, keyed by column name.
            outcome: predicted class (0 = no claim, 1 = claim).
        """
        self.name = name
        for feature, value in features.items():
            setattr(self, feature, value)
        self.outcome = outcome
