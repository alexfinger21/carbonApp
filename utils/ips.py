from flask import redirect, request
from functools import wraps
from utils.constants import LIMIT_REQUEST_PER_SEC
import time
import json

from db import dbManager

current_ips = dict() # ip -> [tick of each request]

def shortenRequestList(arr):
    for i, lastTick in enumerate(arr):
        if (time.time() - lastTick > 1):
            arr.pop(i)

def block_ips(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):

        ip = request.environ.get('HTTP_X_REAL_IP', request.remote_addr)

        ipCheckRes = dbManager.checkIP(ip)

        print(f"ip: {ip}", flush=True)
        print(current_ips, flush=True)

        if (ipCheckRes["banned"] == True):
            return json.dumps(ipCheckRes)
        else:
            if (current_ips.get(ip)):
                shortenRequestList(current_ips.get(ip))
                print(len(current_ips[ip]))
                if (len(current_ips[ip]) >= LIMIT_REQUEST_PER_SEC - 1):
                    print("HERE oOK")
                    return json.dumps(dbManager.setIP(ip) | {"banned": True})
                else:
                    current_ips[ip].append(time.time())
            else:
                current_ips[ip] = [time.time()]

        return f(*args, **kwargs)

    return decorated_function
