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

def calculateCost(filed_ete, CPH):
    print(str(filed_ete) + " - " + str(CPH))
    return '$' + '{:.2f}'.format(
        float(filed_ete) / 3600.0 * float(CPH)
    )
@app.route('/api/logout', methods=["POST"])
@api_login_required
def logout():
    data = request.get_json(force=True)
    print(data)
    logout_res = db.dbManager.logout(data.get("username"), data.get("session"))
    return json.dumps(logout_res)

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
    if data == None:
        return {"success": False, "username": "Issue sending data"}
    if data["username"] == None or data["username"] == "":
        return {"success": False, "username": "Username cannot be empty"}
    if data["password"] == None or data["password"] == "":
        return {"success": False, "password": "Password cannot be empty"}
    username = re.match("[a-zA-Z0-9@.]+", data["username"]).group()
    password = re.match("[a-zA-Z0-9!@#$%_]+", data["password"]).group()
    response = db.dbManager.login(name=username, password=password)
    
    return json.dumps(response)

@app.route("/api/new_account", methods=["POST"])
def newAccount():
    data = request.get_json(force=True)
    if data == None:
        return {"success": False, "usernameError": "Issue sending data"}
    if data["username"] == None or data["username"] == "":
        return {"success": False, "usernameError": "Username cannot be empty"}
    if data["email"] == None or data["email"] == "":
        return {"success": False, "emailError": "Email cannot be empty"}
    if data["password"] == None or data["password"] == "":
        return {"success": False, "passwordError": "Password cannot be empty"}
    username = re.match("[a-zA-Z0-9_]+", data["username"]).group()
    email = re.match("[a-zA-Z0-9._]+[@]{1}[a-zA-Z0-9._]+", data["email"]).group()
    password = re.match("[a-zA-Z0-9!@#$%_]+", data["password"]).group()
    response = db.dbManager.add_user(name=username, mail=email, password=password)
    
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
    
    ident_json = request.get_json(force=True)["ident"]
    
    if (not ident_json):
        return {
            "success": False,
            "message": "Tail/flight number is formatted incorrectly",
        }
        
    ident = re.match("[a-zA-Z0-9]+", ident_json).group().capitalize().strip()
    if (ident == None):
        return {
            "success": False,
            "message": "Tail/flight number is formatted incorrectly",
        }
    payload = {'max_pages': 2}
    auth_header = {'x-apikey':apiKey}

    response = requests.get(apiUrl + f"flights/{ident}", params=payload, headers=auth_header)

    print(response)

    if response.status_code == 200:
        j = response.json()

        """jtxt=json.dumps(j, indent=4)

        print("***************************************************")
        print("***************************************************")
        print("***************************************************")
        print(jtxt)"""

        print(j)

        flightcount = len(j["flights"])

        if (flightcount < 1):
            return {
                "success": False,
                "message": "Not found",
            }
        
        data = []
        for flight in j["flights"]:
            d = {}
            try:
                print("AIRCRAFT CODE: " + str(flight["aircraft_type"]))
                info = db.dbManager.getAircraftInfo(flight["aircraft_type"])
                if not info["success"] == True:
                    raise Exception(info["message"])

                d = {
                    "registration": flight["registration"],
                    "tripdate": str(flight["scheduled_off"]),
                    "origin": flight["origin"]["name"] if flight["origin"] != None else "?",
                    "destination": flight["destination"]["name"] if flight["destination"] != None else "?",
                    "distance": flight["route_distance"],
                    "duration": str(datetime.timedelta(seconds=int(flight["filed_ete"]))),
                    "cost": calculateCost( flight["filed_ete"], info["CPH"] ),
                    "icao": flight["ident_icao"],
                    "iata": flight["ident_iata"],
                }
            except Exception as e:
                print("Exception getting flight details: " + str(e))
                return {
                    "success": False,
                    "message": "Flight Info Is Not Complete",
                }
            if (flight["ident_icao"] and flight["ident_icao"].capitalize() == ident) or (flight["ident_iata"] and flight["ident_iata"].capitalize() == ident):
                print(d)
                return {"success": True,  "flights": [d]}
            
            data.append(d)
            

        #debugging
        def printDict(d):
            print("\n".join(f"{k}: {v}" for k, v in d.items()))

        for d in data:
            printDict(d)
            print("\n")

        return {
            "success": True,
            "flights":  data
        }
    else:
        return {
            "success": False,
            "message": "An error occured on the server"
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

    app.run(host="0.0.0.0", port=8080)

