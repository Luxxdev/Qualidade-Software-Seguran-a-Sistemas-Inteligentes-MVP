from pydantic import BaseModel, field_validator
from typing import Optional, List
from model.media import Media
from schemas.comment import show_comment
from datetime import datetime

from schemas import CommentSchema

class MediaSchema(BaseModel):
    """ Defines how a new media to be inserted should be represented."""

    name: str = "Media name"
    category: str = "Book"
    progress: int = 0
    complete: int = 0
    date: Optional[str] = "10-10-2010"
    
    @field_validator('name','category', mode='before')
    @classmethod
    def convert_text_to_string(cls, v):
        """Ensure text is always a string, even if a number is passed"""
        return str(v)

class SearchMediaSchema(BaseModel):
    """ Defines how the search structure should be. The search will be done only based on the product name."""

    name: str = "Media name"

class MediasListSchema(BaseModel):
    """ Defines how a list of products will be returned."""

    medias:List[MediaSchema]

class MediaViewSchema(BaseModel):
    """ Defines how a media will be returned. Comments inlcuded."""

    id: int = 1
    name: str = "Media name"
    category: str = "Book"
    progress: int = 5
    complete: int = 0
    date: str = "10-10-2010"
    total_comments: int = 1
    comments:List[CommentSchema]

class MediaDeleteSchema(BaseModel):
    """ Defines how the data structure should be returned after a delete request."""

    mesage: str = "Media removed"
    name: str = "Media name"

class MediaUpdateSchema(BaseModel):
    """Defines how the data should be structured when updating a product."""

    id: int = 1
    name: Optional[str] = "New media name"                   
    category: Optional[str] = "New category"     
    progress: Optional[int] = 0    
    complete: Optional[int] = 0
    date: Optional[str] = "10-10-2010"

    @field_validator('name','category', mode='before')
    @classmethod
    def convert_text_to_string(cls, v):
        """Ensure text is always a string, even if a number is passed"""
        return str(v)

def show_medias(medias: List[Media]):
    """ Returns a representation of the product following the schema defined in MedialsListSchema."""

    result = []
    for media in medias:
        result.append(show_media(media))
        
    return {"medias": result}

def show_media(media: Media):
    """ Returns a representation of the product following the schema defined in MediaViewSchema."""

    return {
        "id": media.id,
        "name": media.name,
        "category": media.category,
        "progress": media.progress,
        "complete": media.complete,
        "date": datetime.strftime(media.date,"%d-%m-%Y"),
        "total_comments": len(media.comments),
        "comments": [show_comment(comment) for comment in media.comments]
    }

