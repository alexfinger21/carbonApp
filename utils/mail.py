from datetime import datetime
import time
from flask_mail import Mail, Message
from flask import render_template

import threading

import os

from dotenv import load_dotenv

from utils.constants import DOMAIN_NAME

load_dotenv()

APP_MAIL = None
APP = None
EMAIL_LOAD_WAIT_PERIOD = 0.25


def createMail(app):
    global APP_MAIL, APP
    APP = app
    APP_MAIL = Mail(app=app)
    app.logger.warning("CREATED MAIL")

def sendMail(email, content, template=None, **kwargs):
    assert template != None, "ERROR: no template given to sendMail function"
    sendArgs = None
    if template == "reset-password":
        print("damn.")
        sendArgs = (email, content, "email.html", kwargs.get("link"), "Greenskies Reset Password (" + datetime.now().strftime("%m/%d/%Y, %H:%M:%S") + ")", False)
    elif template == "verify-email":
        sendArgs = (email, content, "email.html", False, "Verify Email for Green Skies (" + datetime.now().strftime("%m/%d/%Y, %H:%M:%S") + ")", True)
    elif template == "contact":
        sendArgs = (email, content, "email.html", False, "Support Requested", False)
    elif template == "payment-success":
        sendArgs = (email, content, "email.html", False, f"Greenskies payment on {datetime.now().strftime('%m/%d/%Y, %H:%M:%S')}", False)
    else:
        raise AttributeError("Email template doesn't exist!")
        
    new_thread = threading.Thread(target=sendMail_thread, args=sendArgs)
    new_thread.start()

def sendMail_thread(email, content, template, link, subject, isVerify):
    global APP_MAIL
    while (APP_MAIL == None):
        time.sleep(EMAIL_LOAD_WAIT_PERIOD)
        
    with APP.app_context():
        try:
            print("Email to send to: " + email)
            msg = Message(subject=subject, sender = os.getenv("MAIL_USERNAME"), recipients=[email])
            msg.html = render_template(template, content=content, link=link, isVerify=isVerify)

             #to use images in the email it's necessary to add them as attachments with a content-id

            imageDir = os.path.join(os.path.dirname(__file__), "../web/build/static/images/email") #dir for email images
            for fName in os.listdir(imageDir):
                fPath = os.path.join(imageDir, fName)
                if(os.path.isfile(fPath)): #if the image exists, add it as an attachments
                    fType = None
                    if(fName[-3:] == "jpg"):
                        fType = "images/jpeg"
                    elif(fName[-3:] == "png"):
                        fType = "images/png"
                    else:
                        APP.logger.error("Could not find image type of", fName[-3:] )
                        
                    file = open(fPath, "rb")
                    msg.attach(fName, fType, file.read(), "inline", headers=[["Content-ID", "<"+fName+">"],])
                    
                    file.close()

            APP_MAIL.send(msg)
            
            return {"success": True, "message": "Message sent successfuly!"}  
        except Exception as e:
            APP.logger.error("Error occured on sending the mail step: " + str(e))
            return {"success": False, "message": "An error occured"}