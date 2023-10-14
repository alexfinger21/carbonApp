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

def sendMail(email, content, link=False):
    new_thread = threading.Thread(target=sendMail_thread, args=(email, content, link))
    new_thread.start()

def sendMail_thread(email, code, link):
    global APP_MAIL
    while (APP_MAIL == None):
        time.sleep(EMAIL_LOAD_WAIT_PERIOD)
        
    with APP.app_context():
        try:
            msg = Message(subject="Verify Email for Green Skies", sender = os.getenv("MAIL_USERNAME"), recipients=[email])
            msg.html = render_template("email.html", code=code, link=link, what="https://www.w3schools.com")

             #to use images in the email it's necessary to add them as attachments with a content-id

            imageDir = os.path.join(os.path.dirname(__file__), "../web/static/images/email") #dir for email images
            print(imageDir)
            for fName in os.listdir(imageDir):
                print(fName)
                fPath = os.path.join(imageDir, fName)
                print(fPath)
                if(os.path.isfile(fPath)): #if the image exists, add it as an attachments
                    print("is file")
                    fType = None
                    if(fName[-3:] == "jpg"):
                        fType = "images/jpeg"
                    elif(fName[-3:] == "png"):
                        fType = "images/png"
                    else:
                        print("Could not find image type of", fName[-3:] )
                    msg.attach(fName, fType, open(fPath, "rb").read(), "inline", headers=[["Content-ID", "<"+fName+">"],])

            APP_MAIL.send(msg)
            
            return {"success": True, "message": "Message sent successfuly!"}  
        except Exception as e:
            print("Error occured on sending the mail step: " + str(e))
            return {"success": False, "message": "An error occured"}