import sqlalchemy
from sqlalchemy.orm import sessionmaker, scoped_session
from bcrypt import gensalt, hashpw, checkpw
from os import getenv
from dotenv import load_dotenv
from datetime import datetime

#for testing purposes
if __name__ == "__main__":
    from models import Base, User
else:
    from .models import Base, User


load_dotenv()

def getSession():   
    
    database = getenv("DB")
    db_host = getenv("DB_HOST")
    db_user = getenv("DB_USER")
    db_port = getenv("DB_PORT")
    db_password = getenv("DB_PASS")
    """"
    db_host = "127.0.0.1"
    db_user = "dotan"
    db_password = "1979"
    db_port = 3306
    database = "test"
    """
    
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
        try:
            if not password or type(password) != str:
                return Exception("password needs to be a string")
            
            passwordBytes = password.encode() #encode to UTF-8
            salt = gensalt()
            
            hash = hashpw(passwordBytes, salt) #create hash with salt
            
            userRes = list(session.execute(sqlalchemy.select(User).where((User.u_name == name) | (User.u_email == mail))).scalars())
            
            if len(userRes) >= 1:
                return {"success": False, "message": "Username/Email Already Exists"}
            
            new_user = User(u_name=name, u_email=mail, u_password = hash)
            session.add(new_user)
            session.commit()
            
            return {"success": True, "message": "Account successfuly created!"}
        except Exception as e:
            print("There was an error with creating the user: " + str(e))
            return {"success": False, "message": "An Error Occured on the Server"} 
        
def check_user(name, password, session):
    with db() as session:
        try:
            userRes = list(session.execute(sqlalchemy.select(User).where((User.u_name == name) | (User.u_email == name))).scalars()) #check if user matches email or username
            res = False
            
            if len(userRes) < 1:
                return {"success": False, "message": "Username/Email Does Not Exist"}
            elif len(userRes) > 1:
                return {"success": False, "message": "An error occured on the server: more than one response for username"}
            
            res = checkpw(password.encode(), userRes[0].u_password) #check if password matches with salt

            if(res):
                return {"success": True, "message": "Logged in Successfully" }
            
            return {"success": False, "message": "Username or Password is Incorrect" }
        except Exception as e:
            print("There was an error on checking user step: " + str(e))
            return {"success": False, "message": "An Error Occured on the Server" }
        
def reset_session(name, session):
    try:
        userRes = list(session.execute(sqlalchemy.select(User).where((User.u_name == name) | (User.u_email == name))).scalars()) #check if user matches email or username
        
        if len(userRes) > 1: return "There's a bug - More than 1 result returned"
        
        timestamp = datetime.utcnow()
        
        userRes[0].u_timeout = timestamp
        
        return timestamp
    except Exception as e:
        print("There was error on the reset session step: " + str(e))
        
        
        
        
def login(name, password):
    with db() as session:
        loginResult = check_user(name, password, session)
        print(loginResult)
        if (loginResult["success"] == True):
            timestamp = reset_session(name, session)
            print("success for login! Timestamp: " + str(timestamp))
            session.commit()
        return loginResult

#print(login("cdx9933@gmail.com", "123"))
#print(add_user(name="dotan", mail="thedarthdot@gmail.com", password="321"))