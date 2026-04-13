// -------- PIN DEFINITIONS --------
#define IR_SENSOR 27
#define METAL_SENSOR 26

#define NIR_SENSOR 34
#define MOISTURE_SENSOR 35
#define WEIGHT_SENSOR 32

#define LED_METAL 18
#define LED_PLASTIC 19
#define LED_WET 21
#define LED_DRY 22

#define SERVO_PIN 15

void setup() {

  Serial.begin(115200);

  pinMode(IR_SENSOR, INPUT_PULLUP);
  pinMode(METAL_SENSOR, INPUT_PULLUP);

  pinMode(LED_METAL, OUTPUT);
  pinMode(LED_PLASTIC, OUTPUT);
  pinMode(LED_WET, OUTPUT);
  pinMode(LED_DRY, OUTPUT);

  ledcAttach(SERVO_PIN, 50, 16);

  Serial.println("=======================================");
  Serial.println(" SMART WASTE SEGREGATION SYSTEM READY ");
  Serial.println("=======================================");
}

void loop() {

  if (digitalRead(IR_SENSOR) == LOW) {

    int nir = analogRead(NIR_SENSOR);
    int moisture = analogRead(MOISTURE_SENSOR);
    int weightRaw = analogRead(WEIGHT_SENSOR);

    float weight = map(weightRaw, 0, 4095, 0, 5);
    bool metalDetected = (digitalRead(METAL_SENSOR) == LOW);

    String wasteType;

    if (metalDetected) {
      wasteType = "Metal";
    }
    else if (moisture > 2800) {
      wasteType = "Wet Waste";
    }
    else if (nir < 1200) {
      wasteType = "Plastic";
    }
    else {
      wasteType = "Dry Waste";
    }

    mechanicalAction(wasteType);

    // -------- PROFESSIONAL OUTPUT --------
    Serial.println("\n----------- SENSOR REPORT -----------");
    

    Serial.print("NIR Value     : ");
    Serial.println(nir);

    Serial.print("Moisture Value: ");
    Serial.println(moisture);

    Serial.print("Weight (kg)   : ");
    Serial.println(weight);

    Serial.print("Final Result  : ");
    Serial.println(wasteType);

    Serial.println("--------------------------------------");

    // -------- CLOUD STYLE JSON --------
    Serial.println("\nUploading To Cloud...");
    Serial.print("{ ");
    Serial.print("\"Waste_Type\": \""); Serial.print(wasteType);
    Serial.print("\", \"Weight\": "); Serial.print(weight);
    Serial.print(", \"NIR\": "); Serial.print(nir);
    Serial.print(", \"Moisture\": "); Serial.print(moisture);
    Serial.print(", \"Metal\": "); Serial.print(metalDetected);
    Serial.println(" }");

    Serial.println("=======================================\n");

    delay(2000);

    while (digitalRead(IR_SENSOR) == LOW);
  }
}

// -------- SERVO CONTROL --------
void setServoAngle(int angle) {

  int minDuty = 1638;
  int maxDuty = 8192;

  int duty = map(angle, 0, 180, minDuty, maxDuty);

  ledcWrite(SERVO_PIN, duty);
}

// -------- LED + SERVO ACTION --------
void mechanicalAction(String type) {

  digitalWrite(LED_METAL, LOW);
  digitalWrite(LED_PLASTIC, LOW);
  digitalWrite(LED_WET, LOW);
  digitalWrite(LED_DRY, LOW);

  if (type == "Metal") {
    setServoAngle(30);
    digitalWrite(LED_METAL, HIGH);
  }
  else if (type == "Wet Waste") {
    setServoAngle(60);
    digitalWrite(LED_WET, HIGH);
  }
  else if (type == "Plastic") {
    setServoAngle(120);
    digitalWrite(LED_PLASTIC, HIGH);
  }
  else {
    setServoAngle(150);
    digitalWrite(LED_DRY, HIGH);
  }
}