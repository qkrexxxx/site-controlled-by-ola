import serial
import time
import sys
import tuke_openlab
from tuke_openlab import Controller, simulation_env

LOGIN = "ak132wm" 
PORT = "COM3"              
BAUD_RATE = 9600

TEMP_TOPIC = f"openlab/{LOGIN}/sensor/temperature"
VOICE_TOPIC = f"openlab/{LOGIN}/voice"


try:
    print("Connecting to MQTT...")
    env = simulation_env(LOGIN) 
    openlab = Controller(env) 
    print("MQTT Connected!")
except Exception as e:
    print(f"MQTT error: {e}")
    sys.exit()

try:
    print(f"Connecting to Arduino on {PORT}...")
    ser = serial.Serial(PORT, BAUD_RATE, timeout=1)
    time.sleep(2)
    print("Arduino Connected!")
except Exception as e:
    print(f"USB error: {e}")
    sys.exit()


def process_voice_command(text):
    #print(f"I heard: {text}")
    command = text.lower()

    #statistics page
    if "štatistika" in command or "statistics" in command:
        print("showing statistics")
        payload = {"command": "statistics"}
        env.mqtt.publish(VOICE_TOPIC, payload)

    #Solar system page
    elif "kde sa nachádzame" in command or "location" in command or "show" in command:
        print("showing location")
        payload = {"command": "location"}
        env.mqtt.publish(VOICE_TOPIC, payload)

openlab.voice_recognition.on_recognized(process_voice_command)

try:
    while True:
        if ser.in_waiting > 0:
            line = ser.readline().decode('utf-8').strip()
            
            if "Temperature:" in line:
                try:
                    val = float(line.replace("Temperature: ", "").replace("°C", "").strip())
                    
                    env.mqtt.publish(TEMP_TOPIC, {"temperature": val})
                    # print(f"Sent Temp: {val}")
                except:
                    pass
        
        time.sleep(0.01)

except KeyboardInterrupt:
    ser.close()