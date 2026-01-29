#include <SPI.h>
#include <MFRC522.h>
#include <DHT.h>
#include <SoftwareSerial.h>

#define DHTTYPE DHT11
const uint8_t DHT_PINS[4] = {2, 3, 4, 5};
const uint8_t REED_PIN = 8;

const uint8_t SS_PIN  = 10;
const uint8_t RST_PIN = 9;

const uint8_t PI_RX_PIN = 6;
const uint8_t PI_TX_PIN = 7;
SoftwareSerial piSerial(PI_RX_PIN, PI_TX_PIN);

DHT dht1(DHT_PINS[0], DHTTYPE);
DHT dht2(DHT_PINS[1], DHTTYPE);
DHT dht3(DHT_PINS[2], DHTTYPE);
DHT dht4(DHT_PINS[3], DHTTYPE);

MFRC522 mfrc522(SS_PIN, RST_PIN);

// ★ RC522용 저속 SPI 설정 (긴 배선 대응)
static const SPISettings RC522_SPI(62500, MSBFIRST, SPI_MODE0);

unsigned long lastSendMs = 0;
const unsigned long SEND_INTERVAL_MS = 3000;

unsigned long lastRfidPollMs = 0;
const unsigned long RFID_POLL_MS = 80;

String lastUid = "";
unsigned long lastUidSeenMs = 0;
const unsigned long UID_HOLD_MS = 5000;

String lastEventUid = "";
unsigned long lastUidEventMs = 0;
const unsigned long UID_EVENT_COOLDOWN_MS = 800;

bool uartSending = false;

static void printFloatOrNull(Stream &out, float v) {
  if (isnan(v)) out.print("null");
  else out.print(v, 1);
}

// ★ RFID 읽기 전체를 "항상" 저속 SPI 트랜잭션으로 감싸기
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
  Serial.begin(9600);
  piSerial.begin(9600);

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

  // VersionReg 확인도 트랜잭션으로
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

  Serial.println("RFID: tap a card now (remove and tap again if not detected)");
}

void loop() {
  unsigned long now = millis();

  // ---------------- RFID ----------------
  if (!uartSending && (now - lastRfidPollMs >= RFID_POLL_MS)) {
    lastRfidPollMs = now;

    String uid = readRfidUidIfPresentStable();
    if (uid.length() > 0) {
      lastUid = uid;
      lastUidSeenMs = now;

      // ★ 이벤트 조건 단순/정확화:
      // - UID가 바뀌었거나
      // - 같은 UID라도 cooldown 지났으면 다시 이벤트
      if (uid != lastEventUid || (now - lastUidEventMs) >= UID_EVENT_COOLDOWN_MS) {
        lastEventUid = uid;
        lastUidEventMs = now;

        Serial.print("RFID UID=");
        Serial.println(uid);

        piSerial.print("{\"type\":\"rfid_event\",\"uid\":\"");
        piSerial.print(uid);
        piSerial.println("\"}");
      }
    }
  }

  // UID hold 만료
  if (lastUid.length() > 0 && (now - lastUidSeenMs) > UID_HOLD_MS) {
    lastUid = "";
  }

  // ---------------- Telemetry ----------------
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

    int reedRaw = digitalRead(REED_PIN);
    bool doorClosed = (reedRaw == LOW);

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

    piSerial.print(",\"rfid\":{\"uid\":");
    if (lastUid.length() == 0) piSerial.print("null");
    else { piSerial.print("\""); piSerial.print(lastUid); piSerial.print("\""); }
    piSerial.println("}}");

    uartSending = false;
  }
}
