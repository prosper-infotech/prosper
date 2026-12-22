// Answer-first content for the product pages (same idea as solutionAnswers.js).
// `summary` is a short, direct description shown at the top of the page; `faqs` become the
// on-page FAQ and the FAQPage structured data. Facts here come from the product pages
// themselves (specs, features, integrations), so nothing is promised that the page does not.
// ContainerVision AI keeps its own FAQ in components/containervision/FAQSection.jsx.
export const PRODUCT_ANSWERS = {
  '/products/software/dockvision-ai': {
    summary:
      'Prosper DockVisionAI monitors dock doors in real time. It shows whether each door is open or closed, whether a trailer is present, whether the restraint is engaged and the leveler position, sends fault and alarm alerts, and streams the data from the site to the cloud over LoRaWAN. The page describes a proof of concept for about 50 to 60 doors.',
    faqs: [
      {
        question: 'What does DockVisionAI monitor at each dock door?',
        answer:
          'Door open or closed, trailer present or not, restraint engaged or not, leveler deployed or stowed, fault code and alarm status, and a heartbeat showing when the door was last seen.',
      },
      {
        question: 'How does the data get from the dock doors to the cloud?',
        answer:
          'A PLC or dock controller at each door is read over RS485 Modbus RTU by a LoRaWAN converter, which sends a small status message to a site edge device. The edge device buffers the data and sends it to the cloud over MQTT with TLS encryption.',
      },
      {
        question: 'Which cloud platforms does it work with?',
        answer:
          'Microsoft Azure IoT Hub or AWS IoT Core.',
      },
      {
        question: 'How are alerts and reports delivered?',
        answer:
          'Alerts can go out by email, SMS, Microsoft Teams or webhooks. Data is available in dashboards and reports, and through APIs into MES, WMS, CMMS and BI tools.',
      },
    ],
  },

  '/products/software/asset-tracking': {
    summary:
      'Prosper Asset Tracking is RFID asset tracking software for equipment, tools and other high-value assets. Fixed and handheld RFID readers log check-in, check-out and location automatically. It is delivered as SaaS with the hardware included and no upfront cost, and supports multiple sites, alerts and audit-ready reports.',
    faqs: [
      {
        question: 'What is included in the subscription?',
        answer:
          'The software platform together with RFID tags and readers, so there is no upfront hardware purchase. Contact us for a quote based on your sites and number of assets.',
      },
      {
        question: 'Do we need fixed readers or handheld readers?',
        answer:
          'Both setups are supported. Fixed readers log assets automatically as they pass a set point such as a door or gate, and handheld readers are carried by staff to scan assets.',
      },
      {
        question: 'What kinds of organisations use it?',
        answer:
          'Warehouses, hospitals and medical facilities, construction and rental equipment businesses, manufacturing plants, fleet yards, IT teams and schools or campuses.',
      },
      {
        question: 'Can it connect to our other systems?',
        answer:
          'Yes. It supports integrations with existing systems, and secure multi-site and multi-yard operation.',
      },
    ],
  },

  '/products/software/wms': {
    summary:
      'Prosper WMS is a warehouse management system for real-time inventory control. It manages inbound receiving and put-away, picking and packing, dispatch, batch, lot and serial tracking, cycle counts and audits, with barcode and RFID support, multi-warehouse operation and API links to ERP and TMS systems.',
    faqs: [
      {
        question: 'What can Prosper WMS manage?',
        answer:
          'Inventory visibility, inbound receiving and put-away, picking and packing, dispatch, batch, lot and serial tracking, cycle counts and audits, and multiple warehouses.',
      },
      {
        question: 'Does it support both barcodes and RFID?',
        answer:
          'Yes. It supports barcode scanning and RFID, so you can start with one and add the other.',
      },
      {
        question: 'Can it integrate with our ERP or TMS?',
        answer:
          'Yes. Integration with ERP, TMS and other systems is done through APIs.',
      },
      {
        question: 'Which businesses is it designed for?',
        answer:
          'Distribution centres, warehouses, manufacturing, retail fulfilment, cold chain and 3PL or logistics providers.',
      },
    ],
  },

  '/products/software/yardvision-ai': {
    summary:
      'Prosper YardVision AI tracks trailers, containers, chassis, bobtails and custom assets using cameras, OCR and edge AI, combined with RFID and GPS. It detects trailers and SCAC codes, logs damage and exceptions, tracks dock door activity and departures, and runs on an NVIDIA-accelerated AI EdgeBox.',
    faqs: [
      {
        question: 'What does YardVision AI detect automatically?',
        answer:
          'Trailer and SCAC codes, licence plates and other text through OCR, trailer location in the yard, dock door activity and turnaround time, departures, and damage or exceptions, which are logged.',
      },
      {
        question: 'What technology does it use?',
        answer:
          'YOLO-based object detection and OCR running on NVIDIA and TensorRT accelerated edge compute, combined with RFID and GPS data.',
      },
      {
        question: 'Does it replace our yard management system?',
        answer:
          'No. It integrates quickly with YMS, WMS, TMS, ERP and SAP systems, and reduces the need for manual spotter trucks.',
      },
      {
        question: 'What hardware does it need?',
        answer:
          'Cameras at gates, yard and docks plus the Prosper AI EdgeBox. Specifications are on our hardware page.',
      },
    ],
  },

  '/products/software/rfid-gps': {
    summary:
      'Prosper RFID + GPS Inventory Tracking is a lower-cost way to track trailer and vessel inventory in real time. An RFID antenna, fixed reader or edge device with GPS and 4G sends tag reads, position, speed and time to a locationing service, which finds the nearest location and feeds your systems through a REST API.',
    faqs: [
      {
        question: 'How does it work?',
        answer:
          'An RFID antenna and fixed reader or edge device read tags, add GPS position and send the data over 4G LTE. An AI-based locationing service processes tag reads, position, speed and time, calculates the nearest available location and publishes the result through a REST API.',
      },
      {
        question: 'What can it connect to?',
        answer:
          'YMS, WMS, TMS, ERP, and web and mobile apps.',
      },
      {
        question: 'How hard is it to deploy?',
        answer:
          'The devices are designed to be plug and play. They start automatically, monitor themselves and are lightweight, which keeps deployment and running costs down.',
      },
      {
        question: 'What is it used to track?',
        answer:
          'Trailer and vessel inventory, with accurate real-time trailer positioning.',
      },
    ],
  },

  '/products/software/video-attendance': {
    summary:
      'The Prosper Video-Based Attendance System records attendance with AI face recognition and multi-camera IN, OUT and AWAY tracking, so there are no badge swipes or sign-in sheets. Video is processed on premise on the Prosper AI EdgeBox, and managers get real-time alerts, dashboards and productivity reports.',
    faqs: [
      {
        question: 'How does it record attendance?',
        answer:
          'Entry, away and exit cameras recognise employees by face and log when they come IN, go OUT or are AWAY. Attendance and productive time then show up on a dashboard and in reports.',
      },
      {
        question: 'Where is the video processed?',
        answer:
          'On premise, on the Prosper AI EdgeBox. Processing stays local for better privacy.',
      },
      {
        question: 'Does it measure productivity as well as attendance?',
        answer:
          'Yes. It reports real productive time based on actual presence, along with real-time alerts.',
      },
      {
        question: 'Where is it used?',
        answer:
          'Corporate offices, manufacturing plants, warehouses, educational institutions and healthcare facilities.',
      },
    ],
  },

  '/products/hardware': {
    summary:
      'Prosper Infotech supplies industrial hardware for RFID, GPS and AI deployments: a 4 port fixed UHF RFID reader built on the Impinj E710 chip, an antenna integrated RFID reader with GPS and 4G, an AI Edge Box with NVIDIA Jetson Orin NX, and an IoT gateway for connecting RFID, sensors, PLCs and cameras.',
    faqs: [
      {
        question: 'What are the main specifications of the fixed RFID reader?',
        answer:
          'It uses the Impinj E710 chip and is EPC Global Gen2 and ISO 18000-6C compliant, with 4 ports, RF output of 5 to 33 dBm, read distance over 13 metres and read speed of over 1000 tags per second. Operating temperature is -25 to +65 degrees C.',
      },
      {
        question: 'What does the AI Edge Box do?',
        answer:
          'It is a compact industrial edge computer built on NVIDIA Jetson Orin NX 16 GB, with up to about 157 TOPS of AI performance. It runs computer vision at the yard or dock for inventory, video analytics, gate monitoring and attendance AI.',
      },
      {
        question: 'What can the IoT Gateway connect?',
        answer:
          'UHF RFID readers, Modbus TCP and RTU and OPC UA devices, RTSP and ONVIF cameras, and BLE, Zigbee and LoRaWAN sensors. It sends data by MQTT and HTTP or REST, supports over the air updates and scales to 10,000 or more devices.',
      },
      {
        question: 'Is the antenna integrated reader available now?',
        answer:
          'It is listed as coming soon. Contact us to ask about timing and alternatives.',
      },
      {
        question: 'How do I buy RFID tags, scanners or printers?',
        answer:
          'See our RFID and Barcode Products page and send a quote request for the tags, readers, barcode scanners and label printers you need.',
      },
    ],
  },
}
