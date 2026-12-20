// Footstep Power Generation System - Arduino Uno Monitoring Sketch
// Reads rectified piezoelectric sensor output on A0, counts footsteps,
// and reports measured voltage over Serial.

const int PIEZO_PIN = A0;
const int LED_INDICATOR = 13;
const int STEP_THRESHOLD = 120;      // ADC threshold (0-1023)
const unsigned long DEBOUNCE_MS = 250;

unsigned long stepCount = 0;
unsigned long lastStepTime = 0;

void setup() {
  pinMode(LED_INDICATOR, OUTPUT);
  Serial.begin(9600);
  Serial.println("Footstep Power Generation Monitor Initialized");
}

void loop() {
  int rawValue = analogRead(PIEZO_PIN);
  float voltage = (rawValue * 5.0) / 1023.0;
  unsigned long now = millis();

  if (rawValue >= STEP_THRESHOLD && (now - lastStepTime) > DEBOUNCE_MS) {
    stepCount++;
    lastStepTime = now;

    digitalWrite(LED_INDICATOR, HIGH);
    Serial.print("Step #");
    Serial.print(stepCount);
    Serial.print(" | Voltage: ");
    Serial.print(voltage, 2);
    Serial.println(" V");
  } else if ((now - lastStepTime) > 100) {
    digitalWrite(LED_INDICATOR, LOW);
  }

  delay(20);
}
