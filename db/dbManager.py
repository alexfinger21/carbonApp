from flask import Flask, current_app as app
from flask_sqlalchemy import SQLAlchemy

def setupDB():
    
    with app.app_context():
        db = SQLAlchemy(app)
        db.create_all()

        db.session.add(User(username="example"))
        
    class User(db.Model):
        id = db.Column(db.Integer, primary_key=True)
        username = db.Column(db.String, unique=True, nullable=False)

    def getUser():
        pass
        
    

