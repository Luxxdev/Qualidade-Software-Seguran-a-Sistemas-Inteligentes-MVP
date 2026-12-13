from flask_openapi3 import OpenAPI, Info, Tag
from flask import redirect

from sqlalchemy.exc import IntegrityError

from model import Session, Claim, load_pipeline, predict_outcome
from schemas import (ClaimSchema, SearchClaimSchema, ClaimViewSchema, ClaimsListSchema,
                     ClaimDeleteSchema, ErrorSchema, show_claim, show_claims)
from flask_cors import CORS

info = Info(title="CarInsuranceClaimAPI", version="1.0.0")
app = OpenAPI(__name__, info=info)
CORS(app)

# Embedded model: the exported pipeline is loaded once, when the API starts
pipeline = load_pipeline()

homeTag = Tag(name="Documentation", description="Selection of the documentation style")
claimTag = Tag(name="Claim", description="Claim prediction and customer records in the database")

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


@app.post('/claim', tags=[claimTag],
          responses={"200": ClaimViewSchema, "409": ErrorSchema, "400": ErrorSchema})
def add_claim(form: ClaimSchema):
    """Predicts whether a new customer will make a claim and saves the record

    Returns a representation of the record with the predicted outcome."""

    try:
        features = form.features()
        outcome = predict_outcome(pipeline, features)
        claim = Claim(name=form.name, features=features, outcome=outcome)

        with Session() as session:
            session.add(claim)
            session.commit()
            return show_claim(claim), 200

    except IntegrityError:
        error_msg = "Same name record in the database."
        return {"message": error_msg}, 409

    except Exception:
        error_msg = "Error adding record."
        return {"message": error_msg}, 400


@app.get('/claims', tags=[claimTag],
         responses={"200": ClaimsListSchema})
def get_claims():
    """Search for all registered records

    Returns a representation of the record list."""

    with Session() as session:
        claims = session.query(Claim).all()
        return show_claims(claims), 200


@app.get('/claim', tags=[claimTag],
         responses={"200": ClaimViewSchema, "404": ErrorSchema})
def get_claim(query: SearchClaimSchema):
    """Search for a record by its name

    Returns a representation of the record."""

    with Session() as session:
        claim = session.query(Claim).filter(Claim.name == query.name).first()

        if not claim:
            error_msg = "Record not found."
            return {"message": error_msg}, 404
        return show_claim(claim), 200


@app.delete('/claim', tags=[claimTag],
            responses={"200": ClaimDeleteSchema, "404": ErrorSchema})
def delete_claim(query: SearchClaimSchema):
    """Deletes a record by the provided query name

    Returns a confirmation message and the removed record representation."""

    with Session() as session:
        claim = session.query(Claim).filter(Claim.name == query.name).first()

        if not claim:
            error_msg = "Record not found."
            return {"message": error_msg}, 404
        removed = show_claim(claim)
        session.delete(claim)
        session.commit()
        return {"message": "Record removed", "claim": removed}, 200
