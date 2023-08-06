# Greenskies flask server
### (NOTE) This closely resembles the server setup from the [digital ocean tutorial](https://www.digitalocean.com/community/tutorials/how-to-serve-flask-applications-with-gunicorn-and-nginx-on-ubuntu-22-04#step-3-setting-up-a-flask-application)
## Setting up the user

* To set up the user, create a new user by calling `adduser <username>`  
* Next, modify the permissions of the user by calling `usermod -a -G sudo <username>`  (this adds the sudo group to the user)  
* To check if the change was successful, use an editor like nano to view the /etc/group file. You should see **`sudo:x:27:(other users),<username>`** If that's not what you see, make sure to edit the file accordingly
* If you followed the steps correctly, the user should have sudo permissions.

## Setting up flask and gunicorn

* Firstly, make sure you're logged in the user you created above by running the command `sudo -u <user> bash`
* Next, download the github repo in your home directory. In order to be able to git pull successfully, make sure to run the ssh-keygen command and copy rsa_key.pub key (which can be found in the `.ssh` directory of the home directory of the user) into your github settings page. Then, you will be able to clone the repo by using the code dropdown --> SSH
* To install python and pip, run the following commands:
    ```
        sudo apt install python3-venv
        sudo apt install python3-pip python3-dev build-essential libssl-dev libffi-dev python3-setuptools
    ```
* To set up the virtual environment, run `python3 -m venv <env_name>` to install, and `source <env_name>/bin/activate` to enable
* Then, run the following commands to install the necessary dependencies:
    ```
        sudo pip3 install -r requirements.txt
        pip install wheel
        pip install gunicorn flask
    ```
* Here are some tests you can run to make sure everything is working (make sure firewall is disabled for this test)
    ```
        gunicorn --bind 0.0.0.0:8080  wsgi:app
    ```
* Now you can stop the gunicorn by using ctrl+c and stop the venv by using the command `deactivate`

## setting up nginx
* Firstly, install install nginx by running `sudo apt install nginx`
* Now, create the service file in `/etc/systemd/system/<app_name>.service` to run the gunicorn file. These should be the contents (appn name is the github repo name):
    ```
    [Unit]
    Description=Gunicorn instance to serve myproject
    After=network.target

    [Service]
    User=greensky
    Group=www-data
    WorkingDirectory=/home/<user>/<app_name>
    Environment="PATH=/home/<user>/<app_name>/<env_name>/bin"
    ExecStart=/home/<user>/<app_name>/<env_name>/bin/gunicorn --workers 3 --bind unix:<app_name>.sock -m 007 wsgi:app

    [Install]
    WantedBy=multi-user.target
    ```



## Setting up the firewall

* To enable the firewall, execute these commands
```
    sudo ufw enable
    sudo ufw allow 22
    sudo ufw allow mysql
    sudo ufw status
    sudo ufw allow 3306
    sudo ufw allow 33060
    sudo ufw allow 'Nginx Full'
```

