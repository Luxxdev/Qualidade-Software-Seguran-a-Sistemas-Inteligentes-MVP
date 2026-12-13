from pydantic import BaseModel, field_validator
from model.comment import Comment


class CommentSchema(BaseModel):
    """Defines how a new comment to be inserted should be represented"""

    media_id: int = 1
    text: str = "My comment"
    @field_validator('text', mode='before')
    @classmethod
    def convert_text_to_string(cls, v):
        """Ensure text is always a string, even if a number is passed"""
        return str(v)

class CommentDeleteSchema(BaseModel):
    """ Defines how the data should be structured when a delete request is made."""

    id: int = 1

class CommentUpdateSchema(BaseModel):
    """Defines how the data should be structured when updating a comment."""

    id: int = 1
    text: str = "My updated comment"

    @field_validator('text', mode='before')
    @classmethod
    def convert_text_to_string(cls, v):
        """Ensure text is always a string, even if a number is passed"""
        return str(v)

class CommentViewSchema(BaseModel):
    """ Defines how a comment will be returned."""

    id: int = 1
    text: str = "My comment"
    media_id: int = 1

def show_comment(comment: Comment):
    """ Returns a represntation of a comment following the schema defined in CommentViewSchema."""

    return {
        "id": comment.id,
        "text": comment.text,
        "media_id": comment.media_id,
    }