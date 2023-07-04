import time
from datetime import timedelta
import flask
import datetime
import requests
import json
import pathlib
import glob
import os
import re
import qrcode

from utils.helpers import login_required

from operator import itemgetter

from flask import render_template, g
from flask import request
from flask import Response
from flask import redirect
from flask import session

from flask_session import Session
from flask_cors import CORS

from flask_sqlalchemy import SQLAlchemy

from dotenv import load_dotenv

import db


load_dotenv()

apiKey = os.getenv("API_KEY")

app = flask.Flask(__name__,
    static_url_path='',
    static_folder='web/static',
    template_folder='web/templates')

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///users.sqlite3"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.permanent_session_lifetime = timedelta(minutes=5)

with app.app_context():
    newDb = SQLAlchemy()
    
    db.dbManager.initDb(newDb)
    db.dbManager.initApp(app)


def createQRCode():
    data = "NNN999"
    qr = qrcode.QRCode(border = 1, version = 1, box_size=10)
    
    qr.add_data(data) #check discord brob blud bluddyu
    
    img = qr.make_image(fill_color="black", back_color = "white")
    
    
    img.save("./web/static/qr/" + data + ".png")

createQRCode()

@app.route('/', methods=['GET', 'POST'])
def default():
    qr = []
    for qrfile in glob.glob(str(pathlib.Path(__file__).parent.resolve())+"/web/static/qr/*.png"):
        qr.append({'tail':qrfile[-10:][:6]})
    qr = sorted(qr, key = itemgetter("tail"), reverse=True)

    return render_template('examples.html', qr=qr)

@app.route('/createQR', methods=['GET', 'POST'])
@login_required
def createQR():
    if request.method == 'POST':
        print("npc")
        name = request.form.get("name")
        match_object = re.match("[a-zA-Z]+", name)
    else:
        # Filter the name argument to letters only using regular expressions. URL arguments
    # can contain arbitrary text, so we restrict to safe characters only.
        render_template("createQR.html")
        


@app.route('/<ident>', methods=['GET', 'POST'])
def lookup(ident):
    apiUrl = "https://aeroapi.flightaware.com/aeroapi/"

    payload = {'max_pages': 1}
    auth_header = {'x-apikey':apiKey}

    response = requests.get(apiUrl + f"flights/{ident}", params=payload, headers=auth_header)

    if response.status_code == 200:
        j = response.json()
        print(j)
        jtxt=json.dumps(j, indent=4)
        print("***************************************************")
        print("***************************************************")
        print("***************************************************")
        print(jtxt)
        flightcount = len(j["flights"])
        if (flightcount < 1):
            return render_template('notfound.html', ident=ident, jtxt=jtxt)
        tripdate = j["flights"][0]["scheduled_off"][:10]
        origin = j["flights"][0]["origin"]
        destination = j["flights"][0]["destination"]
        filed_ete = j["flights"][0]["filed_ete"]
        otxt = origin["code"] + "/" + origin["city"]
        dtxt = destination["code"] + "/" + destination["city"]
        duration = str(datetime.timedelta(seconds=int(filed_ete)))
        cost = '$' + '{:.2f}'.format(int(0.1 * int(filed_ete)) / 4)
        return render_template('found.html',
            tripdate=tripdate,
            otxt=otxt,
            dtxt=dtxt,
            duration=duration,
            cost=cost,
            jtxt=json.dumps(j, indent=4))
        
    return render_template('notfound.html', ident=ident)

if __name__ == "__main__":

    app.config["SESSION_PERMANENT"] = True
    app.config["SESSION_TYPE"] = "filesystem"
    app.config["PERMANENT_SESSION_LIFETIME"] = datetime.timedelta(hours=4)
    app.config["SESSION_FILE_THRESHOLD"] = 100
    app.config["TEMPLATES_AUTO_RELOAD"] = True

    Session(app)
    CORS(app)

    app.run(host="0.0.0.0", port=8888)

