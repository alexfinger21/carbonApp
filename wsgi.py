import datetime
import os

from flask_cors import CORS
from utils.mail import createMail
from web import app
from flask_session import Session

from dotenv import load_dotenv

load_dotenv()

app.config.update(dict(
        MAIL_SERVER = os.getenv("MAIL_SERVER"),
        MAIL_USERNAME =  os.getenv("MAIL_USERNAME"),
        MAIL_PASSWORD = os.getenv("MAIL_PASSWORD"),
        MAIL_USE_SSL = True,
        MAIL_PORT = int(os.getenv("MAIL_PORT")),
))

if __name__ == "__main__":

    app.config["SESSION_PERMANENT"] = True
    app.config["SESSION_TYPE"] = "filesystem"
    app.config["PERMANENT_SESSION_LIFETIME"] = datetime.timedelta(hours=4)
    app.config["SESSION_FILE_THRESHOLD"] = 100
    app.config["TEMPLATES_AUTO_RELOAD"] = True
    
    app.config['MAIL_SERVER']= os.getenv("MAIL_SERVER")
    app.config['MAIL_USERNAME'] = os.getenv("MAIL_USERNAME")
    app.config['MAIL_PASSWORD'] = os.getenv("MAIL_PASSWORD")
    app.config['MAIL_USE_SSL'] = True
    app.config['MAIL_PORT'] = int(os.getenv("MAIL_PORT"))


    app.config.update(dict(
        MAIL_SERVER = os.getenv("MAIL_SERVER"),
        MAIL_USERNAME =  os.getenv("MAIL_USERNAME"),
        MAIL_PASSWORD = os.getenv("MAIL_PASSWORD"),
        MAIL_USE_SSL = True,
        MAIL_PORT = int(os.getenv("MAIL_PORT")),
    ))

    Session(app)
    CORS(app)
    
    app.logger.info("working on creating mail")
    createMail(app)
    app.run()