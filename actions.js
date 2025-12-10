const LOGIN = "ak132wm"; 
const BROKER = "openlab.kpi.fei.tuke.sk";
const PORT = 443; 

const TEMP_TOPIC = `openlab/${LOGIN}/sensor/temperature`;
const VOICE_TOPIC = `openlab/${LOGIN}/voice`;

const clientID = "solar_switcher_" + new Date().getTime();
const client = new Paho.MQTT.Client(BROKER, PORT, clientID);

client.onConnectionLost = onConnectionLost;
client.onMessageArrived = onMessageArrived;

const options = {
    onSuccess: onConnect,
    onFailure: onFail,
    useSSL: true,
    keepAliveInterval: 30
};

console.log("Connecting to MQTT...");
client.connect(options);



function changeScreen(screenId) {
    document.getElementById("page-solar").classList.add("hidden");
    document.getElementById("page-stats").classList.add("hidden");

    const screen = document.getElementById(screenId);
    if (screen) {
        screen.classList.remove("hidden");
        console.log("Switched to screen:", screenId);
    }
}

function onConnect() {
    console.log("Connected to MQTT");
    client.subscribe(TEMP_TOPIC);
    client.subscribe(VOICE_TOPIC);
    
    const statusElem = document.getElementById("status");
    if(statusElem) statusElem.innerText = "● System Online";
}

function onFail(responseObject) {
    console.log("Connection failed: " + responseObject.errorMessage);
    setTimeout(() => client.connect(options), 5000);
}

function onConnectionLost(responseObject) {
    if (responseObject.errorCode !== 0) {
        console.log("Connection lost. Reconnecting...");
        setTimeout(() => client.connect(options), 5000);
    }
}

function onMessageArrived(message) {
    try {
        const data = JSON.parse(message.payloadString);

        if (data.command) {
            console.log("Voice Command:", data.command);
            
            if (data.command === "statistics") {
                changeScreen("page-stats");
            } 
            else if (data.command === "location" || data.command === "show") {
                changeScreen("page-solar");
            }
        }

        if (data.temperature !== undefined) {
            const tempDisplay = document.getElementById("temp-display");
            if (tempDisplay) {
                tempDisplay.innerText = data.temperature;
            }
        }
        
    } catch (e) {
        console.error("Error parsing JSON", e);
    }
}