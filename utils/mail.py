from flask_mail import Mail, Message

import os

from dotenv import load_dotenv

load_dotenv()

APP_MAIL = None

def createMail(app):
    global APP_MAIL
    APP_MAIL = Mail(app=app)

def sendMail(email, content):
    global APP_MAIL
    try:
        msg = Message("Verify email for greenskies", sender = os.getenv("MAIL_USERNAME"), recipients=[email])
        msg.body = content
        APP_MAIL.send(msg)
        
        return {"success": True, "message": "Message sent successfuly!"}  
    except Exception as e:
        print("Error occured on sending the mail step: " + str(e))
        return {"success": False, "message": "An error occured"}