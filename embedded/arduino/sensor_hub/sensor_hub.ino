#include <SPI.h>
#include <MFRC522.h>
#include <DHT.h>
#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>
#include <SoftwareSerial.h>
#include <string.h>

#define DHTTYPE DHT11
const uint8_t DHT_PINS[4] = {2, 3, 4, 5};
const uint8_t REED_PIN = 8;

const uint8_t SS_PIN = 10;
const uint8_t RST_PIN = 9;

const uint8_t PI_RX_PIN = 6;
const uint8_t PI_TX_PIN = 7;
SoftwareSerial piSerial(PI_RX_PIN, PI_TX_PIN);

DHT dht1(DHT_PINS[0], DHTTYPE);
DHT dht2(DHT_PINS[1], DHTTYPE);
DHT dht3(DHT_PINS[2], DHTTYPE);
DHT dht4(DHT_PINS[3], DHTTYPE);

MFRC522 mfrc522(SS_PIN, RST_PIN);
Adafruit_PWMServoDriver pwm(0x60);

static const SPISettings RC522_SPI(62500, MSBFIRST, SPI_MODE0);

const uint8_t SERVO_CH_1 = 0;
const uint8_t SERVO_CH_2 = 1;
const uint8_t SERVO_HOME_ANGLE = 0;
const uint8_t SERVO_OPEN_ANGLE = 90;
const uint16_t SERVO_MIN_TICK = 110;
const uint16_t SERVO_MAX_TICK = 510;

unsigned long lastSendMs = 0;
const unsigned long SEND_INTERVAL_MS = 3000;

unsigned long lastRfidPollMs = 0;
const unsigned long RFID_POLL_MS = 80;

unsigned long lastRfidHealthMs = 0;
const unsigned long RFID_HEALTH_MS = 2000;
uint8_t rfidBadCount = 0;
const uint8_t RFID_BAD_THRESHOLD = 3;

String lastEventUid = "";
unsigned long lastUidEventMs = 0;
const unsigned long UID_EVENT_COOLDOWN_MS = 800;

bool uartSending = false;
bool servo0Open = false;
bool servo1Open = false;

static char piCmdBuf[32];
static uint8_t piCmdLen = 0;

static void printFloatOrNull(Stream &out, float v) {
  if (isnan(v)) out.print("null");
  else out.print(v, 1);
}

static uint16_t angleToPulse(uint8_t deg) {
  deg = constrain(deg, 0, 180);
  return SERVO_MIN_TICK + ((uint32_t)(SERVO_MAX_TICK - SERVO_MIN_TICK) * deg) / 180;
}

static void moveServo(uint8_t channel, uint8_t angle) {
  uint16_t pulse = angleToPulse(angle);
  pwm.setPWM(channel, 0, pulse);
}

static void moveBothServos(uint8_t angle) {
  moveServo(SERVO_CH_1, angle);
  moveServo(SERVO_CH_2, angle);
}

static bool isDoorClosed() {
  return digitalRead(REED_PIN) == LOW;
}

static void openServo(uint8_t channel) {
  moveServo(channel, SERVO_OPEN_ANGLE);
  if (channel == SERVO_CH_1) servo0Open = true;
  if (channel == SERVO_CH_2) servo1Open = true;
}

static void closeAllServos() {
  moveBothServos(SERVO_HOME_ANGLE);
  servo0Open = false;
  servo1Open = false;
}

static void logCmd(const char *cmd, const char *msg) {
  Serial.print("CMD ");
  Serial.print(cmd);
  Serial.print(": ");
  Serial.println(msg);
}

static void handlePiCommand(const char *cmd, bool doorClosed) {
  if (strcmp(cmd, "LOCK") == 0) {
    closeAllServos();
    logCmd("LOCK", "close all");
    return;
  }
  if (strcmp(cmd, "UNLOCK") == 0) {
    if (!doorClosed) {
      logCmd("UNLOCK", "skipped (door open)");
      return;
    }
    if (servo0Open && servo1Open) {
      logCmd("UNLOCK", "skipped (already open)");
      return;
    }
    if (!servo0Open) openServo(SERVO_CH_1);
    if (!servo1Open) openServo(SERVO_CH_2);
    logCmd("UNLOCK", "opened");
    return;
  }
  if (strcmp(cmd, "UNLOCK0") == 0) {
    if (!doorClosed) {
      logCmd("UNLOCK0", "skipped (door open)");
      return;
    }
    if (servo0Open) {
      logCmd("UNLOCK0", "skipped (already open)");
      return;
    }
    openServo(SERVO_CH_1);
    logCmd("UNLOCK0", "opened");
    return;
  }
  if (strcmp(cmd, "UNLOCK1") == 0) {
    if (!doorClosed) {
      logCmd("UNLOCK1", "skipped (door open)");
      return;
    }
    if (servo1Open) {
      logCmd("UNLOCK1", "skipped (already open)");
      return;
    }
    openServo(SERVO_CH_2);
    logCmd("UNLOCK1", "opened");
    return;
  }
  Serial.print("PI CMD UNKNOWN: ");
  Serial.println(cmd);
}

static void pollPiCommands(bool doorClosed) {
  while (piSerial.available() > 0) {
    char c = (char)piSerial.read();
    if (c == '\n' || c == '\r') {
      if (piCmdLen > 0) {
        piCmdBuf[piCmdLen] = '\0';
        handlePiCommand(piCmdBuf, doorClosed);
        piCmdLen = 0;
      }
      continue;
    }
    if (piCmdLen < (sizeof(piCmdBuf) - 1)) {
      piCmdBuf[piCmdLen++] = c;
    }
  }
}

static bool isValidRfidVersion(byte v) {
  return (v == 0x91 || v == 0x92);
}

static bool rfidReinit() {
  SPI.beginTransaction(RC522_SPI);
  mfrc522.PCD_Reset();
  SPI.endTransaction();
  delay(10);

  SPI.beginTransaction(RC522_SPI);
  mfrc522.PCD_Init();
  SPI.endTransaction();
  delay(10);

  mfrc522.PCD_SetAntennaGain(mfrc522.RxGain_max);

  SPI.beginTransaction(RC522_SPI);
  byte v = mfrc522.PCD_ReadRegister(mfrc522.VersionReg);
  SPI.endTransaction();

  Serial.print("RC522 reinit VersionReg=");
  Serial.println(v);
  return isValidRfidVersion(v);
}

static void rfidHealthCheck() {
  SPI.beginTransaction(RC522_SPI);
  byte v = mfrc522.PCD_ReadRegister(mfrc522.VersionReg);
  SPI.endTransaction();

  if (isValidRfidVersion(v)) {
    rfidBadCount = 0;
    return;
  }

  rfidBadCount++;
  Serial.print("RC522 VersionReg invalid: ");
  Serial.println(v);

  if (rfidBadCount >= RFID_BAD_THRESHOLD) {
    Serial.println("RC522 reinit triggered");
    if (rfidReinit()) {
      rfidBadCount = 0;
      Serial.println("RC522 reinit OK");
    } else {
      Serial.println("RC522 reinit failed");
    }
  }
}

String readRfidUidIfPresentStable() {
  String uid = "";

  SPI.beginTransaction(RC522_SPI);

  bool present = mfrc522.PICC_IsNewCardPresent();
  if (!present) {
    SPI.endTransaction();
    return "";
  }

  bool ok = mfrc522.PICC_ReadCardSerial();
  if (!ok) {
    SPI.endTransaction();
    return "";
  }

  for (byte i = 0; i < mfrc522.uid.size; i++) {
    if (mfrc522.uid.uidByte[i] < 0x10) uid += "0";
    uid += String(mfrc522.uid.uidByte[i], HEX);
  }
  uid.toUpperCase();

  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();
  SPI.endTransaction();
  return uid;
}

void setup() {
  Serial.begin(19200);
  piSerial.begin(19200);

  Wire.begin();
  pwm.begin();
  pwm.setPWMFreq(50);
  delay(10);
  moveBothServos(SERVO_HOME_ANGLE);

  pinMode(REED_PIN, INPUT_PULLUP);

  dht1.begin();
  dht2.begin();
  dht3.begin();
  dht4.begin();

  SPI.begin();
  pinMode(SS_PIN, OUTPUT);
  digitalWrite(SS_PIN, HIGH);

  delay(50);
  SPI.beginTransaction(RC522_SPI);
  mfrc522.PCD_Init();
  SPI.endTransaction();

  delay(50);
  mfrc522.PCD_SetAntennaGain(mfrc522.RxGain_max);

  SPI.beginTransaction(RC522_SPI);
  byte v = mfrc522.PCD_ReadRegister(mfrc522.VersionReg);
  SPI.endTransaction();

  piSerial.println("{\"type\":\"boot\",\"msg\":\"sensor+rfid start\"}");
  piSerial.print("{\"type\":\"rc522\",\"version\":");
  piSerial.print(v);
  piSerial.println("}");

  Serial.println("BOOT OK");
  Serial.print("RC522 VersionReg=");
  Serial.println(v);
}

void loop() {
  unsigned long now = millis();
  bool doorClosed = isDoorClosed();

  pollPiCommands(doorClosed);

  if (now - lastRfidHealthMs >= RFID_HEALTH_MS) {
    lastRfidHealthMs = now;
    rfidHealthCheck();
  }

  if (!uartSending && (now - lastRfidPollMs >= RFID_POLL_MS)) {
    lastRfidPollMs = now;

    String uid = readRfidUidIfPresentStable();
    if (uid.length() > 0) {
      if (uid != lastEventUid || (now - lastUidEventMs) >= UID_EVENT_COOLDOWN_MS) {
        lastEventUid = uid;
        lastUidEventMs = now;

        piSerial.print("{\"type\":\"rfid_event\",\"uid\":\"");
        piSerial.print(uid);
        piSerial.println("\"}");
      }
    }
  }

  if (now - lastSendMs >= SEND_INTERVAL_MS) {
    lastSendMs = now;
    uartSending = true;

    float h1 = dht1.readHumidity();
    float t1 = dht1.readTemperature();
    float h2 = dht2.readHumidity();
    float t2 = dht2.readTemperature();
    float h3 = dht3.readHumidity();
    float t3 = dht3.readTemperature();
    float h4 = dht4.readHumidity();
    float t4 = dht4.readTemperature();

    int reedRaw = doorClosed ? LOW : HIGH;

    piSerial.print("{\"type\":\"telemetry\",\"ms\":");
    piSerial.print(now);

    piSerial.print(",\"dht\":[");
    piSerial.print("{\"t\":"); printFloatOrNull(piSerial, t1); piSerial.print(",\"h\":"); printFloatOrNull(piSerial, h1); piSerial.print("},");
    piSerial.print("{\"t\":"); printFloatOrNull(piSerial, t2); piSerial.print(",\"h\":"); printFloatOrNull(piSerial, h2); piSerial.print("},");
    piSerial.print("{\"t\":"); printFloatOrNull(piSerial, t3); piSerial.print(",\"h\":"); printFloatOrNull(piSerial, h3); piSerial.print("},");
    piSerial.print("{\"t\":"); printFloatOrNull(piSerial, t4); piSerial.print(",\"h\":"); printFloatOrNull(piSerial, h4); piSerial.print("}");
    piSerial.print("]");

    piSerial.print(",\"reed\":{\"raw\":");
    piSerial.print(reedRaw);
    piSerial.print(",\"doorClosed\":");
    piSerial.print(doorClosed ? "true" : "false");
    piSerial.print("}");
    piSerial.println("}");

    uartSending = false;
  }
}
