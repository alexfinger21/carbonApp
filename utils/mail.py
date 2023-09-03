import time
from flask_mail import Mail, Message
from flask import render_template

import threading

import os

from dotenv import load_dotenv

load_dotenv()

APP_MAIL = None
APP = None
EMAIL_LOAD_WAIT_PERIOD = 0.25


def createMail(app):
    global APP_MAIL, APP
    APP = app
    APP_MAIL = Mail(app=app)
    app.logger.info("CREATED MAIL")

def sendMail(email, content):
    new_thread = threading.Thread(target=sendMail_thread, args=(email, content))
    new_thread.start()

def sendMail_thread(email, code):
    global APP_MAIL
    while (APP_MAIL == None):
        time.sleep(EMAIL_LOAD_WAIT_PERIOD)
        
    with APP.app_context():
        try:
            msg = Message(subject="Verify Email for Green Skies", sender = os.getenv("MAIL_USERNAME"), recipients=[email])
            msg.html = render_template("email.html", code=code)
            APP_MAIL.send(msg)
            
            return {"success": True, "message": "Message sent successfuly!"}  
        except Exception as e:
            print("Error occured on sending the mail step: " + str(e))
            return {"success": False, "message": "An error occured"}