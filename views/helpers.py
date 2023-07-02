import urllib
from flask import session, redirect, current_app as app
from functools import wraps
from utils import getUser

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        name = "" #change this later
        if (getUser(name)):
            return f(*args, **kwargs)
        else:
            return redirect("login")