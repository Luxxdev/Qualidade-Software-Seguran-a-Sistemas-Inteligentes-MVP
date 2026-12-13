from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship

from typing import Union

from  model import Base


class Comment(Base):
    __tablename__ = 'comment'

    id = Column(Integer, primary_key=True)
    text = Column(String(5000))

    media_id = Column(Integer, ForeignKey("media.pk_media"), nullable=False)
    
    media = relationship("Media", back_populates="comments")

    def __init__(self, text:str):
        """Create a Comment

        Arguments:
            text: the comment content."""
        
        self.text = text
        
