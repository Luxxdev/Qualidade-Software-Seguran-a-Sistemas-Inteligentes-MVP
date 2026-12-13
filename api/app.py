from flask_openapi3 import OpenAPI, Info, Tag
from flask import redirect
from urllib.parse import unquote

from sqlalchemy.exc import IntegrityError

from datetime import datetime
from model import Session, Media, Comment
from schemas import *
from flask_cors import CORS

info = Info(title="MediaArchiveAPI", version="1.0.0")
app = OpenAPI(__name__, info=info)
CORS(app)

homeTag = Tag(name="Documentation", description="Selection of the documentation style")
mediaTag = Tag(name="Media", description="Media management in the database")
commentTag = Tag(name="Comment", description="Comment management on Medias in the database")

@app.after_request
def after_request(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = '*'
    response.headers['Access-Control-Allow-Headers'] = '*'
    response.headers['Access-Control-Allow-Credentials'] = 'true'
    return response

@app.get('/', tags=[homeTag])
def home():
    """Redirects to /openapi to select the documentation style"""
    return redirect('/openapi')


@app.post('/media', tags=[mediaTag],
          responses={"200": MediaViewSchema, "409": ErrorSchema, "400": ErrorSchema})
def add_media(form: MediaSchema):
    """Add a new media to the database

    Returns a representation of the media."""

    media = Media(
        name=form.name,
        category=form.category,
        progress=form.progress,
        complete=form.complete,
        date = datetime.strptime(form.date, "%d-%m-%Y")
        )
    try:
        session = Session()
        session.add(media)
        session.commit()

        return show_media(media), 200

    except IntegrityError as e:
        error_msg = "Same name media in the database." 
        return {"mesage": error_msg}, 409

    except Exception as e:
        error_msg = "Error adding media."
        return {"mesage": error_msg}, 400


@app.get('/medias', tags=[mediaTag],
         responses={"200": MediasListSchema, "404": ErrorSchema})
def get_medias():
    """Search for all registered medias

    Returns a representation of the media list."""

    session = Session()
    medias = session.query(Media).all()

    if not medias:
        return {"medias": []}, 200
    else:
        return show_medias(medias), 200


@app.get('/media', tags=[mediaTag],
         responses={"200": MediaViewSchema, "404": ErrorSchema})
def get_media(query: SearchMediaSchema):
    """Search for a media by the media id
    
    Returns a representation of the media."""

    media_name = query.name
    session = Session()
    media = session.query(Media).filter(Media.name == media_name).first()

    if not media:
        error_msg = "Media not found."
        return {"mesage": error_msg}, 404
    else:
        return show_media(media), 200


@app.patch('/media', tags=[mediaTag],
          responses={"200": MediaViewSchema, "409": ErrorSchema, "400": ErrorSchema})
def patch_media(form: MediaUpdateSchema):
    """Update a Media in the database

    Returns a representation of the updated media."""

    media_id = form.id
    session = Session()
    media = session.query(Media).filter(Media.id == media_id).first()
   
    if not media:
        error_msg = "Media not found."
        return {"mesage": error_msg}, 404
    try:
        if form.name and form.name != media.name:
            media.name = form.name
        if form.category and form.category != media.category:
            media.category = form.category
        if form.progress and form.progress != media.progress:
            media.progress = form.progress
        if form.complete != media.complete:
            media.complete = form.complete
        if form.date and datetime.strptime(form.date, "%d-%m-%Y") != media.date:
            media.date = datetime.strptime(form.date, "%d-%m-%Y")
            
        session.commit()
        return show_media(media), 200

    except IntegrityError as e:
        error_msg = "Same name media in the database."
        return {"mesage": error_msg}, 409

    except Exception as e:
        error_msg = "Error updating media."
        return {"mesage": error_msg}, 400


@app.delete('/media', tags=[mediaTag],
            responses={"200": MediaViewSchema, "404": ErrorSchema})
def delete_media(query: SearchMediaSchema):
    """Deletes a Media by the provided query name

    Returns a confirmation message and tha removed media representation."""

    media_name = unquote(unquote(query.name))
    session = Session()
    media = session.query(Media).filter(Media.name == media_name).first()

    if not media:
        error_msg = "Media not found."
        return {"mesage": error_msg}, 404
    session.delete(media)
    session.commit()
    return {"mesage": "Media removido", "media": show_media(media)}, 200


@app.post('/comment', tags=[commentTag],
          responses={"200": CommentViewSchema, "404": ErrorSchema})
def add_comment(form: CommentSchema):
    """Add a new comment to a registered media in the database identified by id
    
    Return a representation of the comment added."""
    print(form)
    media_id  = form.media_id
    session = Session()
    media = session.query(Media).filter(Media.id == media_id).first()

    if not media:
        error_msg = "Media not found."
        return {"mesage": error_msg}, 404

    text = str(form.text)
    comment = Comment(text)

    media.add_comment(comment)
    session.commit()


    return {"mesage": "Comment added.", "comment": show_comment(comment)}, 200


@app.patch('/comment', tags=[commentTag],
          responses={"200": CommentViewSchema, "400": ErrorSchema})
def patch_comment(form: CommentUpdateSchema):
    """Update a comment in the database

    Returns a representation of the updated comment."""

    comment_id = form.id
    session = Session()
    comment = session.query(Comment).filter(Comment.id == comment_id).first()
   
    if not comment:
        error_msg = "Comment not found."
        return {"mesage": error_msg}, 404
    try:
        if form.text and form.text != comment.text:
            comment.text = form.text

        session.commit()

        return show_comment(comment), 200

    except Exception as e:
        error_msg = "Error updating comment."
        return {"mesage": error_msg}, 400


@app.delete('/comment', tags=[commentTag],
            responses={"200": CommentViewSchema, "404": ErrorSchema})
def delete_comment(query: CommentDeleteSchema):
    """Deletes a comment by the query id provided

    Returns a confirmation message and the removed comment representation."""

    comment_id = int(query.id)
    session = Session()
    comment = session.query(Comment).filter(Comment.id == comment_id).first()

    if not comment:
        error_msg = "Comment not found."
        return {"mesage": error_msg}, 404
    session.delete(comment)
    session.commit()
    return {"mesage": "Comment removed", "comment": show_comment(comment)},200