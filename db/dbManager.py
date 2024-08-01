#IMPORT
import json
import re
import time
from decimal import Decimal
import sqlalchemy
from sqlalchemy.orm import sessionmaker, scoped_session
from bcrypt import gensalt, hashpw, checkpw
from os import getenv
from dotenv import load_dotenv
import requests
import difflib

from datetime import datetime, timedelta

from sqlalchemy.sql import text

import traceback
from db.models import Payment_History, Flight_History #debugging

from utils.constants import EMAIL_EXPIRATION_MINUTES, BANNED_EMAILS, \
EXPIRATION_DATE_DAYS, BANNED_NAMES, DOMAIN_NAME, MAX_LOGINS, IP_EXPIRATION_SEC \

import secrets
import random

from uuid import uuid4

from utils.mail import sendMail

# for testing purposes
if __name__ == "__main__":
    from models import Base, User, Aircraft, Admin_User, Tails, Banned_Ips
else:
    from .models import Base, User, Aircraft, Admin_User, Tails, Banned_Ips

load_dotenv()

#IMPORT DONE

app = None

def getApp(globalApp):
    """sets global app
        Args:
            app (flask.Flask): global application
        Returns:
            None
    """
    
    global app
    app = globalApp

def generateRandomToken(size=15):
    """generates random token using size
        Args:
            size (int): size of token
        Returns:
            None
    """

    return secrets.token_urlsafe(size)[:size]  # to truncate


def getSession() -> scoped_session:
    """   
        creates a database connection pool
        - return type: void
    """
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

    # Connect to DB

    new_engine = sqlalchemy.create_engine(url="mysql+pymysql://{0}:{1}@{2}:{3}/{4}".format(
        db_user, db_password, db_host, db_port, database
    ), echo=False, pool_recycle=60 * 60 * 1/2)
    Base.metadata.create_all(new_engine)

    # thread-safe session
    session = scoped_session(sessionmaker(
        bind=new_engine, expire_on_commit=True))

    return session


db = getSession()


def generate_email_token(user, resendCode=False) -> dict:
    """ Generates email token for a specified user. 
        param user (models.User or username/email): models.py user (or email/username) to generate the token for
        session has to be commited after executing this function
        Double check for email_verify_token
    """
    if (type(user) is str):
        with db() as session:
            user = list(session.execute(sqlalchemy.select(User).where((User.u_email == user) | (User.u_name == user))).scalars())
            
            if (len(user) != 1):
                return {"success": False, "message": "User cannot be found"}
            return_val = generate_email_token(user[0], resendCode=resendCode)
            session.commit()
            return return_val
    
    app.logger.warning("GENERATING")
    app.logger.warning("USER CONFIRMED ON: " + str(user.u_confirmed_on))
    
    if (user.u_confirmed_on):
        emailTime = EMAIL_EXPIRATION_MINUTES if not resendCode else EMAIL_EXPIRATION_MINUTES/20
        
        withinTimeLimit = (user.u_confirmed_on + timedelta(
                    minutes=emailTime)) > datetime.utcnow()
        
        if (withinTimeLimit):
            return {
                    "success": False, 
                    "timeLeft": 
                        (user.u_confirmed_on + timedelta(
                        minutes=EMAIL_EXPIRATION_MINUTES if not resendCode else EMAIL_EXPIRATION_MINUTES/20)
                        - datetime.utcnow()).total_seconds(), 
                    "message": "There is already a valid existing code!"
                }
    
    code = str(int(random.random() * 1_000_000))

    code = "000000"[0:6-len(code)] + code  # random code

    user.u_confirmed_key = code
    user.u_confirmed_on = datetime.utcnow()

    app.logger.warning("Email:")
    app.logger.warning(user.u_email)

    sendMail(user.u_email, "Your code is " + str(code), template="verify-email")
    
    return {"success": True, "timeLeft": EMAIL_EXPIRATION_MINUTES*60, "message": "generated email successfully!"}


def verify_email_token(code, name, isOperator=False) -> dict:
    """ verifies email token, creates own session

    Args:
        code (str): code to verify email token
        name (str): name of the user
        isAdmin (bool=False): user is an admin

    Returns:
        dict: message to be returned
    """
    with db() as session:
        try:
            userRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_name == name)).scalars()) if not isOperator else list(session.execute(sqlalchemy.select(
                Admin_User).where(Admin_User.u_name == name)).scalars())

            if len(userRes) < 1:
                return {"success": False, "message": "Token is invalid!"}

            withinTimeLimit = (userRes[0].u_confirmed_on + timedelta(
                minutes=EMAIL_EXPIRATION_MINUTES)) > datetime.utcnow()

            app.logger.warning(f"WITHIN TIME LIMIT: {withinTimeLimit}")

            if userRes[0].u_confirmed_key == code:
                if withinTimeLimit: 
                    userRes[0].u_confirmed = True
                    userRes[0].u_confirmed_key = None

                    new_session = reset_session(name, session)
                    session.commit()

                    return {"success": True, "session": new_session, "message": "Verification successful!"}
                else:
                    generate_email_token(userRes[0])
                    session.commit()
                    return {"success": False, "timeout": True, "message": "Token timed out; check email for new token"}
            else:
                return {"success": False, "message": "Token is invalid!"}
        except Exception as e:
            app.logger.error("There was an error with verifying the user: " + str(e))
            return {"success": False, "passwordError": "An Error Occured on the Server"}

def add_user(name=None, mail=None, password=None, isOperator=False) -> dict:
    """Adds user to database, creates own session

    Args:
        name (str, optional): name. Defaults to None.
        mail (str, optional): mail. Defaults to None.
        password (str, optional): password. Defaults to None.
        isOperator (bool, optional) is the user an operator. Defaults to false

    Returns:
        dict: message
    """
    with db() as session:
        try:
            if not password or type(password) != str:
                return Exception("password needs to be a string")

            passwordBytes = password.encode()  # encode to UTF-8
            salt = gensalt()

            hash = hashpw(passwordBytes, salt)  # create hash with salt

            userRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_name == name)).scalars()) if not isOperator else list(session.execute(sqlalchemy.select(
                Admin_User).where(Admin_User.u_name == name)).scalars())
            emailRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_email == mail)).scalars()) if not isOperator else list(session.execute(sqlalchemy.select(
                Admin_User).where(Admin_User.u_email == mail)).scalars())

            if len(userRes) >= 1 or name in BANNED_NAMES:
                return {"success": False, "usernameError": "Username Already Exists"}
            if len(emailRes) >= 1 or name in BANNED_EMAILS:
                return {"success": False, "emailError": "Email Already Exists"}

            new_user = User(u_name=name, u_email=mail, u_password=hash) if not isOperator else Admin_User(u_name=name, u_email=mail, u_password=hash)
            session.add(new_user)
            sessionRes = reset_session(name, session)

            generate_email_token(new_user)

            session.commit()

            return {"success": True, "username": name, "email": mail, "session": sessionRes}
        except Exception as e:
            app.logger.error("There was an error with creating the user: " + str(e))
            return {"success": False, "passwordError": "An Error Occured on the Server"}

def remove_user(name=None, password=None) -> dict:
    """Removes user from database, creates own session

    Args:
        name (str, optional): name. Defaults to None.
        session (str, optional): session. Defaults to None.
        password (str, optional): password. Defaults to None.

    Returns:
        dict: message
    """
    with db() as session:
        #try:
        userRes = list(session.execute(sqlalchemy.select(User).where(User.u_name == name )).scalars())  # check if user matches email or username
        res = False

        if len(userRes) < 1:
            return {"success": False, "message": "Username/Email Does Not Exist"}
        elif len(userRes) > 1:
            return {"success": False, "message": "An Error Occured on the Server: More Than One Response for Username"}

        # check if password matches with salt, encode converts to utf-8
        res = checkpw(password.encode(), userRes[0].u_password.encode())
        if(res):
            previousPaymentHistories = list(session.execute(sqlalchemy.select(Payment_History).join(User).where(Payment_History.u_id == userRes[0].u_id)).scalars())
            for p in previousPaymentHistories:
                flight_history = session.execute(sqlalchemy.select(Flight_History).where(Flight_History.p_id == p.p_id)).first()
                app.logger.warning(flight_history)
                if (flight_history):
                    session.delete(flight_history[0])

                session.delete(p)
            session.delete(userRes[0])
            session.commit()
            return {"success": True}
        return {"success": False, "message": "Password does not match"}
        #except Exception as e:
        #    app.logger.error("There was an error with creating the user: " + str(e))
        #    return {"success": False, "message": "An Error Occured on the Server"}



def check_session(name, user_session, isOperator=False) -> dict:
    """checks user session if they're logged in correctly, creates own session

    Args:
        name (str): name of user
        user_session (str): session of the user to check against
        isOperator (Boolean, optional): is the user an operator. Defaults to false
        
    Returns:
        dict: message
    """

    if name == "Guest" and user_session == "guest":  # guests only
        return {"success": True, "username": name, "email": "Not available"}
    with db() as session:
        try:
            userType = User if not isOperator else Admin_User
            userRes = list(session.execute(sqlalchemy.select(userType).where(
                userType.u_name == name)).scalars())  # check if user matches email or username

            if len(userRes) < 1:
                return {"success": False, "message": "User could not be found!"}
            elif userRes[0].u_confirmed == False:
                return {"success": False, "verify": False}

            previousSessions = [x for x in userRes[0].u_session.split('/') if len(x) > 0] if userRes[0].u_session else []
            previousTimestamps = [x for x in str(userRes[0].u_timeout).split('/') if len(x) > 0] if userRes[0].u_timeout else []

            if (user_session in previousSessions and len(user_session) > 0 and datetime.strptime(previousTimestamps[previousSessions.index(user_session)], "%Y-%m-%d %H:%M:%S") + timedelta(days=EXPIRATION_DATE_DAYS) >= datetime.utcnow() and not userRes[0].u_reset_pass):
                return {"success": True, "message": "Session authenticated!"}
            else:
                return {"success": False, "session": False, "message": "Session is incorrect or expired!"}
        except Exception as e:
            app.logger.error("There was an error with checking the session: " +
                  str(e))
            return {"success": False, "message": "An Error Occured on the Server"}


def retrieveUserByName(name) -> dict:
    """self-explanatory

    Args:
        name (str): name of user

    Returns:
        dict: user object
    """

    try:
        with db() as session:
            users = list(session.execute(sqlalchemy.select(User).where(User.u_name == name)).scalars())

            if (len(users) != 1):
                return {"success": False, "message": "User not found!"}


            return {"success": True, "user": users[0]}

    except Exception as e:
        app.logger.error("There was an error with retrieving user by name: " +
              str(e))
        return {"sucess": False, "message": "An Error Occured on the Server"}


def check_user(name, password, session, isOperator=False) -> dict:
    """checks if the password is correct, needs a supplied session

    Args:
        name (str): name of user
        password (str): user's password
        session (scoped_session): db session
        isOperated (Boolean, optional): is the user an operator. Defaults to false

    Returns:
        dict: message
    """

    try:
        userType = User if not isOperator else Admin_User
        userRes = list(session.execute(sqlalchemy.select(userType).where((userType.u_name == name) | (
                                        userType.u_email == name))).scalars())  # check if user matches email or username
        res = False

        if len(userRes) < 1:
            return {"success": False, "usernameError": "Username/Email Does Not Exist"}
        elif len(userRes) > 1:
            return {"success": False, "usernameError": "An Error Occured on the Server: More Than One Response for Username"}

        # check if password matches with salt, encode converts to utf-8
        res = checkpw(password.encode(), userRes[0].u_password.encode())

        if (res):
            if userRes[0].u_confirmed == False:  # if user is not verified, send new email
                emailRes = generate_email_token(userRes[0])
                session.commit()
                return {
                    "success": False,
                    "verify": False,
                    "timeLeft": emailRes.get("timeLeft"),
                    "email": userRes[0].u_email,
                    "username": userRes[0].u_name,
                    "message": "Account not verified!"
                }
            if userRes[0].u_reset_pass == True:
                userRes[0].u_reset_pass = False
                
            return {"success": True, "username": userRes[0].u_name, "email": userRes[0].u_email}

        return {"success": False, "passwordError": "Username or Password is Incorrect"}
    except Exception as e:
        app.logger.error("There was an error on checking user step: " + str(e))
        return {"success": False, "passwordError": "An Error Occured on the Server"}


def reset_session(name, session, isOperator=False) -> (str | None):
    """resets user's session, needs session

    Args:
        name (str): user's name
        session (scoped_session): db session
        isOperated (Boolean, optional): is the user an operator. Defaults to false
    Returns:
        str or none: if generated successfully, returns new session, if fails returns nothing
    """

    try:
        userType = User if not isOperator else Admin_User
        userRes = list(session.execute(sqlalchemy.select(userType).where((userType.u_name == name) | (
            userType.u_email == name))).scalars())  # check if user matches email or username

        if len(userRes) > 1:
            return "There's a bug - More than 1 result returned"
        
        if len(userRes) < 1:
            return "error; user not found"

        timestamp = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        sessionRes = str(uuid4())
        
        previousSessions = [x for x in userRes[0].u_session.split('/') if len(x) > 0] if userRes[0].u_session else []
        previousTimestamps = [x for x in str(userRes[0].u_timeout).split('/') if len(x) > 0] if userRes[0].u_timeout else []

        if (len(previousSessions) < MAX_LOGINS):
            previousSessions.append(sessionRes)
            previousTimestamps.append(timestamp)
        else:   
            tsIndices = [previousTimestamps.index(x) for x in previousTimestamps if x < timestamp]
            
            if len(tsIndices) > 0:
                previousSessions[tsIndices[0]] = sessionRes
                previousTimestamps[tsIndices[0]] = timestamp
            else:
                lowestInd = previousSessions.index(sorted([(x, x-timestamp) for x in previousSessions], key=lambda x: x[0]))
                
                previousSessions[lowestInd] = sessionRes
                previousTimestamps[lowestInd] = timestamp

        userRes[0].u_session = ''.join(str(x) + '/' for x in previousSessions)
        userRes[0].u_timeout = ''.join(str(x) + '/' for x in previousTimestamps)

        return sessionRes
    except Exception as e:
        app.logger.error("There was error on the reset session step: " + str(e))


def reset_password(new_pass, token) -> dict:
    """reset password function, generates own session

    Args:
        name (str): name of the user
        new_pass (str): new password inputted by the user
        token (str): token generated with the associated user

    Returns:
        dict: message
    """
    with db() as session:
        try:

            userRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_session == token)).scalars())

            if len(userRes) < 1:
                return dict(success=False,
                            message="Link is Invalid",
                            logOut=True,
                            )
            if len(userRes) > 1:
                return dict(success=False,
                            message="Multiple Users Found",
                            logOut=True,
                            )

            timeout_time = datetime.strptime(userRes[0].u_timeout, "%Y-%m-%d %H:%M:%S") + \
                timedelta(minutes=EMAIL_EXPIRATION_MINUTES)

            if (userRes[0].u_reset_pass == False or datetime.utcnow() > timeout_time):
                generate_reset_password(userRes[0].u_email, userRes=userRes)
                session.commit()

                return dict(success=False,
                            message="Link is expired, check email for new link",
                            logOut=True
                            )

            if (token == userRes[0].u_session):
                salt_bytes = gensalt()
                newPassBytes = new_pass.encode()

                pwd = hashpw(newPassBytes, salt_bytes)
                userRes[0].u_password = pwd

                userRes[0].u_reset_pass = False
                
                userRes[0].u_updated_at = datetime.utcnow()

                sessionRes = reset_session(userRes[0].u_name, session)

                session.commit()

                return dict(success=True,
                            message="Password reset successful!",
                            session=sessionRes,
                            )

        except Exception as e:
            traceback.print_exc()
            app.logger.error("There was an error at resetting the password step: " +
                  str(e))
            return dict(success=False,
                        message="Server error"
                        )


def generate_reset_password(email, userRes=None) -> dict:
    """generates reset password token, creates own session

    Args:
        email (str): email of user

    Returns:
        dict: message
    """
    try:
        with db() as session:
            userRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_email == email)).scalars())

            if len(userRes) < 1:
                return {
                    "success": False,
                    "message": "User not found"
                }

            if len(userRes) > 1:
                return {
                    "success": False,
                    "message": "Too many users - error"
                }
            
            if (userRes[0].u_timeout and userRes[0].u_timeout.split('/') == 0):
                
                tokenTimeout = datetime.strptime(userRes[0].u_timeout, "%Y-%m-%d %H:%M:%S") + \
                timedelta(minutes=EMAIL_EXPIRATION_MINUTES)

                if tokenTimeout and userRes[0].u_reset_pass == True and tokenTimeout >= datetime.utcnow():
                    return {
                        "success": False,
                        "message": "Token already sent, check email"
                    }

            randomToken = generateRandomToken(size=64)

            userRes[0].u_timeout = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
            userRes[0].u_reset_pass = True
            userRes[0].u_session = randomToken

            sendMail(userRes[0].u_email,
                "Click to reset your password",
                link=f"https://{DOMAIN_NAME}/reset-password?token={randomToken}&username={userRes[0].u_name}",
                template="reset-password")

            session.commit()

            return {
                "success": True,
                "message": "Email sent"
            }
    except Exception as e:
        traceback.print_exc()
        app.logger.error(f"An error occured on the server: {e}")

        return {
            "success": False,
            "message": "An error occured on the server"
        }


def login(name, password, isOperator=False) -> dict:
    """logs in the user, starts own session

    Args:
        name (str): name of user
        password (str): user's password
        isOperated (Boolean, optional): is the user an operator. Defaults to false

    Returns:
        dict: message
    """
    with db() as session:
        app.logger.warning(f"{name} + {password} + {str(isOperator)}")
        loginResult = check_user(name, password, session, isOperator=isOperator)
        app.logger.warning(loginResult)
        if (loginResult["success"] is True):
            sessionRes = reset_session(name, session, isOperator=isOperator)
            app.logger.warning("success for login! Session: " + str(sessionRes))
            session.commit()
            loginResult["session"] = sessionRes
        return loginResult


def change_user_param(user, param_name, new_val) -> None:
    """changes parameter of user

    Args:
        user (models.User): user provided by database
        param_name (str): name of parameter
        new_val (any): new value to set the parameter to
    """
    try:
        user[param_name] = new_val
    except Exception as e:
        app.logger.error("There was an error in changing parameter of user: " +
              str(e))

def change_aircraft_param(plane, param_name, new_val) -> None:
    """changes parameter of aircraft
    Args:
        user (models.Aircraft): plane provided by database
        param_name (str): name of parameter
        new_val (any): new value to set the parameter to
    """
    
    try:
        plane[param_name] = new_val
    except Exception as e:
        app.logger.error("There was an exception in changing parameter of aircraft: " +
                str(e))
    
    

def logout(name, session_val, isOperator=False) -> dict:
    """_logs out user, creates own session

    Args:
        name (str): user (name) to be logged out
        session_val (str): string of the user session
        isOperator ()
    Returns:
        dict: message
    """
    with db() as session:
        try:
            userType = User if not isOperator else Admin_User
            
            userRes = list(session.execute(sqlalchemy.select(userType).where(
                (userType.u_name == name))).scalars())
            
            if len(userRes) == 1 and userRes[0].u_session.find(session_val):
                userRes[0].u_timeout = ""
                userRes[0].u_session = ""
                session.commit()
                return {
                    "success": True,
                    "message": "Logged out successfully!"
                }
            return {
                "success": False,
                "message": "User Not Found"
            }
        except Exception as e:
            app.logger.error("There was an error on logging out the user: " + str(e))
            return {"success": False, "message": "An Error Occured on the Server"}

def getAircraftPricing(valStart, valEnd) -> dict:
    """gets current aircraft pricing, exclusive (Creates own session)

    Args:
        valStart (int): index from which to return values
        valEnd (int): index from which to end returning values
    """
    
    if (valStart >= valEnd):
        return {
            "success": False,
            "message": "valStart smaller than or equal to valEnd"
        }
        
    with db() as session:
        res = session.execute(text(f"SELECT * FROM aircraft ORDER BY a_id ASC LIMIT {int(valStart)}, {int(valEnd-valStart)};"))  # for loop
        
        """
        for row in res:
            print(row)
        """
        
def getGallonsPerHourJSON():
    """gets the DB gallons per hour

    Returns:
        list: all the gallon data or empty list if failed
    """
    with db() as session:
        try:
            res = list(session.execute(sqlalchemy.select(Aircraft)).scalars())
            return res
        except Exception as e:
            app.logger.error("There was an error retrieving gallons per hour: " +
                  str(e))
            return list()


def getAircraftInfo(code) -> dict:
    """gets the aicraft info, creates own session

    Args:
        code (str): gets the aircraft code from db

    Returns:
        dict: message
    """
    with db() as session:
        try:
            aircraftRes = list(session.execute(sqlalchemy.select(
                Aircraft).where(Aircraft.Code == code)).scalars())
            if len(aircraftRes) == 1:
                return {"success": True, "aircraft": aircraftRes[0].Aircraft, "CostPerHour": aircraftRes[0].CostPerHour, "GallonsPerHour": aircraftRes[0].GallonsPerHour}
            return {"success": False, "message": "An Error Occured on the Server"}
        except Exception as e:
            app.logger.error("There was an error retrieving aircraft: " + str(e))
            return {"success": False, "message": "An Error Occured on the Server"}

def changeAircraftInfo(aircraft_id, param_name, new_val) -> dict:
    """changes aircraft info, creates own session
    Args:
        aircraft_id (int): aircraft id
        param_name (str): name of parameter to change
        new_val (any): value to change to
    Returns:
        dict: message
    """

    with db() as session:
        try:
            aircraftRes = list(session.execute(sqlalchemy.select(Aircraft).where(Aircraft.Code == aircraft_id)).scalars())

            if len(aircraftRes) < 1:
                return {}
        except Exception as e:
            pass

def retrieveCustomerId(name) -> int:
    """retrieves customer id, creates own session
    Args:
        name (str): username of customer
    Returns:
        int: customer id
    """
    
    try:
        with db() as session:
            userRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_name == name)).scalars())
            return userRes[0].u_customer_id
    except Exception as e:
        app.logger.error("There was an error retrieving customer id from User table: " + str(e))
        return -1


def addCustomerId(name, id):
    """adds customer id to User db object, creates own session
    Args:
        name (str): username of user
    Returns:
        dict: message
    """

    try:
        with db() as session:
            userRes = list(session.execute(sqlalchemy.select(
                User).where(User.u_name == name)).scalars())
            userRes[0].u_customer_id = id
            session.commit()
            return {"success": True}
    except Exception as e:
        app.logger.error("There was an error adding customer id to User: " + str(e))
        return {"success": False, "message": "An error occured on the server!"}


def retrieveUserByCustomerId(id) -> (User | None):
    """gets user by customer id, creates own session
    Args:
        id (int): id of user
    Returns:
        User object
    """
    with db() as session:
        userRes = list(session.execute(sqlalchemy.select(User).where(User.u_customer_id == id)).scalars())
        return userRes[0] if userRes != None and len(userRes) >= 1 else None

def checkIP(ip) -> dict:
    """checks user ip to see if its banned or not
    Args:
        ip (int): ip of user
    Returns
        dict: message
    """
    try:
        with db() as session:
            ipRes = list(session.execute(sqlalchemy.select(Banned_Ips).where(Banned_Ips.ip == ip)).scalars())

            if (len(ipRes) != 1):
                return {
                    "success": False,
                    "banned": False,
                    "message": "ip not found or ip repeat"
                }

            timeoutCalc = ipRes[0].timeout > datetime.utcnow()

            return {
                "success": True,
                "banned": timeoutCalc
            }
    except Exception as e:
         app.logger.error("There was an error checking the ip: " + str(e))
         return {"success": False, "message": "An Error Occured on the Server"}

def setIP(ip) -> dict:
    """sets banned ip
    Args:
        ip (int): ip of user
    returns
        dict: message
    """

    try:
        with db() as session:
            ipRes = list(session.execute(sqlalchemy.select(Banned_Ips).where(Banned_Ips.ip == ip)).scalars())
            timeoutTime = datetime.utcnow() + timedelta(seconds=IP_EXPIRATION_SEC)

            if (len(ipRes) == 1):
                ipRes[0].timeout = timeoutTime
            else:
                new_ip = Banned_Ips(ip=ip, timeout=timeoutTime)
                session.add(new_ip)

            session.commit()

            return {"success": True, "message": "ip successfully created"}

    except Exception as e:
         app.logger.error("There was an error setting the ip: " + str(e))
         return {"success": False, "message": "An Error Occured on the Server"}


def getCostByTail(tail_number) -> dict:
    """gets aircraft cost based on tail number, creates own session
    Args:
        tail_number (str): tail number of the aircraft
    Returns:
        dict: message
    """
    try:
        with db() as session:
            costRes = list(session.execute(sqlalchemy.select(Tails).where(Tails.tail_num == tail_number)).scalars())

            if (len(costRes) == 1): 
                info = dict(GallonsPerHour=float(costRes[0].aircraft.GallonsPerHour), CostPerHour=float(costRes[0].aircraft.CostPerHour), Code=costRes[0].aircraft.Code, Aircraft=costRes[0].aircraft.Aircraft)       

                return {
                    "success": True,
                    "data": info,
                }
            else:
                app.logger.warning("tail: " + str(tail_number))
                app.logger.warning(f"https://www.flightaware.com/resources/registration/{tail_number}")
                requestRes = requests.get(f"https://www.flightaware.com/resources/registration/{tail_number}")
                #debugging:
                #f = open("output.txt", "a")
                #print(str(requestRes.content))
                #f.write(str(requestRes.content))
                #f.close()
                regexRes = re.search(f"(?<=({tail_number.upper()} \()).{{,50}}(?=( owned))", str(requestRes.content))
                app.logger.warning("REGEX RES: ")
                app.logger.warning(regexRes)
                if (regexRes):
                    regexRes = regexRes.group()
                    aircraftTable = list(session.execute(sqlalchemy.select(Aircraft)).scalars())
                    aircraftTableMap = [x.Aircraft for x in aircraftTable]
                    
                    match = aircraftTable[aircraftTableMap.index(difflib.get_close_matches(regexRes, aircraftTableMap, 1, 0)[0])]
                    res = dict(GallonsPerHour=float(match.GallonsPerHour), CostPerHour=float(match.CostPerHour), Code=match.Code, Aircraft=match.Aircraft)
                    app.logger.warning("match: ")
                    app.logger.warning(match)
                                
                    newTail = Tails(tail_num=tail_number, aircraft=match)
                    session.add(newTail)
                    session.commit()
                    
                    return {
                        "success": True, 
                        "data": res
                    }
                return {
                    "success": False,
                    "message": "Could not find tail"
                }
    except Exception as e:
         app.logger.error("There was an error retrieving tail number from Tails table: " + str(e))
         return {"success": False, "message": "An Error Occured on the Server"}

def createNewPaymentHistory(username, offset_percent=0, money_spent=0, recs=0, carbon=0, flightData={}) -> dict:
    """creates new payment history row, creates own session
        Args:
            username (str): name of user
            offset_percent (int): percent offset by the flight
            money_spent (float): amount of money spent on flight
            recs (float): RECs offset
        Returns: 
            dict: message

    """
    try:
        with db() as session:
            username = "!guest" if username == "Guest" else username

            userRes = list(session.execute(sqlalchemy.select(User).where(User.u_name == username)).scalars())

            if (len(userRes) != 1):
                return {
                    "success": False,
                    "message": "User not found or more than one user returned."
                }

            new_payment_history = Payment_History(user=userRes[0], offset_percent=offset_percent, money_spent=money_spent/100, recs=recs, carbon=carbon)
            session.add(new_payment_history)

            del flightData["carbon"]
            del flightData["recs"]
            del flightData["cost"]

            flightData["arrival"] = datetime.strptime(flightData["arrival"], "%Y-%m-%dT%H:%M:%SZ") 
            flightData["departure"] = datetime.strptime(flightData["departure"], "%Y-%m-%dT%H:%M:%SZ") 

            new_flight_history = Flight_History(payment_history=new_payment_history, **flightData)
            session.add(new_flight_history)

            session.commit()

            return {
                    "success": True,
                    "message": "Created new payment history object successfully!"
                    }
    except Exception as e:
        app.logger.error("There was an error creating new payment: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}

def lazyLoadPaymentHistory(username, rowS, rowE) -> dict:
    """ lazy loads payment history
    Args:
        username (str): name of user
        rowS (int): row start
        rowE (int): row end
    Returns:
        dict: message

    """

    try:
        with db() as session:
            userRes = list(session.execute(sqlalchemy.select(User).where(User.u_name == username)).scalars())

            if (len(userRes) != 1):
                return {
                    "success": False,
                    "message": "User not found or more than one user returned."
                }

            userRes = userRes[0]

            paymentHistories = list(session.execute(text(f"SELECT * \
                FROM payment_history ph INNER JOIN flight_history fh ON fh.p_id = ph.p_id\
                WHERE ph.u_id = {userRes.u_id} AND ph.confirmed = 1 ORDER BY ph.p_id DESC LIMIT {rowS}, {rowE};")).all())

            app.logger.warning("PAYMENT HISTORIES")
            app.logger.warning(paymentHistories)

            for i, x in enumerate(paymentHistories):
                paymentHistories[i] = [float(z) if isinstance(z, Decimal) else datetime.strftime(z, "%Y-%m-%dT%H:%M:%SZ") if isinstance(z, datetime) else z for z in x]

                for j, td in enumerate(paymentHistories[i]):
                    if (isinstance(td, timedelta)):
                        paymentHistories[i][j] = f"{int((td.total_seconds() // 3600) % 12)}:{int((td.total_seconds() % 3600) // 60):02} {'AM' if td.total_seconds() // 3600 < 12 else 'PM'}"

            app.logger.warning("PAYMENT HISTORIES")
            app.logger.warning(paymentHistories)

            return {
                    "success": True,
                    "paymentHistories": paymentHistories
                }

    except Exception as e:
        app.logger.error("There was an error lazy-loading the leaderboard: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}

def retrieveMostRecentPaymentHistory(user) -> dict:
    """ retrieves most recent payment history

    userObj (models.User): user to get data from

    returns:
        dict: message
    """
    try:
        with db() as session:
            last_payment_history = session.execute(sqlalchemy.select(Payment_History).join(User).where( (User.u_id == user.u_id) & (Payment_History.confirmed == False )).order_by(Payment_History.p_id.desc())).first()[0]

            if (last_payment_history):
                return {
                        "success": True,
                        "lastPayment": last_payment_history.p_id
                        }

            return {
                    "success": False,
                    "message": "No payment that wasn't confirmed found!"
                    }
    except Exception as e:
        app.logger.error("There was an error retrieveing most recent payment history: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}

def confirmMostRecentPaymentHistory(user) -> dict:
    """ confirms most recent payment history

    userObj (models.User): user to get data from

    returns:
        dict: message
    """
    try:
        with db() as session:
            mostRecentPaymentHistory = retrieveMostRecentPaymentHistory(user)
            app.logger.warning("most recent payment history received:")
            app.logger.warning(mostRecentPaymentHistory)
            if (mostRecentPaymentHistory.get("success")):
                samePayment = session.execute(sqlalchemy.select(Payment_History).where(Payment_History.p_id == mostRecentPaymentHistory.get("lastPayment"))).first()[0]
                samePayment.confirmed = True
                session.commit()

                return {
                        "success": True,
                        "message": "updating payment history success!"
                        }
            else:
                return mostRecentPaymentHistory
    except Exception as e:
        app.logger.error("There was an error confirming most recent payment history: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}

def getTotalPayout(name) -> dict:
    """ gets total money_spent, recs, offset_percent
        
    name (str): name of user

    returns:
        dict: message, data of user
    """
    try:
        with db() as session:
            userRes = list(session.execute(sqlalchemy.select(User).where(User.u_name == name)).scalars())

            if (len(userRes) != 1):
                return {
                    "success": False,
                    "message": "user not found or too many users with the same name (bug)"
                    }

            userRes = userRes[0]

            paymentHistories = userRes.payment_histories
            
            data = {
                    "recs": 0,
                    "money_spent": 0,
                    "offset_percent": 0,
                    "carbon": 0
                    }

            for pH in paymentHistories:
                data["recs"] += pH.recs
                data["money_spent"] += pH.money_spent
                data["offset_percent"] += pH.offset_percent
                data["carbon"] += pH.carbon

            return {
                    "success": True,
                    "message": "payment totals calculated successfully",
                    **data
                    }
    except Exception as e:
        app.logger.error("There was an error calculating payment totals: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}

def leaderboardLazyLoading(rowS, rowE, filter) -> dict:
    """ lazy-loads the rows for the leaderboard

    rowS(int): start row
    rowE(int): end row
    filter(str): filter to use

    returns:
        dict: message of leaderboard load

    """

    try:
        with db() as session:
            matchType = None

            match filter:
                case "offset":
                    matchType = "S1"
                case "rec":
                    matchtype = "s2"
                case "money":
                    matchType = "S3"
                case _:
                    matchType = "S4"

            res = list(session.execute(text(f"SELECT u.u_id, u.u_name, SUM(ph.offset_percent) AS S1, SUM(ph.recs) AS S2, SUM(ph.money_spent) AS S3, \
                    SUM(ph.carbon) AS S4 FROM user u INNER JOIN payment_history ph ON u.u_id=ph.u_id \
                    GROUP BY u.u_id ORDER BY {matchType} DESC LIMIT {rowS}, {rowE - rowS};")).all())  # for loop


            returnVals = []

            for x in res:
                returnVals.append(dict(u_id=x.u_id, u_name=x.u_name, offset_percent=int(x.S1), recs=float(x.S2), money_spent=float(x.S3), carbon=float(x.S4)))

            return {
                        "success": True,
                        "vals": returnVals
                    }
    except Exception as e:
        app.logger.error("There was an error lazy loading the leaderboard: " + str(e))
        return {"success": False, "message": "An Error Occured on the Server"}

# print(login("cdx9933@gmail.com", "1234"))
# print(add_user(name="alex_r", mail="cdx9933@gmail.com", password="123", isOperator=True))
# print(logout("alex", "f4389ebf-0c5c-44ec-a682-30d5d5b5574d"))
# print(getCostByTail"N194WM"))
