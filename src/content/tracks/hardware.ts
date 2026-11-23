import type { Track } from '../schema'

export const hardwareTrack: Track = {
  id: 'hardware',
  title: 'Hardware & embedded prototyping',
  summary:
    'Go from Ohm’s law and a breadboard to debugging SPI with an oscilloscope, designing 4-layer KiCad PCBs, and shipping reliable hackathon hardware.',
  visual: 'breadboard-blink',
  stages: [
    {
      level: 'foundation',
      title: 'Circuits, components, and the bench',
      goal: 'Read a datasheet, assemble safe breadboard circuits, and measure real voltages and waveforms with bench tools.',
      checkpoint:
        'Build a breadboard circuit with a debounced pushbutton, a voltage divider feeding a comparator, and a MOSFET switching a 12V LED strip; verify switching edges on an oscilloscope and document power dissipation.',
      lessons: [
        {
          id: 'electricity-and-ohms-law',
          title: 'Voltage, current, and Ohm’s law',
          summary:
            'Voltage is electrical potential difference, current is the rate of charge flow, and resistance opposes that flow according to V = I × R. Every circuit obeys Kirchhoff’s voltage and current laws, which let you predict node voltages and branch currents before applying power. Beginners often size LED current-limiting resistors from supply voltage alone without subtracting the LED forward voltage or checking the resistor’s 1/4W power rating (P = I²R).',
          topics: [
            'Ohm’s law (V = I × R) and Watt’s law (P = V × I)',
            'Kirchhoff’s Voltage Law (KVL) and Kirchhoff’s Current Law (KCL)',
            'Resistive voltage dividers and load-impedance droop',
            'Series vs parallel resistor networks and thermal limits',
            'Conventional current flow vs ground reference nodes',
          ],
          practice:
            'Calculate the resistor value and wattage needed to drive a red LED (Vf = 2.0V, If = 15mA) from a 5V rail, then build a 5V-to-3.3V divider and measure how its output sags when loaded with a 1kΩ resistor.',
        },
        {
          id: 'passive-components',
          title: 'Resistors, capacitors, and inductors',
          summary:
            'Passive components shape current, store energy, and filter noise without requiring an external power source. Capacitors resist sudden changes in voltage and are mandatory next to every IC power pin (typically 100nF ceramic) to supply fast switching transients, while inductors resist sudden changes in current and underpin buck converters. A classic mistake is omitting local decoupling capacitors or placing polarized electrolytic capacitors backward, which causes resets or ruptured cans.',
          topics: [
            'Resistor E12/E24 series, tolerance, and power ratings (0603, 0805, 1/4W)',
            'Ceramic (MLCC) vs electrolytic vs tantalum capacitors and DC bias derating',
            'Decoupling vs bulk capacitance placement on power rails',
            'RC time constant (τ = R × C) and first-order low-pass/high-pass filters',
            'Inductor energy storage, saturation current, and inductive kickback',
          ],
          practice:
            'Build an RC low-pass filter with R = 10kΩ and C = 100nF (fc ≈ 159Hz), feed it a 500Hz square wave from a microcontroller pin, and observe the smoothed triangle-like output.',
        },
        {
          id: 'diodes-transistors-and-opamps',
          title: 'Diodes, MOSFETs, and op-amps',
          summary:
            'Active semiconductors let small logic signals steer high-current loads, protect rails, and amplify tiny sensor voltages. Logic-level N-channel MOSFETs act as near-zero-resistance low-side switches when their gate threshold Vgs(th) is well below 3.3V, while op-amps use negative feedback to scale millivolt signals to match an ADC range. Driving a standard 10V-gate MOSFET from a 3.3V MCU leaves it half-on in the linear region, where high Rds(on) quickly overheats the package.',
          topics: [
            'Rectifier, Schottky (low Vf), Zener, and flyback/freewheeling diodes',
            'BJT current-controlled switching vs logic-level N-channel/P-channel MOSFETs',
            'Gate resistors, pull-down resistors, and Rds(on) conduction loss',
            'Op-amp inverting, non-inverting, and unity-gain buffer topologies',
            'Rail-to-rail op-amps vs dedicated open-collector comparators',
          ],
          practice:
            'Wire a logic-level MOSFET (such as IRLZ44N or AO3400) with a 10kΩ gate pull-down and 1N5819 flyback diode to switch a 5V relay or DC fan from a 3.3V pin, verifying Vds drops near 0V when on.',
        },
        {
          id: 'reading-datasheets',
          title: 'Reading component datasheets',
          summary:
            'A datasheet is the contract between the silicon vendor and your circuit, telling you exactly how a chip behaves and what will destroy it. Start with the pinout, Absolute Maximum Ratings (never operate near them), Recommended Operating Conditions, Electrical Characteristics, and Typical Application Circuit. Many hackathon failures come from overlooking thermal resistance (RθJA), minimum dropout voltage on an LDO, or whether an enable pin floats high or low.',
          topics: [
            'Absolute Maximum Ratings vs Recommended Operating Conditions',
            'Pin configuration, package drawings, and thermal pads',
            'Timing diagrams: setup time, hold time, and clock polarity',
            'Typical application schematics and vendor layout guidelines',
            'Thermal resistance (RθJA) and junction temperature calculations',
          ],
          practice:
            'Download the AMS1117-3.3 and BME280 datasheets; extract the AMS1117 dropout voltage, maximum input voltage, required output capacitor ESR, and the BME280 I2C addresses for SDO tied high vs low.',
        },
        {
          id: 'breadboarding-and-soldering',
          title: 'Breadboarding, perfboard, and soldering',
          summary:
            'Breadboards let you iterate quickly, but spring clips add contact resistance and parasitic capacitance that fail above a few megahertz or one amp. Moving a working prototype to soldered perfboard or a custom PCB prevents intermittent jumper faults during demos, provided you use rosin flux, tin the tip, and heat both the pad and lead simultaneously. Applying solder directly to the iron tip instead of the joint burns off the flux and produces dull, brittle cold joints.',
          topics: [
            'Breadboard bus strip layout, split power rails, and wire gauge',
            'Temperature-controlled irons (320–360°C), tip geometries, and brass wool',
            'Leaded (63/37 eutectic) vs lead-free (SAC305) solder and no-clean flux',
            'Inspecting shiny concave fillets vs cold joints and solder bridges',
            'Desoldering braid, solder suckers, and hot-air SMD rework basics',
          ],
          practice:
            'Solder male headers onto a breakout board and assemble a 5-component LED + pushbutton + decoupling test circuit on perfboard, checking every joint for continuity and zero shorts to ground.',
        },
        {
          id: 'multimeter-and-oscilloscope',
          title: 'Multimeter and oscilloscope diagnostics',
          summary:
            'Debugging hardware without instruments is guessing in the dark. A digital multimeter verifies continuity (power off), DC rail voltages, and series current, while an oscilloscope reveals glitches, brownouts, PWM duty cycles, and serial bus timing in real time. The two most dangerous beginner mistakes are leaving the red lead in the 10A current jack when measuring voltage (creating a dead short) and clipping an oscilloscope’s earth-referenced ground lead onto a non-ground node.',
          topics: [
            'Continuity testing before first power-on to catch Vcc-to-GND shorts',
            'Series current measurement, burden voltage, and protecting meter fuses',
            'Oscilloscope bandwidth, sample rate, vertical scale, and timebase',
            '1x vs 10x passive probe attenuation and probe compensation',
            'Edge triggering, single-shot capture, and earth-ground safety hazards',
          ],
          practice:
            'Compensate a 10x oscilloscope probe on the scope’s 1kHz calibration lug, then use single-shot rising-edge trigger to capture switch bounce on a raw mechanical pushbutton.',
        },
        {
          id: 'digital-logic-and-levels',
          title: 'Digital logic levels, pull-ups, and debouncing',
          summary:
            'Digital pins interpret analog voltages as 0 or 1 according to VIH and VIL thresholds, which differ between 5V Arduino boards and modern 3.3V or 1.8V chips. Unconnected CMOS inputs float unpredictably and pick up 50/60Hz mains hum, so buttons and open-drain lines always require pull-up or pull-down resistors. Connecting a 5V TX pin directly to a non-5V-tolerant 3.3V RX pin injects current through ESD clamping diodes and can silently latch up or kill the MCU.',
          topics: [
            'CMOS 3.3V vs 5V TTL thresholds (VIH, VIL, VOH, VOL)',
            'Floating inputs, internal vs external pull-up/pull-down resistors',
            'Bidirectional MOSFET level shifters vs resistive dividers',
            'Mechanical switch contact bounce (5–20ms) and RC + Schmitt trigger debouncing',
            'Combinational gates, flip-flops, and propagation delay basics',
          ],
          practice:
            'Measure the bounce duration of a tactile switch on a scope, then add a 10kΩ pull-up, 10kΩ series resistor, 100nF capacitor, and 74HC14 Schmitt trigger (or firmware debounce) until only one clean edge triggers.',
        },
      ],
    },
    {
      level: 'core',
      title: 'Microcontrollers, peripherals, and buses',
      goal: 'Write non-blocking firmware that drives sensors, displays, and motors over GPIO, PWM, ADC, UART, I2C, SPI, and CAN.',
      checkpoint:
        'Wire an ESP32 or STM32 to an I2C environmental sensor, an SPI OLED display, and a PWM-controlled motor driver; stream telemetry over UART at 115200 baud with zero blocking delay() calls.',
      lessons: [
        {
          id: 'mcu-families-and-toolchains',
          title: 'Choosing an MCU: Arduino, ESP32, STM32, and RP2040',
          summary:
            'Picking the right microcontroller saves days at a hackathon because peripherals and radio stacks come built into the silicon. ESP32-S3 shines for Wi-Fi/BLE and USB-OTG, STM32 dominates precision timers, CAN, and industrial documentation, and Raspberry Pi Pico (RP2040/RP2350) offers unique Programmable I/O (PIO) state machines for bit-banging exotic protocols without CPU load. Sticking exclusively to blocking Arduino sketches hides clock trees, memory maps, and hardware debuggers that professional embedded work relies on.',
          topics: [
            'AVR/Arduino Uno vs ESP32-S3 vs STM32 (Cortex-M) vs RP2040/RP2350',
            'Flash, SRAM, peripheral registers, and memory-mapped I/O',
            'PlatformIO, ESP-IDF, STM32CubeIDE, and Pico C SDK build systems',
            'Hardware debugging over SWD/JTAG with OpenOCD and GDB',
            'Strapping pins and boot-mode pitfalls on ESP32 and STM32',
          ],
          snippet: {
            lang: 'bash',
            code: `# Flash and open an interactive serial monitor with PlatformIO
pio run --target upload --environment esp32-s3-devkitc-1
pio device monitor --baud 115200 --filter esp32_exception_decoder`,
            caption: 'Building, flashing, and decoding crash backtraces with PlatformIO CLI',
          },
          practice:
            'Set up a PlatformIO or native SDK project for an ESP32, STM32, or Pico board, blink an LED without the Arduino IDE GUI, and inspect the firmware’s flash and RAM footprint from the linker summary.',
        },
        {
          id: 'gpio-interrupts-and-timers',
          title: 'GPIO, external interrupts, and hardware timers',
          summary:
            'Polling pins inside a delay() loop misses fast events like rotary encoder edges and starves every other task. Hardware external interrupts (EXTI) and periodic timer interrupts notify your code within microseconds while the main loop stays responsive. Inside an Interrupt Service Routine (ISR), never call heap allocators, printf, or I2C transfers; instead set a volatile flag or increment an atomic counter and do the heavy work back in main context.',
          topics: [
            'Push-pull vs open-drain output modes and max per-pin current',
            'External interrupts (rising, falling, both edges) and NVIC priorities',
            'Volatile qualifier, critical sections, and race conditions with ISRs',
            'Hardware timer prescalers, auto-reload registers, and non-blocking millis() state machines',
            'Quadrature encoder decoding using pin-change interrupts or timer encoder mode',
          ],
          snippet: {
            lang: 'cpp',
            code: `#include <Arduino.h>
volatile uint32_t pulse_count = 0;

void IRAM_ATTR on_pulse() {
  pulse_count = pulse_count + 1; // Keep ISR minimal and IRAM-resident
}

void setup() {
  pinMode(4, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(4), on_pulse, FALLING);
}`,
            caption: 'Minimal ESP32 ISR placed in IRAM with a volatile shared counter',
          },
          practice:
            'Implement a non-blocking state machine that reads a rotary encoder via interrupts while simultaneously blinking two LEDs at independent frequencies (3Hz and 7Hz) using a hardware timer or timestamp comparison.',
        },
        {
          id: 'pwm-adc-and-dac',
          title: 'PWM, ADC sampling, and analog conditioning',
          summary:
            'Microcontrollers bridge the digital and analog worlds through Pulse Width Modulation (PWM) outputs and Analog-to-Digital Converters (ADCs). PWM varies duty cycle at a fixed carrier frequency to dim LEDs, position RC servos (50Hz, 1–2ms pulse), or regulate DC motor speed, while SAR ADCs quantize input voltages into 10-to-12-bit integers. Beginners frequently trust noisy raw ADC readings on ESP32 without calibration curves or forget that high-impedance voltage dividers distort SAR sample-and-hold capacitors.',
          topics: [
            'PWM frequency vs bit-depth resolution trade-off',
            'Standard 50Hz servo timing vs high-frequency (>20kHz) quiet motor PWM',
            'SAR ADC reference voltage (Vref), quantization step, and ESP32 ADC calibration',
            'Source impedance limits, anti-aliasing RC filters, and oversampling/averaging',
            'Internal DACs and external I2C/SPI ADC breakouts (ADS1115)',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Read a 10k NTC thermistor divider with 16x oversampling
uint32_t sum = 0;
for (int i = 0; i < 16; ++i) {
  sum += analogReadMilliVolts(34);
}
float mv = static_cast<float>(sum) / 16.0f;
float v_ratio = mv / (3300.0f - mv); // R_ntc / R_fixed`,
            caption: 'Calibrated millivolt ADC oversampling on ESP32',
          },
          practice:
            'Read a potentiometer on an ADC pin with 16-sample moving average filtering and map it smoothly to a 25kHz PWM channel controlling an LED’s brightness with gamma correction.',
        },
        {
          id: 'uart-and-serial-protocols',
          title: 'UART framing and serial debugging',
          summary:
            'UART is the universal two-wire asynchronous link (TX, RX, plus shared GND) used for GPS modules, cellular modems, and debug consoles. Because there is no shared clock wire, both sides must agree on baud rate, data bits, parity, and stop bits (typically 115200 8N1) within roughly 2% clock tolerance. The three most common UART bugs are forgetting to cross TX-to-RX, omitting the shared ground wire between boards, and overflowing the hardware RX FIFO during blocking operations.',
          topics: [
            'Asynchronous start/data/parity/stop bit framing and baud error budget',
            'TX/RX crossover, shared ground reference, and hardware RTS/CTS flow control',
            'USB-UART bridges (CP2102, CH340, FT232RL) and native USB CDC',
            'Line-oriented framing, COBS encoding, and CRC-16 packet validation',
            'Capturing and decoding UART frames with a $15 Saleae-compatible logic analyzer and PulseView',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Non-blocking line parser for newline-delimited UART telemetry
static char buf[64];
static size_t idx = 0;
while (Serial1.available()) {
  char c = static_cast<char>(Serial1.read());
  if (c == '\\n') {
    buf[idx] = '\\0';
    handle_frame(buf);
    idx = 0;
  } else if (idx < sizeof(buf) - 1) {
    buf[idx++] = c;
  }
}`,
            caption: 'Bounded non-blocking UART line accumulator',
          },
          practice:
            'Connect two microcontrollers (or a GPS module and an MCU) over UART, send checksummed CSV frames at 115200 baud, and verify the start bit and byte timing using PulseView or an oscilloscope.',
        },
        {
          id: 'i2c-and-spi-buses',
          title: 'I2C and SPI peripheral buses',
          summary:
            'Almost every sensor, display, and flash chip speaks either I2C or SPI. I2C uses just two open-drain lines (SDA and SCL) with pull-up resistors to address dozens of low-speed devices up to 400kHz–1MHz, whereas SPI uses four push-pull wires (MOSI, MISO, SCLK, plus one CS per device) to stream full-duplex data at tens of megahertz. I2C buses hang when pull-ups are missing, too weak for long cables, or when two sensors share the same 7-bit address; SPI fails silently when CPOL/CPHA mode settings do not match the datasheet.',
          topics: [
            'I2C start/stop conditions, 7-bit addressing, ACK/NACK, and clock stretching',
            'Sizing I2C pull-up resistors (2.2kΩ–4.7kΩ) against bus capacitance',
            'Recovering a stuck I2C bus by clocking SCL 9 times',
            'SPI full-duplex shift registers, chip-select polarity, and modes 0–3 (CPOL/CPHA)',
            'Multi-device SPI bus sharing and tri-state MISO bugs on cheap SD modules',
          ],
          snippet: {
            lang: 'cpp',
            code: `// Read a 1-byte WHO_AM_I register over I2C (Wire)
Wire.beginTransmission(0x76); // BME280 7-bit address
Wire.write(0xD0);             // Chip ID register
if (Wire.endTransmission(false) == 0) { // Repeated start
  if (Wire.requestFrom(0x76, 1) == 1) {
    uint8_t chip_id = Wire.read();      // Expect 0x60
  }
}`,
            caption: 'Reading an I2C register using a repeated start condition',
          },
          practice:
            'Write an I2C bus scanner to discover attached sensors, then read raw temperature/pressure registers from a BME280 or MPU-6050 directly via register addresses without a high-level wrapper library.',
        },
        {
          id: 'can-bus-and-differential-io',
          title: 'CAN bus and noise-immune field wiring',
          summary:
            'When wires run more than a meter or pass near motors and relays, single-ended I2C and SPI collapse under electromagnetic noise. Controller Area Network (CAN) uses twisted-pair differential signaling (CANH/CANL), 120Ω termination at both ends, built-in CRC error checking, and non-destructive ID arbitration so robotics and automotive nodes stay reliable. Forgetting the external transceiver IC (an MCU’s CAN controller only outputs logic TX/RX) or omitting the 120Ω terminators causes immediate bus-off errors.',
          topics: [
            'CAN controller (TWAI on ESP32, bxCAN/FDCAN on STM32) vs transceiver (SN65HVD230)',
            'Differential signaling, twisted pair, and 120Ω end-of-bus termination',
            'Standard 11-bit vs extended 29-bit IDs and dominant/recessive arbitration',
            'Hardware acceptance filters, bit timing quanta, and bus-off recovery',
            'RS-485 half-duplex differential serial for long cable runs',
          ],
          snippet: {
            lang: 'c',
            code: `// Configure ESP32 TWAI (CAN 2.0B) at 500 kbps
twai_general_config_t g_cfg = TWAI_GENERAL_CONFIG_DEFAULT(GPIO_NUM_21, GPIO_NUM_22, TWAI_MODE_NORMAL);
twai_timing_config_t  t_cfg = TWAI_TIMING_CONFIG_500KBITS();
twai_filter_config_t  f_cfg = TWAI_FILTER_CONFIG_ACCEPT_ALL();
ESP_ERROR_CHECK(twai_driver_install(&g_cfg, &t_cfg, &f_cfg));
ESP_ERROR_CHECK(twai_start());`,
            caption: 'Initializing the ESP32 TWAI CAN controller in ESP-IDF',
          },
          practice:
            'Connect two microcontrollers via CAN transceivers on a twisted pair terminated with two 120Ω resistors, exchange 8-byte sensor frames at 500kbps, and verify termination resistance reads ~60Ω with power off.',
        },
        {
          id: 'sensors-actuators-and-motor-drivers',
          title: 'Sensors, motor drivers, and inductive loads',
          summary:
            'Moving real-world mass requires separating noisy, high-current actuator power from sensitive microcontroller logic. Brushed DC motors need H-bridge drivers (such as TB6612FNG or DRV8833—far more efficient than the ancient Darlington L298N), steppers use current-chopping drivers like TMC2209, and solenoids or relays require flyback diodes to clamp inductive voltage spikes. Powering servos or motors from the MCU’s onboard 3.3V or 5V regulator almost always triggers brownout resets the moment the shaft stalls.',
          topics: [
            'MOSFET H-bridges (TB6612FNG, DRV8833) vs voltage-dropping L298N',
            'Current-controlled stepper drivers (A4988, TMC2209) and Vref tuning',
            'Stall current budgeting, bulk electrolytic capacitors, and star grounding',
            'IMU sensor fusion basics (accelerometer + gyroscope complementary filter)',
            'Ultrasonic, Time-of-Flight (VL53L0X), load cell (HX711), and current sensors (INA219)',
          ],
          practice:
            'Drive a brushed DC gearmotor with a TB6612FNG H-bridge from a dedicated battery pack while monitoring current draw with an INA219 over I2C; implement an automatic stall-cutoff when current exceeds a threshold.',
        },
      ],
    },
    {
      level: 'advanced',
      title: 'Power electronics, RTOS, and custom PCBs',
      goal: 'Design battery-powered, multitasking embedded systems and fabricate tested 2-to-4-layer PCBs in KiCad.',
      checkpoint:
        'Design, fabricate, solder, and bring up a custom KiCad PCB featuring an MCU, a buck or LDO regulator with protection, I2C sensor header, and ESD-protected USB-C, running a multi-task FreeRTOS firmware.',
      lessons: [
        {
          id: 'power-regulators-and-lipo-safety',
          title: 'Power regulators, batteries, and LiPo safety',
          summary:
            'Power architecture decides whether your device runs for ten minutes or ten months—and whether a lithium pouch stays safe. Linear regulators (LDOs) are quiet and cheap but burn excess voltage as heat ((Vin - Vout) × I), whereas buck/boost switching converters exceed 85% efficiency at the cost of switching ripple and layout sensitivity. Single-cell LiPo batteries must never be charged above 4.20V, discharged below 3.0V, or shorted; always pair them with a proper CC/CV charger (e.g., MCP73831 or BQ24075) and a protection IC.',
          topics: [
            'LDO dropout, quiescent current (Iq), and thermal power dissipation',
            'Buck, boost, and buck-boost DC-DC converters and inductor/diode loops',
            'LiPo/Li-Ion chemistry, C-ratings, CC/CV charging, and load-sharing power paths',
            'Under-voltage, over-current, and reverse-polarity MOSFET protection',
            'USB-C 5.1kΩ CC1/CC2 pull-down resistors for guaranteed 5V sourcing',
          ],
          practice:
            'Build a power budget spreadsheet for a battery-powered ESP32 sensor node (active Wi-Fi vs deep sleep duty cycle), calculate expected battery life on a 1200mAh LiPo, and verify LDO vs buck efficiency.',
        },
        {
          id: 'freertos-tasks-and-scheduling',
          title: 'FreeRTOS tasks, priorities, and deterministic timing',
          summary:
            'As firmware grows to handle Wi-Fi, displays, motor PID loops, and logging simultaneously, a single super-loop turns brittle. FreeRTOS lets you split independent responsibilities into preemptive tasks with explicit priorities, stack budgets, and deterministic wakeup periods using vTaskDelayUntil. Common RTOS bugs include sizing task stacks too tightly (silently corrupting memory), spinning in busy loops that starve the idle task and trigger the watchdog timer, and forgetting stack high-water-mark checks.',
          topics: [
            'Preemptive priority-based scheduling and time slicing',
            'xTaskCreate / xTaskCreatePinnedToCore and stack size estimation',
            'vTaskDelay vs vTaskDelayUntil for drift-free periodic control loops',
            'Watchdog timers, idle hooks, and uxTaskGetStackHighWaterMark()',
            'Static vs dynamic task allocation for safety-critical reliability',
          ],
          snippet: {
            lang: 'c',
            code: `void control_task(void *arg) {
  TickType_t last_wake = xTaskGetTickCount();
  for (;;) {
    read_imu_and_update_pid();
    vTaskDelayUntil(&last_wake, pdMS_TO_TICKS(10)); // Exact 100 Hz loop
  }
}`,
            caption: 'Deterministic 100Hz FreeRTOS control task using vTaskDelayUntil',
          },
          practice:
            'Split an existing firmware into three FreeRTOS tasks (100Hz sensor sampling, 10Hz display rendering, and 1Hz telemetry logging) and print each task’s remaining stack high-water mark over UART.',
        },
        {
          id: 'rtos-synchronization-and-dma',
          title: 'Queues, mutexes, and zero-copy DMA',
          summary:
            'Sharing globals between tasks or ISRs causes torn reads and intermittent heisenbugs. FreeRTOS queues safely pass telemetry structs between producers and consumers, mutexes guard shared buses like SPI with priority inheritance to prevent priority inversion, and direct task notifications wake a worker from an ISR in nanoseconds. Pairing peripherals with Direct Memory Access (DMA) streams ADC samples or display framebuffers straight to RAM while the CPU sleeps or runs math.',
          topics: [
            'FreeRTOS queues (xQueueSend, xQueueReceive) for decoupled pipelines',
            'Mutexes with priority inheritance vs binary semaphores',
            'ISR-safe *FromISR APIs and portYIELD_FROM_ISR()',
            'Direct task notifications as lightweight ISR-to-task signals',
            'Circular DMA buffers with half-transfer and transfer-complete interrupts',
          ],
          snippet: {
            lang: 'c',
            code: `typedef struct { float temp_c; uint32_t ts_ms; } Sample;

void IRAM_ATTR adc_isr(void *arg) {
  BaseType_t woken = pdFALSE;
  xTaskNotifyFromISR(worker_handle, 1, eSetBits, &woken);
  if (woken) portYIELD_FROM_ISR();
}`,
            caption: 'Waking a FreeRTOS worker task from an ISR using task notifications',
          },
          practice:
            'Protect a shared SPI bus used by both a display task and an SD-card logging task with a FreeRTOS mutex, and pass sensor structs from an acquisition task to the logger via an 8-slot queue.',
        },
        {
          id: 'kicad-schematic-capture',
          title: 'KiCad schematic capture and design for manufacturability',
          summary:
            'A clean schematic documents electrical intent clearly enough that anyone can audit power paths, bus pull-ups, and reset circuits in minutes. In KiCad, assign footprints early, group functional blocks cleanly with net labels or hierarchical sheets, attach PWR_FLAG symbols where power enters the board, and run Electrical Rules Check (ERC) until zero warnings remain. Skipping ERC or picking mismatched symbol-to-footprint pinouts (especially on MOSFETs and voltage regulators) is the number-one reason first PCB spins fail.',
          topics: [
            'KiCad symbol libraries, custom symbols, and datasheet pinout verification',
            'Power symbols, PWR_FLAG, global vs local labels, and hierarchical sheets',
            'Decoupling capacitor placement, reset/boot buttons, and test points',
            'Running ERC and resolving undriven or conflicting pin errors',
            'Part sourcing (LCSC/DigiKey), BOM hygiene, and selecting basic SMD parts',
          ],
          practice:
            'Capture a complete KiCad schematic for a USB-C powered microcontroller breakout with 5.1kΩ CC resistors, a 3.3V LDO, ESD protection, a reset switch, an LED, and a Qwiic/STEMMA QT I2C connector; pass ERC cleanly.',
        },
        {
          id: 'kicad-pcb-layout-and-fabrication',
          title: 'KiCad PCB layout, ground planes, and fabrication',
          summary:
            'PCB layout is applied electromagnetics: return currents flow along the path of least impedance directly beneath high-speed traces, so an unbroken ground plane on an inner or bottom layer prevents noise and EMI headaches. Start with mechanical outlines and connectors, place decoupling caps right at IC pins, keep buck-converter switching loops tiny, and use 45-degree trace bends with widths sized for current. Before exporting Gerbers, drill files, and pick-and-place CSVs, verify Design Rules Check (DRC) against your fab house’s trace/space and via minimums.',
          topics: [
            '2-layer vs 4-layer stackups (Signal / GND / PWR / Signal)',
            'Component placement order: connectors, power, crystals, decoupling, signals',
            'IPC-2152 trace width for current, via stitching, and unbroken ground planes',
            'Differential pair routing (USB D+/D-) and antenna keep-out zones',
            'Running DRC and exporting Gerbers, Excellon drills, BOM, and CPL files',
          ],
          practice:
            'Lay out the USB-C MCU schematic as a compact 2-layer or 4-layer KiCad board with a continuous ground pour, mounting holes, silkscreen pin labels, and zero DRC violations; inspect the exported Gerbers in KiCad’s Gerber Viewer.',
        },
        {
          id: 'board-bringup-and-protection',
          title: 'Safe board bring-up and ESD/EMI hardening',
          summary:
            'Powering a freshly soldered PCB straight from a 5A wall adapter turns a single solder bridge into smoke. Professional bring-up starts with unpowered continuity checks across every power rail to ground, then applies power through a current-limited bench supply (e.g., 50–100mA limit), verifies regulator voltages, and only then flashes firmware. Adding TVS ESD arrays (like USBLC6-2SC6) on exposed USB/button lines and series termination resistors on fast clocks turns fragile bench prototypes into hackathon hardware that survives being passed around a room.',
          topics: [
            'Unpowered rail-to-GND resistance checks before applying voltage',
            'Current-limited bench supply ramp-up and thermal spot checks',
            'Test points for GND, VBUS, 3V3, SWD/UART, and key bus lines',
            'TVS diodes and ESD protection on external connectors (USBLC6-2SC6)',
            'Bodge wires, trace cuts, and documenting rev-A errata for rev-B',
          ],
          practice:
            'Write a 10-step bring-up checklist for your custom board or a dev kit shield, perform resistance checks across all rails, verify current draw against your estimate, and capture the 3.3V rail startup ramp on an oscilloscope.',
        },
      ],
    },
    {
      level: 'expert',
      title: 'FPGAs, wireless IoT, and edge ML',
      goal: 'Integrate programmable logic, low-power RF links, and quantized neural networks into field-ready hardware systems.',
      checkpoint:
        'Ship an end-to-end connected hardware system that runs on-device anomaly detection or FPGA-accelerated signal capture, transmits compressed events over BLE/LoRa/MQTT, and sustains multi-day battery operation.',
      lessons: [
        {
          id: 'fpga-basics-and-open-toolchain',
          title: 'FPGA fundamentals and open-source synthesis',
          summary:
            'Unlike a microcontroller that executes instructions one by one, an FPGA wires thousands of Lookup Tables (LUTs), flip-flops, and block RAMs into custom parallel digital circuits. FPGAs excel at deterministic microsecond timing, high-speed video/camera interfaces, software-defined radio, and custom accelerators. With affordable Lattice iCE40 or ECP5 boards and the open-source Yosys + nextpnr toolchain, you can synthesize Verilog to real silicon in seconds; just remember HDL describes concurrent hardware wires and registers, not sequential software steps.',
          topics: [
            'FPGA fabric: LUTs, flip-flops, carry chains, BRAM, and PLLs',
            'Synchronous design discipline, clock domains, and timing closure',
            'Open-source iCE40/ECP5 flow: Verilator, Yosys, nextpnr, icepack',
            'Pin constraints (.pcf / .xdc) and clock frequency constraints',
            'Interfacing an FPGA with an MCU over high-speed SPI',
          ],
          snippet: {
            lang: 'bash',
            code: `# Simulate, synthesize, place-and-route, and flash an iCE40 FPGA
yosys -p "synth_ice40 -top top -json top.json" top.v
nextpnr-ice40 --up5k --package sg48 --json top.json --pcf board.pcf --asc top.asc
icepack top.asc top.bin && iceprog top.bin`,
            caption: 'Open-source Lattice iCE40 FPGA build and flash pipeline',
          },
          practice:
            'Synthesize a hardware PWM or WS2812 LED controller for an iCE40 or Tang Nano board (or simulate it with Verilator), inspect the nextpnr LUT utilization and Fmax report, and verify timing meets the board clock.',
        },
        {
          id: 'wifi-mqtt-and-ota',
          title: 'Wi-Fi telemetry, MQTT, and OTA updates',
          summary:
            'Connected prototypes fail in conference halls when firmware assumes Wi-Fi never drops or hardcodes credentials. Robust IoT nodes run an explicit reconnection state machine with exponential backoff, publish structured payloads over TLS-encrypted MQTT with Last Will and Testament (LWT) status messages, and support Over-The-Air (OTA) dual-partition updates with automatic rollback. Never trust unencrypted Wi-Fi on hackathon networks or block your sensor loop waiting for a TCP socket timeout.',
          topics: [
            'ESP-IDF Wi-Fi event loop and exponential-backoff reconnection',
            'MQTT broker architecture, topics, QoS 0/1/2, retained flags, and LWT',
            'TLS root CA pinning and mutual authentication on constrained MCUs',
            'Dual-slot OTA partition tables and boot-verification rollback',
            'Captive-portal or BLE provisioning so Wi-Fi credentials are never hardcoded',
          ],
          snippet: {
            lang: 'c',
            code: `// Publish JSON telemetry over MQTT with QoS 1
const char *payload = "{\\"temp_c\\":23.4,\\"batt_mv\\":3980}";
int msg_id = esp_mqtt_client_publish(
    client, "bench/node01/telemetry", payload, 0, 1, 0);`,
            caption: 'Publishing QoS 1 sensor telemetry via ESP-IDF MQTT client',
          },
          practice:
            'Stand up a local Mosquitto broker, configure an ESP32 to publish sensor data over MQTT with a Last Will message on disconnect, pull the power to confirm the broker publishes the offline status, and test automatic recovery after toggling the Wi-Fi AP.',
        },
        {
          id: 'ble-gatt-and-deep-sleep',
          title: 'Bluetooth Low Energy (BLE) and microamp sleep',
          summary:
            'Bluetooth Low Energy enables phone-to-hardware apps without Wi-Fi infrastructure while drawing orders of magnitude less power. BLE separates discovery (GAP advertising packets) from structured data exchange (GATT services, characteristics, and notifications). Achieving months of coin-cell or LiPo battery life requires aggressive deep sleep, turning off unused onboard LEDs and LDOs, sizing connection intervals wisely, and measuring microamp sleep currents with a dedicated profiler like a Nordic PPK2 rather than a coarse multimeter.',
          topics: [
            'GAP advertising, scanning, and peripheral vs central roles',
            'GATT services, characteristics, UUIDs, read/write, and notify/indicate',
            'NimBLE vs Bluedroid memory footprint on ESP32 and Zephyr on nRF52',
            'Deep sleep wakeup sources (RTC timer, ext0/ext1 GPIO) and RTC_DATA_ATTR',
            'Hunting parasitic leakage currents through pull-ups and USB-UART chips',
          ],
          practice:
            'Expose a custom BLE GATT service with one notifying sensor characteristic and one writable LED control characteristic; interact with it from nRF Connect on your phone and measure active vs deep-sleep current.',
        },
        {
          id: 'lora-and-subghz-rf',
          title: 'LoRa, link budgets, and RF fundamentals',
          summary:
            'When projects leave Wi-Fi range—agriculture, drones, mesh trackers—LoRa (Long Range) chirp spread spectrum achieves kilometers of line-of-sight range on tens of milliwatts in unlicensed sub-GHz ISM bands (868MHz EU, 915MHz US). Trading off Spreading Factor (SF7–SF12) and bandwidth balances airtime and battery against receiver sensitivity down to roughly -137 dBm. Always obey regional duty-cycle rules and never key a LoRa transmitter without a properly tuned 50Ω antenna attached, or reflected power can damage the RF front end.',
          topics: [
            'Sub-GHz ISM bands (433/868/915 MHz) and regional duty-cycle regulations',
            'Chirp Spread Spectrum: Spreading Factor, bandwidth, coding rate, and airtime',
            'SX1262 / SX1276 transceivers and raw LoRa vs LoRaWAN gateways',
            'Link budget math: TX power, antenna gain, free-space path loss, RSSI/SNR',
            '50Ω coax/microstrip matching, VSWR, and antenna placement clearances',
          ],
          practice:
            'Build a two-node SX1262 or RFM95 LoRa ping-pong link that logs RSSI and SNR per packet, then walk outdoors to compare packet loss and time-on-air at SF7 vs SF10.',
        },
        {
          id: 'tinyml-and-edge-inference',
          title: 'TinyML and quantized on-device inference',
          summary:
            'Running machine learning directly on a microcontroller eliminates cloud latency, preserves privacy, and slashes radio bandwidth by sending only detected events instead of raw streams. By training compact 1D-CNN or DS-CNN models and applying full int8 post-training quantization, models shrink under 100KB and run in milliseconds using CMSIS-NN or ESP-NN SIMD kernels via LiteRT (formerly TensorFlow Lite) for Microcontrollers. The most common edge-ML failure is data-pipeline skew—extracting slightly different FFT/MFCC scaling in firmware than in Python training.',
          topics: [
            'Feature extraction on MCUs: sliding windows, FFTs, and MFCC spectrograms',
            'Post-training int8 quantization and quantization-aware training (QAT)',
            'LiteRT / TFLite Micro interpreter, static tensor arena, and op resolver',
            'Hardware SIMD acceleration: ARM CMSIS-NN and ESP32-S3 vector extensions',
            'Benchmarking inference latency, RAM arena, and energy per classification',
          ],
          snippet: {
            lang: 'python',
            code: `# Full int8 quantization of a Keras model for MCU deployment
import tensorflow as tf
conv = tf.lite.TFLiteConverter.from_keras_model(model)
conv.optimizations = [tf.lite.Optimize.DEFAULT]
conv.representative_dataset = rep_data_gen
conv.target_spec.supported_ops = [tf.lite.OpsSet.TFLITE_BUILTINS_INT8]
conv.inference_input_type = conv.inference_output_type = tf.int8
open("gesture_int8.tflite", "wb").write(conv.convert())`,
            caption: 'Quantizing a small gesture classifier to int8 for TFLite Micro',
          },
          practice:
            'Collect 3-axis IMU gesture data (idle, shake, tap), train and int8-quantize a tiny 1D-CNN, deploy it to an ESP32-S3 or RP2040, and verify on-device inference latency stays below 20ms.',
        },
        {
          id: 'hackathon-systems-engineering',
          title: 'Hackathon hardware systems & demo reliability',
          summary:
            'Great hackathon hardware is won by ruthless scope control, modular testability, and mechanical strain relief—not last-minute hot-glue miracles. Mount modules onto a rigid baseplate with JST connectors instead of loose jumper wires, isolate power switches so you can reset subsystems cleanly, and include a local status LED plus offline fallback mode when venue Wi-Fi collapses. Always pack a field debug kit (spare MCU, USB data cables, multimeter, logic analyzer, and pre-charged batteries) and freeze hardware changes two hours before judging.',
          topics: [
            'Block diagrams, interface contracts, and parallel firmware/mechanical tracks',
            'Strain relief, JST-XH/SH connectors, and rigid carrier mounting',
            'Offline demo fallback modes when venue Wi-Fi or cloud APIs fail',
            'Hardware diagnostic LEDs, boot self-tests, and serial status dumps',
            'Rapid enclosure fabrication: laser-cut acrylic, 3D-printed brackets, heat-set inserts',
          ],
          practice:
            'Create a one-page hardware architecture doc (power tree, pin-mux table, mechanical sketch, and fallback demo plan) for a 24-hour hackathon build and run a 10-minute simulated demo recovery drill.',
        },
      ],
    },
  ],
  cheatsheet: [
    { task: 'Ohm’s law & power', command: 'V = I * R   |   P = V * I = I^2 * R = V^2 / R' },
    { task: 'LED series resistor', command: 'R = (V_supply - V_f) / I_f   (e.g. (5V - 2V) / 0.015A = 200 Ω)' },
    { task: 'RC low-pass cutoff', command: 'f_c = 1 / (2 * pi * R * C)   |   tau = R * C' },
    { task: 'Voltage divider', command: 'V_out = V_in * R2 / (R1 + R2)' },
    { task: 'LDO heat dissipation', command: 'P_heat = (V_in - V_out) * I_load   |   T_j = T_a + P_heat * R_thetaJA' },
    { task: 'USB-C 5V sink resistors', command: 'Connect separate 5.1kΩ resistors from CC1 to GND and CC2 to GND' },
    { task: 'I2C pull-up starting value', command: '4.7kΩ for 100kHz, 2.2kΩ for 400kHz on 3.3V bus' },
    { task: 'CAN bus termination', command: '120Ω at each physical end (~60Ω measured unpowered across CANH/CANL)' },
    { task: 'List serial ports (Linux)', command: 'ls -l /dev/ttyUSB* /dev/ttyACM*' },
    { task: 'Open serial console', command: 'picocom -b 115200 /dev/ttyUSB0' },
    { task: 'PlatformIO build & upload', command: 'pio run -t upload && pio device monitor -b 115200' },
    { task: 'ESP-IDF build & flash', command: 'idf.py set-target esp32s3 && idf.py build flash monitor' },
    { task: 'Capture logic traces', command: 'sigrok-cli -d fx2lafw --config samplerate=8M --samples 1M -P i2c:scl=D0:sda=D1' },
    { task: 'Open-source iCE40 flow', command: 'yosys -> nextpnr-ice40 -> icepack -> iceprog' },
  ],
  projects: [
    {
      id: 'hw-breadboard-logic-probe',
      title: 'Audible & LED Logic Probe with Pulse Stretcher',
      level: 'foundation',
      pitch:
        'Build a handheld pen-sized tool that distinguishes logic HIGH, LOW, floating/high-Z, and brief microsecond pulses on 3.3V and 5V circuits. It teaches input biasing, comparators, and 555 monostable pulse stretching while giving you a genuinely useful bench instrument.',
      skills: ['comparators', 'voltage dividers', '555 monostable timer', 'perfboard soldering'],
      parts: [
        'LM393 dual comparator IC',
        'NE555 or TLC555 timer IC',
        '3x LEDs (red, green, amber) and 330Ω–10kΩ resistor assortment',
        '100nF ceramic capacitors and 1N4148 protection diodes',
        'Perfboard, pogo-pin probe tip, and alligator ground clip',
      ],
      milestones: [
        'Simulate and breadboard the window comparator thresholds for LOW (<0.8V) and HIGH (>2.0V).',
        'Add the 555 pulse stretcher so 1µs edges blink the amber LED visibly for 100ms.',
        'Transfer to compact perfboard, verify input clamping against 12V accidental touch, and calibrate.',
      ],
      stretch: 'Add a 3.3V/5V logic-family toggle switch and a piezo buzzer for eyes-free probing.',
    },
    {
      id: 'hw-smart-desk-pomodoro',
      title: 'Tactile Desk Pomodoro & Environment Monitor',
      level: 'foundation',
      pitch:
        'Create a distraction-free study timer with a rotary encoder, crisp OLED display, buzzer, and live room CO2/temperature/humidity readout. You will master debounced encoders, I2C bus sharing, and clean non-blocking UI state machines.',
      skills: ['I2C bus sharing', 'rotary encoder interrupts', 'OLED graphics', 'state machines'],
      parts: [
        'Raspberry Pi Pico (RP2040) or ESP32 DevKit',
        'SSD1306 128x64 I2C OLED display',
        'BME280 temperature/humidity/pressure I2C sensor',
        'EC11 rotary encoder with push switch',
        'Active/passive piezo buzzer and 100nF decoupling capacitors',
      ],
      milestones: [
        'Verify both BME280 and SSD1306 appear on the same I2C bus using an address scanner.',
        'Implement interrupt-driven rotary encoder navigation without dropping detents.',
        'Build the timer + environment dashboard with audible alerts and dimmable night mode.',
      ],
      stretch: 'Swap the BME280 for an SCD41 true CO2 sensor that alerts you when stale air hurts concentration.',
    },
    {
      id: 'hw-ultrasonic-parking-radar',
      title: 'Visual & Acoustic Ultrasonic Rangefinder Bar',
      level: 'foundation',
      pitch:
        'Design a distance indicator that measures obstacles via time-of-flight pulses and drives a NeoPixel LED strip plus proximity beeps. It covers microsecond input-capture timing, 5V-to-3.3V echo level shifting, and median filtering against noisy echoes.',
      skills: ['microsecond timing', 'level shifting', 'WS2812B LEDs', 'median filtering'],
      parts: [
        'Arduino Nano or Raspberry Pi Pico',
        'HC-SR04 ultrasonic module (or VL53L0X ToF sensor)',
        '8-LED WS2812B NeoPixel stick and 470Ω data resistor',
        '1kΩ and 2kΩ resistors for echo voltage divider',
        '1000µF electrolytic capacitor across 5V rail and piezo buzzer',
      ],
      milestones: [
        'Safely level-shift the 5V ECHO pin to 3.3V and verify pulse width on a scope or serial plot.',
        'Apply a 5-sample median filter to eliminate random multipath spikes.',
        'Map filtered distance to smooth color gradients and variable-rate beep cadence.',
      ],
      stretch: 'Replace the ultrasonic sensor with dual VL53L0X laser ToF sensors to detect gesture swipe direction.',
    },
    {
      id: 'hw-auto-plant-watering',
      title: 'Closed-Loop Capacitive Plant Irrigation Rig',
      level: 'foundation',
      pitch:
        'Build an automated plant monitor that measures soil moisture without corroding probes and triggers a 5V mini water pump through a MOSFET driver. You will learn safe inductive-load switching, hysteresis control, and fail-safe pump runtime caps.',
      skills: ['MOSFET low-side switching', 'flyback diodes', 'ADC calibration', 'hysteresis control'],
      parts: [
        'ESP32 or Arduino Uno',
        'Capacitive soil moisture sensor v1.2 (corrosion-resistant)',
        'IRLZ44N logic-level N-channel MOSFET and 10kΩ gate pull-down',
        '1N5819 Schottky flyback diode',
        '5V submersible mini water pump, silicone tubing, and separate 5V 2A supply',
      ],
      milestones: [
        'Calibrate dry-air and submerged-water ADC readings and compute percentage moisture.',
        'Wire the MOSFET low-side switch with flyback diode on a separate 5V rail sharing ground with the MCU.',
        'Implement hysteresis thresholds and a hard 10-second maximum pump cutoff to prevent flooding.',
      ],
      stretch: 'Add a float switch in the reservoir and push low-water alerts to Discord or Telegram over Wi-Fi.',
    },
    {
      id: 'hw-usb-macro-pad',
      title: 'Programmable 4x4 Mechanical USB-HID Macro Pad',
      level: 'core',
      pitch:
        'Wire a 16-key mechanical keypad with per-key anti-ghosting diodes and dual rotary encoders that enumerates as a native USB keyboard and volume controller. It teaches switch matrix scanning, diode orientation, and TinyUSB HID descriptors.',
      skills: ['key matrix scanning', 'anti-ghosting diodes', 'USB HID', 'debouncing'],
      parts: [
        'Raspberry Pi Pico or Pro Micro (RP2040 / ATmega32U4)',
        '16x MX-style mechanical switches and keycaps',
        '16x 1N4148 signal diodes',
        '2x EC11 rotary encoders',
        '3D-printed or laser-cut switch plate and perfboard/hand-wire copper',
      ],
      milestones: [
        'Wire the 4x4 row/column matrix with a 1N4148 diode in series with every switch to prevent ghosting.',
        'Implement a 1000Hz matrix scanner with per-key state debouncing and N-key rollover.',
        'Configure USB HID keyboard + consumer-control descriptors for multi-layer shortcuts and media knobs.',
      ],
      stretch: 'Add a small OLED layer indicator and store user-remappable keymaps in flash via a WebHID configurator.',
    },
    {
      id: 'hw-usb-power-monitor',
      title: 'Inline USB-C Voltage, Current, and Watt-Hour Meter',
      level: 'core',
      pitch:
        'Build a pocket diagnostic meter that sits between a charger and device to graph live voltage, current, power, and cumulative mWh on an SPI TFT screen. You will work with high-side shunt sensing, SPI DMA display updates, and calibration against a known bench multimeter.',
      skills: ['INA219/INA226 current sensing', 'SPI TFT displays', 'high-side shunts', 'calibration'],
      parts: [
        'ESP32-S3 or STM32F411 Black Pill',
        'INA219 or INA226 I2C high-side current/power sensor breakout',
        'ST7789 240x240 SPI IPS color display',
        'USB-C female input and male/female output breakout boards',
        'Tactile buttons for screen modes and data reset',
      ],
      milestones: [
        'Wire the INA219 shunt in series with VBUS and verify readings against a bench multimeter across 10mA–2A loads.',
        'Integrate current over hardware timer ticks to accumulate accurate mAh and mWh totals.',
        'Render a live scrolling power waveform on the ST7789 at 30fps without starving I2C sampling.',
      ],
      stretch: 'Log CSV captures to a microSD card or stream real-time current profiles over WebSockets for battery profiling.',
    },
    {
      id: 'hw-pid-balancing-bot',
      title: 'Two-Wheel Self-Balancing Robot with PID Control',
      level: 'core',
      pitch:
        'Stabilize an inverted pendulum on two geared DC wheels using an IMU, complementary or Kalman tilt fusion, and a deterministic 200Hz PID control loop. Few projects teach control theory, motor driver deadband compensation, and real-time firmware discipline better.',
      skills: ['IMU sensor fusion', 'PID control loops', 'H-bridge PWM', 'hardware timers'],
      parts: [
        'ESP32 or STM32F4 microcontroller',
        'MPU-6050 or ICM-42688-P 6-axis IMU',
        'TB6612FNG dual MOSFET motor driver',
        '2x N20 or JGA25-370 geared DC motors with quadrature encoders and wheels',
        '2S 7.4V LiPo battery, 5V buck converter, and rigid stacked chassis',
      ],
      milestones: [
        'Fuse accelerometer and gyroscope readings at 200Hz and verify zero drift in tilt angle.',
        'Drive both wheels symmetrically with deadband compensation and verify encoder velocity feedback.',
        'Tune cascaded angle and velocity PID gains live over Bluetooth/Wi-Fi serial until the robot holds upright.',
      ],
      stretch: 'Add BLE gamepad steering so you can drive the balancing bot around obstacles and recover from gentle pushes.',
    },
    {
      id: 'hw-can-telemetry-dash',
      title: 'Multi-Node CAN Bus Robotics Telemetry & Dashboard',
      level: 'core',
      pitch:
        'Connect three independent microcontroller nodes (motor controller, battery monitor, and cockpit display) over a terminated 500kbps CAN bus. This mirrors real Formula SAE, rover, and industrial architectures where single-ended buses fail.',
      skills: ['CAN 2.0B framing', 'differential bus termination', 'message arbitration', 'fault handling'],
      parts: [
        '3x ESP32 or STM32 Blue/Black Pill boards',
        '3x SN65HVD230 3.3V CAN transceivers',
        '2x 120Ω termination resistors and twisted-pair wiring',
        'INA219 current sensor and temperature sensor on the battery node',
        'SPI TFT or OLED display on the dashboard node',
      ],
      milestones: [
        'Define a structured CAN ID map (heartbeat, battery stats, emergency-stop priority ID 0x001).',
        'Establish error-free 500kbps communication across all three nodes and inspect frames on a logic analyzer.',
        'Implement watchdog heartbeat timeouts so the dashboard flags any disconnected node within 500ms.',
      ],
      stretch: 'Add a USB-to-CAN bridge node that feeds live frames into SavvyCAN or Linux SocketCAN (candump).',
    },
    {
      id: 'hw-custom-kicad-devboard',
      title: 'Custom 4-Layer ESP32-S3 Sensor Carrier PCB in KiCad',
      level: 'advanced',
      pitch:
        'Move past jumper-wire nests by designing, ordering, hand-soldering, and bringing up your own 4-layer ESP32-S3 or RP2040 board with USB-C, LiPo charging, and Qwiic expansion. You will master schematic hygiene, controlled power loops, and methodical rev-A bring-up.',
      skills: ['KiCad 4-layer layout', 'USB-C power & ESD', 'LiPo charge path', 'SMD reflow & bring-up'],
      parts: [
        'ESP32-S3-WROOM-1 module (or RP2040 + W25Q128 flash + 12MHz crystal)',
        'USB-C 16-pin receptacle, 2x 5.1kΩ resistors, and USBLC6-2SC6 ESD array',
        'MCP73831 LiPo charger IC and AP2112K-3.3 low-noise LDO',
        '0603 decoupling capacitors, tactile BOOT/RESET switches, and JST-PH battery jack',
        'Fabricated 4-layer PCB and stainless solder-paste stencil',
      ],
      milestones: [
        'Complete schematic with zero ERC errors, matching every footprint pinout to official datasheets.',
        'Route a 4-layer Signal/GND/3V3/Signal PCB with antenna keep-out and pass fab-house DRC.',
        'Reflow solder, verify rails on a current-limited supply, and flash FreeRTOS blink + Wi-Fi test.',
      ],
      stretch: 'Add an onboard IMU, microSD slot, and fuel-gauge IC (MAX17048) to make it your reusable hackathon platform.',
    },
    {
      id: 'hw-freertos-air-quality-node',
      title: 'Solar-Assisted Multi-Sensor Air Quality Station (FreeRTOS + MQTT)',
      level: 'advanced',
      pitch:
        'Build an outdoor particulate, VOC, and CO2 monitor running FreeRTOS tasks that survives venue or backyard deployment on a LiPo + mini solar panel. It combines UART laser dust sensing, TLS MQTT publishing, OTA updates, and microamp deep-sleep budgeting.',
      skills: ['FreeRTOS architecture', 'MQTT over TLS', 'deep-sleep power management', 'OTA firmware'],
      parts: [
        'ESP32-S3 DevKit or custom carrier board',
        'PMS5003 UART PM2.5 particulate sensor and SCD41 I2C CO2 sensor',
        '6V 2W solar panel and CN3791 MPPT solar LiPo charger',
        '2000mAh protected 18650 or LiPo cell and P-channel load switch',
        'Weather-resistant vented enclosure',
      ],
      milestones: [
        'Gate power to the PMS5003 laser fan via a high-side P-MOSFET so it draws 0µA during sleep.',
        'Run FreeRTOS tasks for sensor warm-up, Wi-Fi/TLS MQTT publish, and RTC deep-sleep scheduling.',
        'Verify OTA firmware update with automatic rollback and measure average current over a 24-hour cycle.',
      ],
      stretch: 'Feed the MQTT stream into InfluxDB and Grafana and add local e-ink display updates before sleeping.',
    },
    {
      id: 'hw-ble-wearable-posture',
      title: 'Coin-Cell / Mini-LiPo BLE Posture & Rep-Counter Wearable',
      level: 'advanced',
      pitch:
        'Create a clip-on wearable that tracks spinal slouching or gym reps using an ultra-low-power IMU with hardware wake-on-motion interrupts and notifies a companion phone app over BLE GATT. You will squeeze days of runtime out of a 150mAh pouch cell.',
      skills: ['BLE GATT services', 'IMU wake-on-motion', 'ultra-low-power design', 'haptic feedback'],
      parts: [
        'Seeed XIAO nRF52840 or ESP32-C3 SuperMini',
        'LSM6DSO or BMI270 low-power 6-axis IMU with hardware interrupt pins',
        '150mAh protected LiPo cell and tiny ERM/LRA vibration motor + MOSFET',
        '3D-printed magnetic shirt clip enclosure',
      ],
      milestones: [
        'Configure the IMU’s built-in wake-on-motion interrupt so the MCU sleeps until movement occurs.',
        'Define custom BLE GATT characteristics for posture angle, rep count, and configurable slouch threshold.',
        'Trigger gentle haptic buzzes after sustained slouching and validate <50µA standby draw.',
      ],
      stretch: 'Run a TinyML model on the nRF52840 to classify push-ups, squats, and planks automatically.',
    },
    {
      id: 'hw-reflow-hotplate-controller',
      title: 'PID-Controlled SMD Reflow Hotplate Controller',
      level: 'advanced',
      pitch:
        'Turn a compact aluminum PTC heating plate into a programmable SMD reflow oven that tracks standard leaded or lead-free thermal profiles accurately. You will interface a K-type thermocouple over SPI, switch AC or high-current DC safely via a zero-crossing SSR, and implement thermal-runaway cutoffs.',
      skills: ['thermocouple SPI sensing', 'SSR switching', 'thermal PID tuning', 'hardware safety interlocks'],
      parts: [
        'ESP32 or STM32 controller + 1.8" SPI TFT display + rotary encoder',
        'MAX31855 K-type thermocouple amplifier and high-temp K-type probe',
        'Zero-crossing Solid State Relay (SSR-25DA) or high-current MOSFET stage',
        'PTC aluminum heating plate (24V DC or enclosed AC module) and thermal fuse',
        'Insulated standoffs and grounded metal enclosure',
      ],
      milestones: [
        'Verify accurate thermocouple readings against boiling water (100°C) and ice water (0°C) with cold-junction compensation.',
        'Implement slow-window PWM PID control driving the SSR and plot live temperature vs target soak/reflow curves.',
        'Add hard firmware cutoffs for open thermocouple faults and thermal runaway, backed by a physical thermal fuse.',
      ],
      stretch: 'Expose a local web dashboard over Wi-Fi to edit custom solder-paste profiles and export reflow logs.',
    },
    {
      id: 'hw-lora-mesh-beacon',
      title: 'Off-Grid LoRa GPS Emergency & Telemetry Mesh Beacon',
      level: 'expert',
      pitch:
        'Build a pocket off-grid communicator that fixes GPS coordinates, displays nearby nodes on a sunlight-readable e-ink screen, and relays encrypted location packets kilometers away over LoRa without cell towers. It combines RF link budgeting, UART NMEA parsing, and multi-hop flood routing.',
      skills: ['LoRa SX1262 RF', 'GPS NMEA parsing', 'e-ink partial refresh', 'packet deduplication'],
      parts: [
        'ESP32-S3 or nRF52840 MCU',
        'SX1262 868/915MHz LoRa transceiver + tuned 50Ω SMA antenna',
        'u-blox NEO-M8N or ATGM336H UART GPS module + ceramic patch antenna',
        '2.13" monochrome SPI e-paper display',
        '18650 Li-Ion cell, charger, and power switch',
      ],
      milestones: [
        'Parse GPS NMEA sentences non-blockingly and verify fix time and power-gating between updates.',
        'Implement a compact binary packet protocol with AES-128-CCM authentication, hop count, and seen-packet cache.',
        'Run an outdoor range test measuring RSSI/SNR at 1km+ and verify e-ink updates with multi-day battery life.',
      ],
      stretch: 'Add BLE smartphone pairing so hikers can send short text messages through the LoRa beacon.',
    },
    {
      id: 'hw-tinyml-predictive-maintenance',
      title: 'TinyML Edge Vibration & Acoustic Fault Detector',
      level: 'expert',
      pitch:
        'Attach a high-bandwidth accelerometer and MEMS microphone to a motor or fan to detect bearing wear or blade imbalance completely on-device using quantized neural networks. Only anomaly alerts and spectral summaries leave the node over MQTT or BLE.',
      skills: ['DMA audio/IMU capture', 'FFT/MFCC DSP', 'int8 TFLite Micro', 'edge anomaly detection'],
      parts: [
        'ESP32-S3 (with vector SIMD) or Arduino Nano 33 BLE Sense / STM32H7',
        'ADXL345 or ICM-42688-P high-ODR SPI accelerometer',
        'INMP441 I2S digital MEMS microphone',
        'Status RGB LED, LiPo power pack, and magnetic mount',
      ],
      milestones: [
        'Stream 1kHz–4kHz accelerometer data via SPI/I2S DMA into ping-pong buffers with zero dropped samples.',
        'Compute identical Hann-windowed FFT spectral features in Python and C++ and verify numerical parity.',
        'Deploy an int8 autoencoder or classifier in LiteRT Micro and prove real-time fault detection under 25ms.',
      ],
      stretch: 'Support on-device baseline calibration so the sensor adapts to any new motor in 30 seconds.',
    },
    {
      id: 'hw-fpga-logic-analyzer',
      title: 'FPGA High-Speed Logic Analyzer & Protocol Trigger',
      level: 'expert',
      pitch:
        'Turn an affordable Lattice iCE40 or Gowin FPGA into an 8-channel 50MHz logic analyzer with hardware pattern triggering and a fast UART/USB dump to PulseView (SUMP protocol). You will design clock-domain crossings, BRAM ring buffers, and real hardware triggers.',
      skills: ['FPGA BRAM ring buffers', 'trigger state machines', 'clock-domain crossing', 'SUMP/PulseView protocol'],
      parts: [
        'Lattice iCE40UP5K (UPDuino v3.1 / iCEBreaker) or Sipeed Tang Nano 9K',
        '220Ω series input-protection resistors and ESD diode array on 8 probe inputs',
        'High-speed USB-UART bridge (FT2232H or onboard USB)',
        'Grabber test clips and ribbon cable',
      ],
      milestones: [
        'Implement an 8-bit sampling front-end with dual-flop synchronizers writing into an FPGA BRAM circular buffer.',
        'Build a configurable mask/value trigger unit with pre-trigger and post-trigger sample counts.',
        'Implement the SUMP command state machine and capture a real SPI transaction live inside PulseView.',
      ],
      stretch: 'Add RLE (run-length encoding) compression in hardware to capture long idle gaps between UART bursts.',
    },
    {
      id: 'hw-autonomous-camera-rover',
      title: 'Edge-Vision Autonomous Indoor Delivery Rover',
      level: 'expert',
      pitch:
        'Integrate a dual-processor robotics stack: a real-time STM32/ESP32 motor-and-odometry controller talking over UART/CAN to an edge vision unit (ESP32-S3-CAM or Raspberry Pi Zero 2 W) running AprilTag navigation and obstacle avoidance. This capstone unites power distribution, closed-loop motion, sensors, and reliable hackathon packaging.',
      skills: ['dual-MCU architecture', 'wheel odometry', 'power distribution', 'edge computer vision'],
      parts: [
        'Raspberry Pi Zero 2 W + Camera Module (or ESP32-S3-EYE) for vision',
        'STM32 or RP2040 real-time base controller with encoder inputs',
        'TB6612FNG or DRV8871 motor drivers + 2x geared encoder motors',
        '3S 11.1V LiPo, 5V 3A buck converter, fuse, emergency stop switch, and VL53L0X front ToF sensor',
      ],
      milestones: [
        'Build a fused power distribution harness separating 11.1V motor rails from the regulated 5V compute rail.',
        'Implement closed-loop velocity PID and dead-reckoning odometry on the real-time controller with a 500ms command watchdog.',
        'Close the high-level loop using camera fiducials/lane tracking plus ToF emergency braking in a live hallway course.',
      ],
      stretch: 'Design a custom KiCad carrier board that replaces all jumper harnesses with keyed JST connectors.',
    },
  ],
  books: [
    {
      title: 'Practical Electronics for Inventors (4th Edition)',
      kind: 'book',
      author: 'Paul Scherz & Simon Monk',
      note: 'Best intuitive bridge from physics and circuit theory to hands-on analog, digital, and microcontroller design.',
    },
    {
      title: 'The Art of Electronics (3rd Edition)',
      kind: 'book',
      author: 'Paul Horowitz & Winfield Hill',
      note: 'The classic bench reference for practical analog design, op-amps, power supplies, and real-world component pitfalls.',
    },
    {
      title: 'Making Embedded Systems (2nd Edition)',
      kind: 'book',
      author: 'Elecia White',
      note: 'Pragmatic software architecture for resource-constrained microcontrollers, state machines, and debugging.',
    },
    {
      title: 'Mastering the FreeRTOS Real Time Kernel',
      kind: 'book',
      author: 'Richard Barry',
      free: true,
      url: 'https://www.freertos.org/Documentation/00-Overview',
      note: 'Official guide to tasks, queues, semaphores, interrupt safety, and low-power scheduling.',
    },
    {
      title: 'Designing Embedded Hardware (2nd Edition)',
      kind: 'book',
      author: 'John Catsoulis',
      note: 'Clear coverage of digital buses, memory interfaces, and power-supply considerations for custom boards.',
    },
  ],
  resources: [
    {
      title: 'KiCad Official Documentation',
      kind: 'docs',
      url: 'https://docs.kicad.org/',
      free: true,
      note: 'Authoritative reference for schematic capture, PCB layout, DRC, and manufacturing exports.',
    },
    {
      title: 'ESP-IDF Programming Guide',
      kind: 'docs',
      url: 'https://docs.espressif.com/projects/esp-idf/en/latest/',
      free: true,
      note: 'Complete documentation for ESP32 peripherals, FreeRTOS integration, Wi-Fi, BLE, and OTA.',
    },
    {
      title: 'FreeRTOS Official Documentation',
      kind: 'docs',
      url: 'https://www.freertos.org/Documentation/00-Overview',
      free: true,
      note: 'API reference and architecture manuals for embedded real-time multitasking.',
    },
    {
      title: 'Falstad Circuit Simulator',
      kind: 'tool',
      url: 'https://www.falstad.com/circuit/',
      free: true,
      note: 'Interactive browser circuit simulator for visualizing current flow, RC filters, op-amps, and MOSFET switching.',
    },
    {
      title: 'Phil’s Lab (PCB & Embedded Hardware Engineering)',
      kind: 'video',
      free: true,
      note: 'Practical walkthroughs of STM32 hardware design, mixed-signal KiCad 4-layer layouts, and DSP.',
    },
    {
      title: 'Project IceStorm & YosysHQ Open FPGA Docs',
      kind: 'docs',
      url: 'https://yosyshq.net/yosys/',
      free: true,
      note: 'Open-source synthesis and place-and-route toolchain for Lattice iCE40 and ECP5 FPGAs.',
    },
  ],
}
