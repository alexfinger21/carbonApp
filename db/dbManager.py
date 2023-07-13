from flask import Flask, current_app, g
import sqlalchemy
from sqlalchemy.orm import sessionmaker, scoped_session

from os import getenv
from dotenv import load_dotenv
from models import Base, User

load_dotenv()

def getEngine():   
    """ 
    database = getenv("DB")
    db_host = getenv("DB_HOST")
    db_user = getenv("DB_USER")
    db_port = getenv("DB_PORT")
    db_password = getenv("DB_PASS")
    """
    
    db_host = "127.0.0.1"
    db_user = "alex"
    db_password = "alexfinger21"
    db_port = 3306
    database = "test"
    
    new_engine = sqlalchemy.create_engine(url="mysql+pymysql://{0}:{1}@{2}:{3}/{4}".format(
        db_user, db_password, db_host, db_port, database
    ), echo=True)
    Base.metadata.create_all(new_engine)
    
    return new_engine

engine = getEngine()
    
def newSession():
    session = sessionmaker(bind=engine, expire_on_commit=True)
    return session

def add_user(name=None, mail=None):
    with newSession().begin() as session:
        new_user = User(u_name=name, u_email=mail)
        session.add(new_user)
        session.commit()
        
add_user(name="alex", mail="cdx9933@gmail.com")