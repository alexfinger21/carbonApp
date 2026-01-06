# Project Greenskies
## _Carbon Offsetting for Planes_

Company mission and stuff

## Setup
1. clone repo
2. simply run npm install (report any errors in issues)
3. after installing, make sure android studio is running with emulator ([guide](https://reactnative.dev/docs/environment-setup))
4. Run npm start and select your operating system OR run npx react-native run-android or run-ios

## Building to an APK file

### Setting up 
1. run `keytool -genkeypair -v -storetype PKCS12 -keystore my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000` with your key name and alias. back up the password because you will need it later. move the file into your android directory
2. add a grade.properties in android/.gradle/gradle.properties if it doesn't exist and add the following code.
    ```gradle
    MYAPP_UPLOAD_STORE_FILE=yourfilename.keystore
    MYAPP_UPLOAD_KEY_ALIAS=whatever_you_put
    MYAPP_UPLOAD_STORE_PASSWORD=doesnt_matter
    MYAPP_UPLOAD_KEY_PASSWORD=whatever_you_put
    ```
3. add this to android/app/build.gradle under android {} or replace it if it already exists. this code references the variables defined in gradle.properties
    ```gradle
    signingConfigs {
        if (project.hasProperty('MYAPP_UPLOAD_STORE_FILE')) {
            storeFile file(MYAPP_UPLOAD_STORE_FILE)
            storePassword MYAPP_UPLOAD_STORE_PASSWORD
            keyAlias MYAPP_UPLOAD_KEY_ALIAS
            keyPassword MYAPP_UPLOAD_KEY_PASSWORD
        }
        debug {
            storeFile file('debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    ```
4. if you're intending to build to an apk file instead of uploading to google store, download google's bundletool https://github.com/google/bundletool under the directory you are intending to run the build commands in
### Run the following Commands
1. to build the .aab file (to be uploaded to google play store) run `npx react-native build-android --mode=release`
this command will create a .aab file under android/app/build/outputs/bundle/release
2. if you want to get a singular apk file run 
    ```
    java -jar bundletool-all-1.15.2.jar build-apks --bundle=C:\Users\Dana\Documents\Code\reactNativeCarbon\android\app\build\outputs\bundle\release\app-release.aab --output=C:\Users\Dana\Documents\Code\reactNativeCarbon\android\app\build\outputs\bundle\release\app-release-build.apks --ks=C:\Users\Dana\Documents\Code\reactNativeCarbon\android\app\greenskies.keystore --ks-pass=pass:greensky --ks-key-alias=greenskies --key-pass=pass:greensky --mode=universal
    ```
    this command will generate a .apks file (collection of apk files) under android/app/build/outputs/bundle/release
3. to get a singular .apk file, unzip the .apks file to get the universal.apk file. on windows, you can run `tar -xvzf C:\absolute_path_to_app_directory\android\app\build\outputs\bundle\release\app-release-build.apks -C C:\absolute_path_to_app_directory\android\app\build\outputs\bundle\release`
this command will generate many files under android\app\build\outputs\bundle\release, one of which should be named **universal.apk**.

## Common errors
1. when attempting to build the .aab file you get `Error: Command failed with exit code 1: gradlew.bat app:bundleRelease`
solution:
    - run `npx react-native doctor` and exit and re-enter vscode
    - make sure your build.gradle files are correct. there's two of them: one under /android and one under /android/app so make sure you pasted signingConfigs into the one under /android/app
2. you get continuous EPERM errors from NodeWatcher.js. solution:
- run command prompt as admin and type `npm config edit`, which pulls up a notepad editor. Change the prefix variable to C:\Users\<User Name>\AppData\Roaming\npm
- If that doesn't work, you could try modding npm modules\metro-file-map\src\watchers\NodeWatcher.js using npm patch-package  https://dev.to/zhnedyalkow/the-easiest-way-to-patch-your-npm-package-4ece
- If none of these solutions work, run npx react-native start --reset-cache until it works. This doesn't fix the root cause of the issue and you might have to run it multiple times until it works.
3. you messed something up but you don't know what
solution: to get the history of all your commands in vscode and/or powershell run `Get-PSReadlineOption`. look for HistorySavePath, which should be a path to the file ConsoleHost_history.txt
4. _JAVA_OPTIONS needs to be removed in .bashrc or in your shell using `unset`
