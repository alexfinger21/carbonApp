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

from utils.helpers import api_login_required

from operator import itemgetter

from flask import render_template, g
from flask import request
from flask import Response
from flask import redirect
from flask import session
from flask import request

from flask_session import Session
from flask_cors import CORS

from flask_sqlalchemy import SQLAlchemy

from dotenv import load_dotenv

import json

import db

load_dotenv()

apiUrl = "https://aeroapi.flightaware.com/aeroapi/"
apiKey = os.getenv("API_KEY")


app = flask.Flask(__name__,
    static_url_path='',
    static_folder='web/static',
    template_folder='web/templates')

with app.app_context():
    pass

def createQRCode():
    data = "NNN999"
    qr = qrcode.QRCode(border = 1, version = 1, box_size=10)
    
    qr.add_data(data) #check discord brob blud bluddyu
    
    img = qr.make_image(fill_color="black", back_color = "white")
    
    
    img.save("./web/static/qr/" + data + ".png")

createQRCode()

@app.route('/', methods=['GET', 'POST'])
#@login_required
def default():
    qr = []
    for qrfile in glob.glob(str(pathlib.Path(__file__).parent.resolve())+"/web/static/qr/*.png"):
        qr.append({'tail':qrfile[-10:][:6]})
    qr = sorted(qr, key = itemgetter("tail"), reverse=True)

    return render_template('examples.html', qr=qr)

@app.route("/api/remote_login", methods=["POST"])
def remoteLogin():
    data = request.get_json(force=True)
    username = re.match("[a-zA-Z0-9@.]+", data["username"]).group()
    password = re.match("[a-zA-Z0-9!@#$%_]+", data["password"]).group()
    response = db.dbManager.login(name=username, password=password)
    
    return json.dumps(response)

@app.route("/api/validate", methods=["POST"])
@api_login_required
def validate():
    return json.dumps({
            "success": True,
        })
   
@app.route('/api/find', methods=["POST"])
@api_login_required
def lookup():
    ident = request.get_json(force=True)["ident"] # not safe? fix later
    if(ident == None):
        return {
            "success": False,
            "message": "Tail/flight number is formatted incorrectly",
        }
    payload = {'max_pages': 1}
    auth_header = {'x-apikey':apiKey}

    response = requests.get(apiUrl + f"flights/{ident}", params=payload, headers=auth_header)

    if response.status_code == 200:
        j = response.json()

        jtxt=json.dumps(j, indent=4)

        print("***************************************************")
        print("***************************************************")
        print("***************************************************")
        print(jtxt)

        flightcount = len(j["flights"])

        if (flightcount < 1):
            return {
                "success": False,
                "message": "Not found",
            }
        
        tripdate = j["flights"][0]["scheduled_off"][:10]
        origin = j["flights"][0]["origin"]
        destination = j["flights"][0]["destination"]
        filed_ete = j["flights"][0]["filed_ete"]
        otxt = origin["code"] + "/" + origin["city"]
        dtxt = destination["code"] + "/" + destination["city"]
        duration = str(datetime.timedelta(seconds=int(filed_ete)))

        cost = '$' + '{:.2f}'.format(int(0.1 * int(filed_ete)) / 4)



        def handleData(filed_ete):
            return {
                "tripdate": j["flights"][0]["scheduled_off"][:10],
                "origin": j["flights"][0]["origin"],
                "destination": j["flights"][0]["destination"],
                "duration": str(datetime.timedelta(seconds=int(filed_ete))),
                "cost": '$' + '{:.2f}'.format(int(0.1 * int(filed_ete)) / 4),
            }

        print(handleData(j["flights"][0]["filed_ete"]))

        data = [handleData(flight["filed_ete"]) for flight in j["flights"]]


        return {
            "success": True,
            "flights":  data
        }
    else:
        return {
            "success": False,
            "message": "There was a problem on the server"
        }
        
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

