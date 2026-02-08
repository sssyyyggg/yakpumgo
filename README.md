# S14P11A101 하드웨어 코드

이 저장소는 Arduino와 Raspberry Pi 간 UART 통신 및 센서/RFID/서보 구동을 위한 코드만 포함합니다.

## 디렉터리 구조
```
S14P11A101/
  arduino/
    sensor_hub/
      sensor_hub.ino
  rpi/
    backend_api.py
    bridge_app.py
    sensor_bridge.py
```

## 파일 역할
- `arduino/sensor_hub/sensor_hub.ino`: Arduino 펌웨어 (센서/RFID/서보 제어, UART 송수신)
- `rpi/sensor_bridge.py`: UART 수신 디버그용 최소 브리지
- `rpi/bridge_app.py`: 라즈베리파이 메인 앱 (UART 수신, 정책/백엔드 연동, RFID 처리, 서보 제어)
- `rpi/backend_api.py`: 백엔드 HTTP 클라이언트

## 하드웨어 구성
- DHT11 온습도 센서 4개
- 리드 스위치 1개 (도어 센서)
- RC522 RFID 모듈 1개
- PCA9685 서보 드라이버 1개 (I2C)
- 서보 모터 2개 (채널 0, 1)
- Arduino (Uno/Nano 기준)
- Raspberry Pi (UART 사용)

## 배선/포트 (Arduino Uno/Nano 기준)
아래 배선은 `arduino/sensor_hub/sensor_hub.ino` 기준입니다.

### 센서/모듈 배선
| 신호 | Arduino 핀 | 비고 |
| --- | --- | --- |
| DHT11 #1 DATA | D2 | VCC=5V, GND=GND |
| DHT11 #2 DATA | D3 | VCC=5V, GND=GND |
| DHT11 #3 DATA | D4 | VCC=5V, GND=GND |
| DHT11 #4 DATA | D5 | VCC=5V, GND=GND |
| 리드 스위치 | D8 | `INPUT_PULLUP` 사용, 다른 쪽은 GND |
| RC522 SDA(SS) | D10 | SPI SS |
| RC522 RST | D9 | 리셋 |
| RC522 MOSI | D11 | SPI MOSI |
| RC522 MISO | D12 | SPI MISO |
| RC522 SCK | D13 | SPI SCK |
| RC522 VCC | 3.3V | 5V 금지 |
| RC522 GND | GND | 공통 GND |

### PCA9685 (서보 드라이버) 배선
| 신호 | Arduino 핀 | 비고 |
| --- | --- | --- |
| SDA | A4 | I2C |
| SCL | A5 | I2C |
| VCC | 5V | 모듈 전원 |
| GND | GND | 공통 GND |

서보는 PCA9685의 채널 0, 1에 연결합니다.

### Raspberry Pi UART 배선
`arduino`는 SoftwareSerial을 사용합니다.

| 신호 | Arduino 핀 | Raspberry Pi 핀 | 비고 |
| --- | --- | --- | --- |
| Arduino TX | D7 | GPIO15 RXD (Pin 10) | 5V -> 3.3V 레벨 시프터 권장 |
| Arduino RX | D6 | GPIO14 TXD (Pin 8) | 3.3V는 Arduino에서 인식됨 |
| GND | GND | GND | 반드시 공통 접지 |

주의:
- RC522는 3.3V 전원만 사용하세요.
- Raspberry Pi RXD는 5V에 취약하므로 Arduino TX 라인은 레벨 시프터 사용을 권장합니다.
- 서보 전원은 보드/모듈 사양에 맞게 별도 공급을 권장합니다.

## 실행 방법

### Arduino
1. Arduino IDE에서 `arduino/sensor_hub/sensor_hub.ino`를 엽니다.
2. 보드/포트를 선택하고 업로드합니다.

### Raspberry Pi
#### 의존성 설치
```bash
python3 -m pip install pyserial
```

#### 실행
```bash
python3 rpi/sensor_bridge.py
```
전체 기능(백엔드 연동/정책/LED/언태그 HTTP)을 사용하려면 아래를 실행합니다.
```bash
python3 rpi/bridge_app.py
```

#### 포트 설정
기본 포트는 `rpi/sensor_bridge.py` 상단의 `SensorBridge("/dev/ttyAMA0", ...)` 입니다.
환경에 따라 아래 중 하나로 변경이 필요할 수 있습니다.
- `/dev/serial0`
- `/dev/ttyS0`

Serial 콘솔이 점유 중이면 비활성화가 필요합니다.
`raspi-config`에서 Serial 로그인 쉘을 끄고 UART 하드웨어를 켜주세요.

## 통신 규격 (UART)
Arduino -> Raspberry Pi는 JSON 한 줄(개행 포함) 단위로 전송합니다.

### Baud Rate
- Arduino: `19200` (Serial 및 SoftwareSerial)
- Raspberry Pi: `rpi/bridge_app.py` 기본값은 `19200`입니다.
- Raspberry Pi: `rpi/sensor_bridge.py` 기본값은 `9600`이므로 반드시 `19200`으로 맞춰주세요.

### 수신 메시지 타입
- `{"type":"boot","msg":"sensor+rfid start"}`
- `{"type":"rc522","version":145}` (RC522 VersionReg 값)
- `{"type":"rfid_event","uid":"60E04A1A"}`
- `{"type":"telemetry","ms":12345,"dht":[{"t":25.0,"h":45.0},...],"reed":{"raw":0,"doorClosed":true}}`

## Raspberry Pi -> Arduino 제어 명령
아래 문자열을 개행(`\n`)과 함께 전송합니다.
- `LOCK` : 서보 0/1 닫기
- `UNLOCK` : 서보 0/1 열기 (도어 닫힘일 때만 동작)
- `UNLOCK0` : 서보 0만 열기 (도어 닫힘일 때만 동작)
- `UNLOCK1` : 서보 1만 열기 (도어 닫힘일 때만 동작)

## 출력 예시
```text
[OK] Listening on /dev/ttyAMA0 @ 19200 bps
{'type': 'boot', 'msg': 'sensor+rfid start'}
{'type': 'rc522', 'version': 145}
{'type': 'telemetry', 'ms': 12345, 'dht': [{'t': 25.0, 'h': 45.0}, {'t': 24.7, 'h': 46.0}, {'t': 25.1, 'h': 44.5}, {'t': 24.9, 'h': 45.3}], 'reed': {'raw': 0, 'doorClosed': True}}
{'type': 'rfid_event', 'uid': '60E04A1A'}
```

## RFID 사용자 매핑
`rpi/bridge_app.py`의 `RFID_USER_IDS`에 정의되어 있습니다.

- 60E04A1A : 1
- 9DB8D22D : 2
- 00029A7C : 3
- 62F6162B : 4
