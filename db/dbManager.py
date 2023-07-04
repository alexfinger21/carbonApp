from flask import Flask, current_app, g
from flask_sqlalchemy import SQLAlchemy

db = None

def get_db():    
    return db


def closeDb(e=None):
    if db is not None:
        db.dispose()


def initDb(database):
    db = database
 
    db.create_all()

def initApp(app):
    app.teardown_appcontext(closeDb)