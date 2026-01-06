#!/bin/bash
emulator="${ANDROID_HOME}/emulator/emulator"
device=$(emulator -list-avds | head -n 2 | tail -n 1)
echo "starting $device"
emulator "@${device}" -gpu host
