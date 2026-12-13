from sqlalchemy import Column, String, Integer, DateTime, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from typing import Union

from  model import Base, Comment


class Media(Base):
    __tablename__ = 'media'

    id = Column("pk_media", Integer, primary_key=True)
    name = Column(String(140), unique=True)
    category = Column(String(50))
    progress = Column(Integer)
    complete = Column(Integer, default=0) 
    date = Column(DateTime, default=datetime.now)

    comments = relationship("Comment",back_populates="media", cascade="all, delete-orphan")

    def __init__(self, name:str, category:str, progress:int, complete:int,
                 date:Union[DateTime, None] = None):
        """Creates a Media 

        Arguments:
            name: name of the media.
            category: category of the media (e.g., Manga, Series, Movie, Book).
            progress: current progress (e.g., chapters read, episodes watched).
            complete: have finished the media? (0 for no, 1 for yes).
            date: start date (dd-mm-yyyy)."""
        
        self.name = name
        self.category = category
        self.progress = progress
        self.complete = complete
        self.date = date

    def add_comment(self, comment:Comment):
        """ Adds a new comment to the media."""

        self.comments.append(comment)

    def remove_comment(self, comment:Comment):
        """ Removes a comment from the media."""

        self.comments.remove(comment)