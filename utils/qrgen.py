from datetime import datetime
import os
import requests
import json
import qrcode
from time import strftime
from pathlib import Path

from dotenv import load_dotenv
load_dotenv()

apiUrl = "https://aeroapi.flightaware.com/aeroapi/"
apiKey = os.getenv("API_KEY")

#makes a directory with the date and time under qrcodegenerator/name
def addTimestampDir(name):
    parent = str(Path(__file__).parent.resolve()) + f"\{name}"
    if not os.path.exists(parent):
        os.mkdir(parent, 0o666)
    now = datetime.now()
    timestamp = now.strftime("%Y%m%d-%H%M%S")
    path = os.path.join(parent, timestamp)
    os.mkdir(path, 0o666)
    return path
    

def createQRCode(folder, data, name="Unnamed"):
    print(folder)
    qr = qrcode.QRCode(
        border = 1,
        version = None, # size - set later with fit=True
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=10
    )
    
    qr.add_data(data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color = "white")
    
    img.save(folder + f"\{name}" + ".png")

def getQrCodes(icao):
    payload = {}
    auth_header = {'x-apikey':apiKey}
    response = requests.get(apiUrl + f"airports/{icao}/flights/scheduled_departures", params=payload, headers=auth_header)
    j = response.json()
    
    jtxt=json.dumps(j, indent=4)
    print("***************************************************")
    print("***************************************************")
    print("***************************************************")
    print(jtxt[0:5000])

    path = addTimestampDir("gen")
    
    for departure in j["scheduled_departures"]:
        code = departure["ident_icao"]
        createQRCode(path, "https://skies.green/tails/"+code, code)
        
def customQrCode(code, path=None):
    if not path:
        path=addTimestampDir("gen")
    createQRCode(path, "https://skies.green/tails/"+code, code)

#getQrCodes("KCGF")
path = addTimestampDir("gen")
customQrCode("N883TW", path)
customQrCode("N9021H", path)
customQrCode("N1LF", path)
customQrCode("N721TW", path)
customQrCode("N102DU", path)
customQrCode("N968NN", path)