# IMPORT
import json
import db

import flask
import datetime
import requests
import os
import re
import qrcode
from utils.constants import EXPIRATION_DATE_DAYS, DEFAULT_PRICES, DEFAULT_GALLONS, COST_PER_REC
from utils.helpers import api_login_required
from utils.ips import block_ips
from utils.mail import createMail, sendMail
from utils.payment import handle_payment_intent_succeeded, getApp as paymentGetApp

from password_strength import PasswordPolicy

from flask import render_template
from flask import request
from flask import redirect
from flask import make_response

from flask_session import Session
from flask_cors import CORS

from dotenv import load_dotenv

import stripe
stripe.api_key = os.getenv("STRIPE_PRIVATE_KEY")
STRIPE_ENDPOINT_SECRET = os.getenv("STRIPE_ENDPOINT_SECRET")


load_dotenv()

apiUrl = "https://aeroapi.flightaware.com/aeroapi/"
apiKey = os.getenv("API_KEY")

passwordPolicy = PasswordPolicy.from_names(strength=0.2)
#  IMPORT DONE

app = flask.Flask(__name__,
                  static_url_path="",
                  static_folder="web/dev/static" if int(os.getenv("BUILD")) == 0 else "web/build/static",
                  template_folder="web/dev/templates" if int(os.getenv("BUILD")) == 0 else "web/build/templates")

'''
with app.app_context():
    pass
'''
def createQRCode():
    data = "NNN999"
    qr = qrcode.QRCode(border=1, version=1, box_size=10)

    qr.add_data(data)  #  check discord brob blud bluddyu

    img = qr.make_image(fill_color="black", back_color="white")

    img.save("./web/build/static/qr/" + data + ".png")


createQRCode()


def GPHPlaneType(planeType):
    match planeType:
        case "small":
            #   small private
            return 10
        case "medium":
            #   large private or small commercial
            return 20
        case "large":
            #   commercial
            return 30
        case _:
            return 10

def calculateRecs(filed_ete, GallonsPerHour, flight_type="private"):

    gph = float(GallonsPerHour) if float(GallonsPerHour) > 0 else DEFAULT_GALLONS[flight_type] # placeholder value
    return '{:.2f}'.format(
            float(filed_ete) / 3600 * float(gph) / 44.37
            )

def calculateRecsPerHour(GallonsPerHour, flight_type="private"):
    print("GPH:", GallonsPerHour)
    gph = float(GallonsPerHour) if float(GallonsPerHour) > 0 else DEFAULT_GALLONS[flight_type] # placeholder value
    return float(gph) / 44.37

def calculateCarbon(filed_ete, GallonsPerHour, flight_type="private"):

    gph = float(GallonsPerHour) if float(GallonsPerHour) > 0 else DEFAULT_GALLONS[flight_type] # placeholder value
    return '{:.2f}'.format(
            float(filed_ete) / 3600 * float(gph) * 21.5
            )

def calculateCarbonPerHour(GallonsPerHour, flight_type="private"):
    print("GPH:", GallonsPerHour)
    gph = float(GallonsPerHour) if float(GallonsPerHour) > 0 else DEFAULT_GALLONS[flight_type] # placeholder value
    return float(gph) * 21.5


def calculateCost(filed_ete, CostPerHour):

    cost = float(CostPerHour) if float(CostPerHour) > 0 else 5 # to prevent payment errors
    return '${:.2f}'.format(
            float(filed_ete) / 3600 * float(cost)
            )

def formatCost(cost):
    return '${:.2f}'.format(
        float(cost)
    )

def findAircraftCode(flights):

    for flight in flights:
        if flight["aircraft_type"] != None:
            return str(flight["aircraft_type"])
    return None

"""
@app.route('/', methods=['GET', 'POST'])
#  @login_required
def default():
    print("working on creating mail", flush=True)
    print(app.config, flush=True)

    qr = []
    for qrfile in glob.glob(str(pathlib.Path(__file__).parent.resolve())+"/web/static/qr/*.png"):
        qr.append({'tail': qrfile[-10:][:6]})
    qr = sorted(qr, key=itemgetter("tail"), reverse=True)

    # 

    return render_template('examples.html', qr=qr)
"""

@app.errorhandler(404)
def not_found(e):
    app.logger.warning(e)
    return render_template("notfound.html", error_code=str(e)[:3], message=str(e)[str(e).index(':') + 1:]) , 404

@app.route("/", methods=["GET", "POST"])
@block_ips
#  @login_required
def default():
    #  new splash
    return render_template("splash.html")

@app.route("/tails/<tail>", methods=["GET", "POST"])
@block_ips
def getApp(tail=None):
    return redirect("/")

@app.route("/policy", methods=["GET", "POST"]) # privacy policy page
@block_ips
#  @login_required
def policy():
    return render_template("policy.html")

@app.route("/test-leaderboard", methods=["GET"])
@block_ips
def testLB():
    user = request.args.get("user")

    return db.dbManager.getTotalPayout(user)

@app.route("/api/leaderboard")
@block_ips
def fetchLeaderboard():
    bottom = int(request.args.get("bottom"))
    top = int(request.args.get("top"))
    lbType = request.args.get("statType")

    return db.dbManager.leaderboardLazyLoading(bottom, top, lbType.lower())
    
@app.route("/codes", methods=["GET"])
@block_ips
def demoQr():
    qrs = []
    url = "./web/build/static/codes/qr"
    for filename in os.listdir(url):
        if filename.endswith(".png"):
            qrs.append((filename.split(".")[0], "qr/" + filename))

    print("\n\nh:")
    print(qrs)

    return render_template("qr-codes.html", files=qrs)

@app.route("/brandon", methods=["GET"])
@block_ips
def brandon():
    qrs = []
    url = "./web/build/static/codes/brandon"
    for filename in os.listdir(url):
        if filename.endswith(".png"):
            qrs.append((filename.split(".")[0], "brandon/" + filename))

    return render_template("qr-codes.html", files=qrs, title="QR Codes: Brandon")

@app.route("/app-portal", methods=["GET"])
@block_ips
def app_portal():
    return render_template("app-portal.html")

@app.route("/api/logout", methods=["POST"])
@block_ips
@api_login_required
def logout():
    data = request.get_json(force=True)
    app.logger.warning(data)
    logout_res = db.dbManager.logout(data.get("username"), data.get("session"))
    app.logger.warning(logout_res)
    return json.dumps(logout_res)

@app.route("/api/get-gallons-JSON", methods=["GET"])
@block_ips
@api_login_required
def getGallonsJSON(): # test this code
    return json.dumps(db.dbManager.getGallonsPerHourJSON())

@app.route("/api/get-defaults", methods=["GET"])
@block_ips
@api_login_required
def getDefaults():
    default_price = DEFAULT_PRICES.get("private")
    rph = float(calculateRecsPerHour(0, "private"))
    return {
        "costPerHour": COST_PER_REC * rph,
        "recsPerHour": rph,
        "carbonPerHour": calculateCarbonPerHour(0, "private"),
    }


@app.route("/api/check-password", methods=["POST"])
@block_ips
def checkPasswordStrength(): # test this code
    data = request.get_json(force=True)
    if not data.get("password"):
        return json.dumps({"success": False, "message": "Please provide a password"})
    if len(passwordPolicy.test(data.get("password"))) == 0: # passed the test
        return json.dumps({"success": True, "message": "Successful"})
    return json.dumps({"success": False, "message": "Password is too weak"})

@app.route("/api/calculate-RECs", methods=["GET"])
@block_ips
def calculate_recs():
    flightTime = request.args.get("time") if request.args.get("time") else None
    flightDistance = request.args.get("dist") if request.args.get("dist") else None
    planeCostPerHour = GPHPlaneType(request.args.get("type"))

    if (not flightTime): # for now
        return json.dumps({"success": False, "message": "Please provide a flight time"})

    return json.dumps({
        "success": True,
        "message": "Successful", 
        "cost": calculateCost(flightTime, planeCostPerHour),
        "recs": calculateRecs(flightTime, planeCostPerHour)
        })

@app.route("/contact", methods=["GET", "POST"])
@block_ips
def contact_page():
    if request.method == "GET":
        return render_template("contact.html")
    else:
        email = re.match("^[a-zA-Z0-9@_.]+$", request.form.get("email")).group() if request.form.get("email") and re.match("^[a-zA-Z0-9@_.]+$", request.form.get("email")) else None
        message = request.form.get("message") if request.form.get("message") else None
        name = re.match("^[a-zA-Z0-9@_.]+$", request.form.get("name")).group() if request.form.get("name") and re.match("^[a-zA-Z0-9@_.]+$", request.form.get("name")) else None
        if email:
            sendMail("greenskyemailverify@gmail.com", "Email: " + email + "\nName: "+ name if name else None + "\nMessage: " + message if message else "", template="contact" )
        return render_template("contactSent.html", email=email)

@app.route("/api/remote-login", methods=["POST"])
@block_ips
def remote_login():
    data = request.get_json(force=True)
    if data is None:
        return {"success": False, "username": "Issue sending data"}
    if data.get("username") is None or data.get("username") == "":
        return {"success": False, "username": "Username cannot be empty"}
    if data.get("password") is None or data.get("password") == "":
        return {"success": False, "password": "Password cannot be empty"}
    username = re.match("^[a-zA-Z0-9@.]+$", data.get("username"))
    password = re.match("^[a-zA-Z0-9!@# $%_]+$", data.get("password"))

    if (username is None or password is None):
        return {"success": False, "password": "Password or username cannot be empty"}

    response = db.dbManager.login(name=username.group(), password=password.group())

    return json.dumps(response)

# ACCOUNT CONFIRMATION AFTER MAKING A NEW ACCOUNT

@app.route("/api/confirm-account", methods=["POST"])
@block_ips
def api_confirm_account():
    data = request.get_json(force=True)
    if data.get("code") is None or data.get("username") is None or re.match("^[a-zA-Z0-9@.]+$", data.get("username")) is None:
        return {"success": False, "username": "Username or code cannot be empty"}


    return json.dumps(db.dbManager.verify_email_token(re.match("^[0-9]{6}$", data.get("code")).group(), re.match("^[a-zA-Z0-9@.]+$", data.get("username")).group()))

@app.route("/api/new-account", methods=["POST"])
@block_ips
def newAccount():
    data = request.get_json(force=True)
    if data is None:
        return {"success": False, "usernameError": "Issue sending data"}
    if data.get("username") is None or data.get("username") == "":
        return {"success": False, "usernameError": "Username cannot be empty"}
    if data.get("email") is None or data.get("email") == "":
        return {"success": False, "emailError": "Email cannot be empty"}
    if data.get("password") is None or data.get("password") == "":
        return {"success": False, "passwordError": "Password cannot be empty"}
    username = re.match("^[a-zA-Z0-9_]+$", data.get("username"))
    email = re.match(
            "^[a-zA-Z0-9._]+[@]{1}[a-zA-Z0-9._]+$", data.get("email"))
    password = re.match("^[a-zA-Z0-9!@# $%_]+$", data.get("password"))


    if username is None or username == "" or email is None or password is None or password == "":
        return {"success": False, "passwordError": "Password, username, and email cannot be empty"}

    if len(passwordPolicy.test(password)) != 0:
        return {"success": False, "passwordError": "Password is too weak"}
    response = db.dbManager.add_user(
            name=username.group(), mail=email.group(), password=password.group())

    return json.dumps(response)


@app.route("/api/delete-account", methods=["POST"]) 
@block_ips
@api_login_required
def delete_account():
    data = request.get_json(force=True)
    if data is None:
        return {"success": False}
    if data.get("username") is None or data.get("username") == "":
        return {"success": False}
    if data.get("password") is None or data.get("password") == "":
        return {"success": False}
    username = re.match("^[a-zA-Z0-9_]+$", data.get("username"))
    password = re.match("^[a-zA-Z0-9!@# $%_]+$", data.get("password"))

    response = db.dbManager.remove_user(
            name=username.group(), password=password.group())
    return json.dumps(response)



@app.route("/api/publishable-key", methods=["POST"])
@block_ips
def fetch_public_key():
    return json.dumps(os.getenv("STRIPE_PUBLISHABLE_KEY"))

@app.route("/api/request-payment", methods=["POST"])
@block_ips
def request_payment():
    app.logger.warning("Requesting payment")
    data = request.get_json(force=True)
    cost = int(data.get("cost")) if data.get("cost") else None
    offset_percent = int(data.get("offset_percent")) if data.get("offset_percent") else 0
    recs = int(data.get("recs")) if data.get("recs") else 0
    carbon = float(data.get("carbon")) if data.get("carbon") else 0
    flightData = data.get("flightData")
    app.logger.warning(flightData)

    if (type(cost) != int or cost < 0 or cost > 200000): # check cost is valid
        app.logger.warning(type(cost))
        app.logger.warning(type(cost) == int)
        return json.dumps(dict(success = False))
    if (type(offset_percent) != int or offset_percent < 0 or offset_percent > 100): # check offset_percent is valid
        app.logger.warning(type(offset_percent))
        app.logger.warning(type(offset_percent) == int)
        return json.dumps(dict(success = False))
    if (type(recs) != int or recs < 0 or recs > 2000): # check recs is valid
        app.logger.warning(type(recs))
        app.logger.warning(type(recs) == int)
        return json.dumps(dict(success = False))
    if (type(carbon) != float or carbon < 0 or carbon > 10_000_000): # check carbon is valid
        app.logger.warning(type(carbon))
        app.logger.warning(type(carbon) == float)
        return json.dumps(dict(success = False))
    customerId = None
    if data.get("username") is None or data.get("username") == "":
        return {"success": False, "message": "Username cannot be empty"}
    
    username = re.match("^[a-zA-Z0-9_]+$", data.get("username")).group()

    session = data.get("session")
    # verify user
    # app.logger.warning("Name: ", username)
    # app.logger.warning("Session: ", session)

    if db.dbManager.check_session(username, session).get("success"):
        id = db.dbManager.retrieveCustomerId(username) if username != "Guest" else None

        newPayment = db.dbManager.createNewPaymentHistory(username, offset_percent=offset_percent, money_spent=cost, recs=recs, carbon=carbon, flightData=flightData)
        app.logger.warning(newPayment)
        if id != "" and id != None and username != "Guest": # payed before
            # check if customer id is valid
            try:
                retrievedCustomer = stripe.Customer.retrieve(id) # if this line doesn't error, id is valid
                customerId = id
            except stripe.error.InvalidRequestError: # invalid id
                app.logger.warning("id is invalid")
                customerId = stripe.Customer.create()["id"]
                db.dbManager.addCustomerId(username, customerId)
            except Exception as e: # Some other error?
                app.logger.warning("Unidentified Payment Error: ", e)
                return json.dumps(dict(success = False))

        else: # new customer
            app.logger.warning("new customer")
            customerId = stripe.Customer.create()["id"]
            if (username != "Guest"):
                db.dbManager.addCustomerId(username, customerId)
    else:
        # invalid session
        app.logger.warning("invalid customer")
        return json.dumps(dict(success = False))



    ephemeralKey = stripe.EphemeralKey.create(
            customer=customerId,
            stripe_version='2023-08-16',
            )
    paymentIntent = stripe.PaymentIntent.create(
            amount=cost,
            currency='usd',
            customer=customerId,
            metadata=dict(offset_percent=offset_percent, recs=recs, username=username),
            # optional (enabled default).
            automatic_payment_methods={
                'enabled': True,
                },
            )

    response = dict(
            success = True,
            clientSecret = paymentIntent.client_secret,
            ephemeralKeySecret=ephemeralKey.secret,
            customerId=customerId,
            publishableKey=os.getenv("STRIPE_PUBLISHABLE_KEY")
            )

    app.logger.warning(response)


    return json.dumps(response)

@app.route("/api/stripe-webhook", methods=["POST"])
@block_ips
def stripe_webhook():
    app.logger.warning("WEBHOOK ACTIVATED!")
    event = None
    payload = request.data

    try:
        event = json.loads(payload)
    except json.decoder.JSONDecodeError as e:
        app.logger.error('Webhook error while parsing basic request.' + str(e))
        return json.dumps(dict(success=False))

    # Verify source of request
    sig_header = request.headers.get('stripe-signature')
    try:
        event = stripe.Webhook.construct_event(
                payload, sig_header, STRIPE_ENDPOINT_SECRET
                )
    except stripe.error.SignatureVerificationError as e:
        app.logger.error('Webhook signature verification failed. Error: ' + str(e))
        return json.dumps(dict(success=False))

    #  Handle the event
    if event and event['type'] == 'payment_intent.succeeded':
        payment_intent = event['data']['object']  # contains a stripe.PaymentIntent
        app.logger.warning('Payment for {} succeeded'.format(payment_intent['amount']))
        app.logger.warning("Payment Intent: ")
        app.logger.warning(payment_intent)

        handle_payment_intent_succeeded(payment_intent, amount=payment_intent['amount'])
    elif event['type'] == 'payment_method.attached':
        payment_method = event['data']['object']  #  contains a stripe.PaymentMethod
        #  Then define and call a method to handle the successful attachment of a PaymentMethod.
    else:
        #  Unexpected event type
        app.logger.warning('Unhandled event type: {}'.format(event['type']))

    return json.dumps(dict(success=True))


@app.route("/api/reset-password", methods=["POST"])
@block_ips
def reset_password():
    data = request.get_json(force=True)

    if data.get("email") is None or data.get("email") == "":
        return {"success": False, "message": "email cannot be empty"}

    email = re.match("^[a-zA-Z0-9._]+[@]{1}[a-zA-Z0-9._]+$", data.get("email"))

    if (email is None or email == ""):
        return {"success": False, "message": "email cannot be empty"}

    return json.dumps(db.dbManager.generate_reset_password(email.group()))

@app.route("/operator-login", methods=["GET", "POST"])
@block_ips
def operator_login():
    if request.method == "POST":
        username = re.match("^[a-zA-Z0-9@_.]+$", request.form.get("username"))
        password = re.match("^[a-zA-Z0-9!@# $%_]+$", request.form.get("password"))

        if (username is None or password is None):
            return {"success": False, "message": "Password or username cannot be empty"}

        response = db.dbManager.login(name=username.group(), password=password.group(), isOperator=True)

        if (not response["success"] and response.get("email") != None and not response.get("verify")):

            returnResponse = make_response(render_template("verify-email.html", userEmail=response["email"], timeLeft=response["timeLeft"]))
            returnResponse.set_cookie(key="user",
                                      value=response["username"] + "/" + response["email"],
                                      max_age=datetime.datetime.now() + datetime.timedelta(days=EXPIRATION_DATE_DAYS),
                                      expires=datetime.datetime.now() + datetime.timedelta(days=EXPIRATION_DATE_DAYS),
                                      secure=True,
                                      httponly=True
                                      )

            return returnResponse

        return json.dumps(response)
    else:
        return render_template("operator-login.html")

@app.route("/api/resend-verify-email", methods=["POST"])
@block_ips
def resend_verify_email():
    data = request.get_json(force=True)

    email = re.match("^[a-zA-Z0-9._]+[@]{1}[a-zA-Z0-9._]+$", data.get("email"))
    resendCode = bool(data.get("resendCode"))

    if (email is None or email == ""):
        return {"success": False, "message": "email cannot be empty"}


    return db.dbManager.generate_email_token(email.group(), resendCode=resendCode)

@app.route("/verify-email", methods=["POST"])
@block_ips
def web_verify_email():
    user = request.cookies.get("user")
    data = request.get_json(force=True)


    if (not user):
        return "User not found!"

    user = user.split("/")

    res = db.dbManager.verify_email_token(data.get("digits"), user[0], isOperator=True)

    return res

@app.route("/api/validate-reset-password", methods=["POST"])
@block_ips
def validate_reset_password():
    data = request.get_json(force=True)
    new_password = re.match("^[a-zA-Z0-9!@# $%_]+$", data["password"])

    if (new_password is None or new_password == ""):
        return {"success": False, "passwordError": "Please provide a password", "logOut": False}

    if len(passwordPolicy.test(new_password)) != 0:
        return {"success": False, "passwordError": "Password is too weak", "logOut": False}


    return json.dumps(db.dbManager.reset_password(new_password.group(), data["token"]))

@app.route("/reset-password", methods=["GET"])
@block_ips
def confirm_reset_password():
    token = request.args.get("token") if request.args.get("token") else "null"
    username = request.args.get("username") if request.args.get("username") else "null"

    if (token == "null" or username == "null"):
        return redirect("/")

    return render_template("reset-password.html", token=token, username=username)

@app.route("/api/validate", methods=["POST"])
@block_ips
@api_login_required
def validate():
    return json.dumps({
        "success": True,
    })

@app.route("/api/get-payments", methods=["POST"])
@block_ips
@api_login_required
def getPayments():
    jsonData = request.get_json(force=True)
    top = jsonData.get("top")
    bottom = jsonData.get("bottom")
    username = jsonData.get("username")

    return json.dumps(db.dbManager.lazyLoadPaymentHistory(username, top, bottom))

@app.route("/api/find", methods=["POST"])
@block_ips
@api_login_required
def lookup():
    jsonData = request.get_json(force=True)
    ident_json = jsonData.get("ident")
    flight_type = jsonData.get("flightType") if jsonData.get("flightType") else "private"
    default_price = DEFAULT_PRICES.get("private") if flight_type == "private" else DEFAULT_PRICES.get("commercial")

    if (not ident_json):
        return {
                "success": False,
                "message": "Tail/flight number is formatted incorrectly",
                }

    ident = re.match("[a-zA-Z0-9]+", ident_json)
    if (ident is None):
        return {
                "success": False,
                "message": "Tail/flight number is formatted incorrectly",
                }
    payload = {"max_pages": 1, "end": str(datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"))}
    auth_header = {"x-apikey": apiKey}

    ident = ident.group().capitalize().strip()

    response = requests.get(
            apiUrl + f"flights/{ident}", params=payload, headers=auth_header)

    if response.status_code == 200:
        j = response.json()

        jtxt = json.dumps(j, indent=4)

        # print("***************************************************")
        # print("***************************************************")
        # print("***************************************************")
        print(jtxt, flush=True)

        #  print(j)

        flightcount = len(j["flights"])

        if (flightcount < 1):  # lookup in database aircraft table
            dbTailData = db.dbManager.getCostByTail(ident)
            if (dbTailData.get("success") is True):
                data = dbTailData.get("data")
                gph = data.get("GallonsPerHour")
                
                return {
                        "success": True,
                        "assistiveData": True,  # means data is not complete
                        "registration": ident,
                        "aircraftType": data.get("Aircraft"),
                        "costPerHour": (COST_PER_REC * float(calculateRecsPerHour(gph, flight_type=flight_type))) if gph else default_price,
                        "recsPerHour": calculateRecsPerHour(gph, flight_type=flight_type),
                        "carbonPerHour": calculateCarbonPerHour(gph, flight_type=flight_type),
                        }
            else:
                return {
                        "success": True,
                        "assistiveData": True,
                        "costPerHour": (COST_PER_REC * float(calculateRecsPerHour(0, flight_type=flight_type))) if not flight_type == "commercial" else default_price,
                        "recsPerHour": default_price / COST_PER_REC if flight_type == "commercial" else  calculateRecsPerHour(0, flight_type=flight_type),
                        "carbonPerHour": default_price / COST_PER_REC if flight_type == "commercial" else  calculateCarbonPerHour(0, flight_type=flight_type),
                        "message": dbTailData["message"],
                        }

        data = []
        aircraftCode = findAircraftCode(j["flights"])
        info = db.dbManager.getAircraftInfo(aircraftCode)
        for flight in j["flights"]:
            d = {}

            if (not flight.get("filed_ete")):
                continue

            try:
                if not info["success"] is True:
                    raise Exception(info["message"])

                d = {
                        "registration": flight["registration"],
                        "origin": flight["origin"]["code"] if flight["origin"] != None else "?",
                        "departure":
                        flight["actual_off"] if flight["actual_off"] != None
                        else flight["estimated_off"] if flight["estimated_off"] != None
                        else flight["scheduled_off"] if flight["scheduled_off"] != None
                        else "Unavailable",
                        "arrival":
                        flight["actual_on"] if flight["actual_on"] != None
                        else flight["estimated_on"] if flight["estimated_on"] != None
                        else flight["scheduled_on"] if flight["scheduled_on"] != None
                        else "Unavailable",
                        "destination": flight["destination"]["code"] if flight["destination"] != None else "?",
                        "distance": flight["route_distance"],
                        "duration": str(datetime.timedelta(seconds=int(flight["filed_ete"]))),
                        "recs": calculateRecs(flight["filed_ete"], info["GallonsPerHour"]),
                        "carbon": calculateCarbon(flight["filed_ete"], info["GallonsPerHour"]),
                        "cost": formatCost(COST_PER_REC * float(calculateRecs(flight["filed_ete"], info["GallonsPerHour"]))),
                        "icao": flight["ident_icao"],
                        "iata": flight["ident_iata"],
                        "fa_flight_id": flight["fa_flight_id"],
                        "aircraftType": info.get("aircraft"),
                  }
            except Exception as e:
                app.logger.error("Exception getting flight details: " + str(e))
                app.logger.error("flight info: ")
                app.logger.error(flight)

                return {
                        "success": True,
                        "assistiveData": True,
                        "costPerHour": default_price,
                        "aircraftType": info.get("aircraft"),
                        "recsPerHour": calculateRecsPerHour(0, flight_type=flight_type) if flight_type == "private" else (default_price / COST_PER_REC),
                        "message": "Flight Info Is Not Complete",
                        }
                
            if (flight["ident_icao"] and flight["ident_icao"].capitalize() == ident) or (flight["ident_iata"] and flight["ident_iata"].capitalize() == ident):
                return {"success": True,  "flights": [d]}

            data.append(d)

        #  debugging

        """
        def printDict(d):
            print("\n".join(f"{k}: {v}" for k, v in d.items()))

        for d in data:
            printDict(d)
            print("\n")
        """
        return {
                "success": True,
                "flights":  data
                }
    else:
        return {
                "success": False,
                "message": "An error occured on the server"
                }

def createApp() -> flask.Flask:
    app.config["SESSION_PERMANENT"] = True
    app.config["SESSION_TYPE"] = "filesystem"
    app.config["PERMANENT_SESSION_LIFETIME"] = datetime.timedelta(hours=4)
    app.config["SESSION_FILE_THRESHOLD"] = 100
    app.config["TEMPLATES_AUTO_RELOAD"] = True

    app.config["MAIL_SERVER"]= os.getenv("MAIL_SERVER")
    app.config["MAIL_USERNAME"] = os.getenv("MAIL_USERNAME")
    app.config["MAIL_PASSWORD"] = os.getenv("MAIL_PASSWORD")
    app.config["MAIL_USE_SSL"] = True
    app.config["MAIL_PORT"] = int(os.getenv("MAIL_PORT"))
    # app.config["SERVER_NAME"] = "skies.green"
    # app.config["SERVER_NAME"] = "127.0.0.1:8080"

    """
    app.config.update(dict(
        MAIL_SERVER = os.getenv("MAIL_SERVER"),
        MAIL_USERNAME =  os.getenv("MAIL_USERNAME"),
        MAIL_PASSWORD = os.getenv("MAIL_PASSWORD"),
        MAIL_USE_SSL = True,
        MAIL_PORT = int(os.getenv("MAIL_PORT")),
        ))
    """

    Session(app)
    CORS(app)

    app.logger.warning("WARNING = INFO")

    createMail(app)
    db.dbManager.getApp(app)
    paymentGetApp(app)

    return app

if __name__ == "__main__":
    app = createApp()
    app.run(host="0.0.0.0", port=8080, debug=True)
