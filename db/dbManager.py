from flask import Flask, current_app, g
import sqlalchemy
from sqlalchemy.orm import sessionmaker, scoped_session
from bcrypt import gensalt, hashpw, checkpw
from os import getenv
from dotenv import load_dotenv
from datetime import datetime

from models import Base, User


load_dotenv()

def getSession():   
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
    
    #Connect to DB
    
    new_engine = sqlalchemy.create_engine(url="mysql+pymysql://{0}:{1}@{2}:{3}/{4}".format(
        db_user, db_password, db_host, db_port, database
    ), echo=True)
    Base.metadata.create_all(new_engine)
    
    #thread-safe session
    session = scoped_session(sessionmaker(bind=new_engine, expire_on_commit=True))
    
    return session

db = getSession()

def add_user(name=None, mail=None, password=None):
    with db() as session:
        
        if not password or type(password) != str:
            return ValueError("password needs to be a string")
        
        passwordBytes = password.encode() #encode to UTF-8
        salt = gensalt()
        
        hash = hashpw(passwordBytes, salt) #create hash with salt
        
        new_user = User(u_name=name, u_email=mail, u_password = hash)
        session.add(new_user)
        session.commit()
        
add_user(name="alex", mail="cdx9933@gmail.com", password="123")