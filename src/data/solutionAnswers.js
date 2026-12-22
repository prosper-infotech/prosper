// Answer-first content for the Solutions and Industries pages.
// `summary` is a short, direct definition shown at the top of the page; `faqs` become the
// on-page FAQ and the FAQPage structured data. Both are written to be quoted on their own
// by search engines and AI assistants, so each answer stands alone and avoids vague claims.
// Keyed by route path, same as SOLUTIONS_DETAIL and INDUSTRIES_DETAIL.
export const SOLUTION_ANSWERS = {
  '/solutions/warehouse-solutions': {
    summary:
      'Prosper WMS is a warehouse management system that tracks stock in real time using barcode and RFID scanning. It automates receiving, put-away, picking and packing, covers batch, lot and serial tracking, works across multiple warehouses and connects to your ERP and TMS through APIs.',
    faqs: [
      {
        question: 'What does a warehouse management system do?',
        answer:
          'A warehouse management system (WMS) records where every item is, guides the work of receiving, put-away, picking, packing and dispatch, and keeps stock counts accurate as goods move. Prosper WMS does this with barcode and RFID scanning and a live dashboard.',
      },
      {
        question: 'Can Prosper WMS work with our existing ERP?',
        answer:
          'Yes. Prosper WMS connects to ERP, TMS and order management systems through open APIs, so you do not have to replace the systems you already use.',
      },
      {
        question: 'Do we need RFID, or can we start with barcodes?',
        answer:
          'You can start with barcodes and add RFID where hands-free reads or batch, lot and serial level accuracy matter. The platform supports both.',
      },
      {
        question: 'Can one system manage several warehouses?',
        answer:
          'Yes. Inventory, transfers and reports for multiple warehouses are managed from one platform, so you see stock across sites in one place.',
      },
    ],
  },

  '/solutions/yard-solutions': {
    summary:
      'Prosper YMS is a yard management system that tracks every trailer and container from appointment to departure. It automates gate processing, uses RFID and GPS for live yard inventory, assigns trailer moves, monitors reefers and shows the whole yard on one live map.',
    faqs: [
      {
        question: 'What is a yard management system (YMS)?',
        answer:
          'A yard management system tracks trailers and containers inside a yard, controls gate check-in and check-out, schedules carrier appointments and assigns moves. It replaces spotter checks and radio calls with recorded, auditable steps.',
      },
      {
        question: 'How does the system know where each trailer or container is?',
        answer:
          'It combines RFID and GPS reads with gate capture, and can add camera-based recognition. Each location update is recorded with a time stamp, so you get a live yard map and a history of every move.',
      },
      {
        question: 'Does it support refrigerated trailers (reefers)?',
        answer:
          'Yes. Reefer Guard monitoring checks temperature, fuel and defrost status and raises alerts when something is out of range.',
      },
      {
        question: 'What kinds of trailer arrivals can it handle?',
        answer:
          'Empty, loaded, dedicated, dirty, drop and live arrivals are all supported.',
      },
    ],
  },

  '/solutions/fleet-management': {
    summary:
      'Prosper fleet management uses GPS tracking to show where every vehicle is, how fast it is going and whether it is on route. It adds driver monitoring, geofence alerts, maintenance scheduling, route planning and reports, and shares data with your yard and warehouse systems.',
    faqs: [
      {
        question: 'What can I see in a fleet management dashboard?',
        answer:
          'You can see live vehicle location, route history, speed, driver behaviour, geofence alerts, maintenance due dates and utilisation and fuel reports.',
      },
      {
        question: 'Can it send alerts when a vehicle leaves its route?',
        answer:
          'Yes. Geofencing sends instant notifications when a vehicle enters, leaves or deviates from an expected zone.',
      },
      {
        question: 'Does fleet tracking connect to yard and warehouse operations?',
        answer:
          'Yes. The GPS data feeds the same dashboards used for yard and warehouse operations, so dispatch, gate and dock teams work from one picture.',
      },
      {
        question: 'Is there a system for transporter and customer billing?',
        answer:
          'Prosper VMS covers vehicle and transporter management, including customer and transporter portals and billing from invoice to payment. Ask us for a demo to see it.',
      },
    ],
  },

  '/solutions/rfid-gps-solutions': {
    summary:
      'Prosper RFID and GPS solutions give live location data on inventory, assets and containers without manual scanning. Fixed and handheld UHF RFID readers and GPS edge devices record every read with a time stamp and location, then send it to your ERP, WMS, YMS or TMS through a REST API.',
    faqs: [
      {
        question: 'How does RFID inventory tracking work?',
        answer:
          'Items carry RFID tags. Fixed readers at gates and doors, or handheld readers carried by staff, read the tags without line of sight and send each read, with a time stamp, to the software that updates stock and location.',
      },
      {
        question: 'When should I use RFID instead of barcodes?',
        answer:
          'RFID suits cases where scanning each item by hand is slow or error-prone, such as counting many items at once, tracking assets across sites or reading tags at a gate. Barcodes remain a good low-cost choice for simple one-by-one scanning, and many sites use both.',
      },
      {
        question: 'What is the difference between RFID and GPS tracking?',
        answer:
          'RFID identifies items when they pass a reader, so it works well inside buildings and at gates. GPS gives continuous outdoor position for vehicles, trailers and containers. Prosper combines both for full coverage.',
      },
      {
        question: 'Can RFID data go into our existing software?',
        answer:
          'Yes. Every read is pushed through a REST API into ERP, WMS, YMS or TMS systems.',
      },
    ],
  },

  '/solutions/asset-tracking': {
    summary:
      'Prosper Asset Tracking is a SaaS platform that uses fixed and handheld RFID readers to log where equipment and tools are and who has them. It replaces asset registers and spreadsheets, supports multiple sites, sends alerts and reports, and the RFID tags and readers are included with no upfront hardware cost.',
    faqs: [
      {
        question: 'What kinds of assets can be tracked?',
        answer:
          'Medical and hospital equipment, construction equipment, manufacturing tools and machinery, IT assets, rental equipment, fleet yard assets and equipment on campuses are common examples.',
      },
      {
        question: 'Is there an upfront hardware cost?',
        answer:
          'No. The platform is delivered as SaaS with RFID tags and readers included, and you pay monthly. Contact us for a quote based on your site and asset count.',
      },
      {
        question: 'How are check-in and check-out recorded?',
        answer:
          'RFID readers log check-in, check-out and location changes automatically, so staff do not need manual sign-out sheets.',
      },
      {
        question: 'Can I manage assets across several locations?',
        answer:
          'Yes. Multiple facilities are managed from a single dashboard, with alerts when assets move, go missing or need maintenance.',
      },
    ],
  },

  '/solutions/container-terminal-automation': {
    summary:
      'Prosper container terminal automation uses RFID, GPS and AI computer vision to give container freight stations (CFS), depots and terminals a live view of every container. It automates container inventory counts, tracks containers from gate to yard to vessel and flags delays and misplaced containers.',
    faqs: [
      {
        question: 'What is CFS automation?',
        answer:
          'CFS automation replaces manual container checks at a container freight station with automated gate capture, RFID and camera-based recognition, so receiving, inventory and dispatch are recorded without paperwork or manual counts.',
      },
      {
        question: 'How does the system count containers automatically?',
        answer:
          'It combines RFID reads with AI container vision, which reads container numbers from camera images, to keep a continuous, automated inventory.',
      },
      {
        question: 'Can it warn us about containers that are overdue or misplaced?',
        answer:
          'Yes. Exception and dwell alerts notify you about delayed, missing or misplaced containers.',
      },
      {
        question: 'Does it work with our existing yard and terminal systems?',
        answer:
          'Yes. It works alongside Prosper YMS and the Vision AI platforms and integrates with existing yard and terminal systems.',
      },
    ],
  },

  '/solutions/gate-yard-dock-vision-ai': {
    summary:
      'Prosper Gate, Yard and Dock Vision AI uses AI cameras and edge computing to read container and trailer numbers, licence plates and SCAC codes automatically, flag damage and log arrivals, departures and dock door activity. It combines camera, RFID and GPS data and integrates with YMS, WMS and TMS.',
    faqs: [
      {
        question: 'What can the cameras read automatically?',
        answer:
          'Container numbers, trailer numbers, licence plates and SCAC codes are read using optical character recognition (OCR).',
      },
      {
        question: 'Can it detect damage?',
        answer:
          'Yes. AI visual inspection flags damage and exceptions in real time so they can be reviewed.',
      },
      {
        question: 'Where does the AI run?',
        answer:
          'It runs on NVIDIA-accelerated edge hardware at your site, which keeps response times low.',
      },
      {
        question: 'Which Prosper products are part of this?',
        answer:
          'GateVision AI covers gate check-in, YardVision AI covers yard movement, DockVision AI covers dock doors and ContainerVision AI covers container yards and CFS. They can be used together or separately.',
      },
    ],
  },

  '/solutions/industrial-iot': {
    summary:
      'Prosper industrial IoT connects sensors, PLCs, cameras and legacy equipment into one secure data pipeline. Edge computing processes data on site for fast response, then syncs to the cloud or your systems. It supports Modbus, OPC UA, RTSP/ONVIF and MQTT, plus LoRaWAN sensor networks.',
    faqs: [
      {
        question: 'Do we have to replace our existing machines?',
        answer:
          'No. The platform supports protocols industrial sites already use, including Modbus TCP and RTU, OPC UA, RTSP and ONVIF and MQTT, so existing equipment can be connected.',
      },
      {
        question: 'What is edge computing and why does it matter?',
        answer:
          'Edge computing processes sensor and camera data at the site instead of sending everything to the cloud. It gives faster response and keeps working even when the connection is down.',
      },
      {
        question: 'What is LoRaWAN used for?',
        answer:
          'LoRaWAN is a long-range, low-power wireless network, useful for sensors spread across large facilities, such as temperature and condition monitoring.',
      },
      {
        question: 'How is device data secured?',
        answer:
          'The data pipeline uses X.509 certificates, TLS encryption and secure element hardware, and devices can be provisioned and updated over the air at scale.',
      },
    ],
  },

  '/solutions/ai-computer-vision': {
    summary:
      'Prosper AI and computer vision turns camera feeds into structured data using object detection, OCR and edge AI. Uses include reading container numbers, tracking pallets with ForkliftVision AI, inspecting equipment for damage, analysing video and recording attendance, running on NVIDIA-accelerated edge hardware.',
    faqs: [
      {
        question: 'What is ForkliftVision AI?',
        answer:
          'ForkliftVision AI mounts a camera and edge AI on a forklift to confirm pallet identity and location automatically, so operators do not stop to scan a barcode at every pick and drop.',
      },
      {
        question: 'What can computer vision automate in a warehouse or yard?',
        answer:
          'Common uses are reading container and trailer numbers, detecting vehicles, people and assets, inspecting for damage or defects, monitoring dock doors and tracking pallets.',
      },
      {
        question: 'Can you build a custom model for our operation?',
        answer:
          'Yes. We build object detection and tracking models tuned to your operation. See our AI software development services for custom projects.',
      },
      {
        question: 'Does the AI need a cloud connection?',
        answer:
          'Not for real-time work. Models run on edge hardware at your site and can send results to your systems or the cloud when needed.',
      },
    ],
  },

  '/solutions/workforce-management': {
    summary:
      'Prosper workforce management combines HRMS, payroll and video-based attendance. AI face recognition and multi-camera tracking record IN, OUT and AWAY time without badges or sign-in sheets, and video is processed on premise. Managers get live attendance and productivity dashboards.',
    faqs: [
      {
        question: 'How does video-based attendance work?',
        answer:
          'Cameras recognise employees by face and record when they come IN, go OUT or are AWAY, so attendance is logged automatically without badge swipes or manual entries.',
      },
      {
        question: 'Is video sent to the cloud?',
        answer:
          'No. Video is processed on premise, and no footage is sent to the cloud.',
      },
      {
        question: 'Does it include payroll?',
        answer:
          'Yes. The platform includes HRMS with employee records, payroll processing and compliance reporting.',
      },
      {
        question: 'Where is it used?',
        answer:
          'Offices, manufacturing plants, warehouses, educational institutions and healthcare facilities.',
      },
    ],
  },

  '/industries/cfs': {
    summary:
      'Prosper CFS automation helps container freight stations replace manual container checks. RFID and AI computer vision automate inventory counts and gate processing, so operators get accurate real-time stock, faster container turnaround and fewer demurrage surprises, and it integrates with existing yard and terminal systems.',
    faqs: [
      {
        question: 'What problems does CFS automation solve?',
        answer:
          'It removes manual container checks and paperwork, gives a live container inventory, speeds gate processing and alerts you to exceptions before they turn into demurrage costs.',
      },
      {
        question: 'How does ContainerVision AI help a CFS?',
        answer:
          'ContainerVision AI reads container numbers from cameras and combines them with RFID and GPS data to track containers through gate, yard and consolidation areas. See the ContainerVision AI page for a demo.',
      },
      {
        question: 'Is there a guide for the JNCH security requirements?',
        answer:
          'Yes. Our blog post on JNCH Public Notice 120/2026 explains what CFS operators under JNCH must put in place and the phase deadlines.',
      },
    ],
  },

  '/industries/ports-terminals': {
    summary:
      'Prosper port and terminal technology combines RFID, GPS and AI computer vision to automate container identification, gate processing and yard inventory. Cameras read container numbers and inspect for damage, while RFID and GPS give terminal operators a live view of every container and trailer on site.',
    faqs: [
      {
        question: 'What can be automated at a container terminal gate?',
        answer:
          'Container and trailer number reading, licence plate capture, arrival and departure logging and damage flagging can be automated with OCR cameras and AI.',
      },
      {
        question: 'Can it support reach stacker operations?',
        answer:
          'Yes. Vision-guided automation supports reach stacker positioning and container handling.',
      },
      {
        question: 'How do we see containers across the yard?',
        answer:
          'RFID and GPS tracking feed a live yard inventory and map, so you can see where each container and trailer is without manual spotter checks.',
      },
    ],
  },

  '/industries/logistics': {
    summary:
      'Prosper logistics technology connects warehouse, yard and fleet into one real-time picture using RFID, GPS and AI. It automates gate processing, live inventory counts and driver tracking so operators cut delays and labour, and give customers accurate shipment status.',
    faqs: [
      {
        question: 'What does real-time shipment visibility need?',
        answer:
          'It needs location and identity data from gates, yards, warehouses and vehicles. Prosper collects it with RFID, GPS and camera recognition and brings it to one dashboard.',
      },
      {
        question: 'Can we coordinate several sites?',
        answer:
          'Yes. The platform supports multi-site coordination with exception management across facilities.',
      },
      {
        question: 'Where should a logistics company start?',
        answer:
          'Most start with the area that loses the most time, often gate and yard processing or inventory counts. Read our guide on what to automate first, or book a short demo.',
      },
    ],
  },

  '/industries/warehousing': {
    summary:
      'Prosper warehousing technology combines RFID and barcode scanning with automated workflows to keep inventory accurate without manual cycle counts. It optimises put-away and picking, covers single sites or multi-warehouse networks and connects to your ERP and order management systems.',
    faqs: [
      {
        question: 'How can a warehouse stop doing manual cycle counts?',
        answer:
          'With RFID and barcode scanning tied to a warehouse management system, stock is updated as goods move, so counts stay accurate without stopping operations.',
      },
      {
        question: 'Can we also track forklifts and equipment?',
        answer:
          'Yes. Asset and equipment tracking is part of the offer, and ForkliftVision AI tracks pallets from the forklift itself.',
      },
      {
        question: 'Does it replace our ERP?',
        answer:
          'No. It connects to your existing ERP and order management systems.',
      },
    ],
  },

  '/industries/3pl': {
    summary:
      'Prosper 3PL solutions bring RFID-based warehouse and yard automation into one platform that scales across clients and sites. It keeps each client inventory separate, automates yard management and produces client-ready reports, with less manual labour for multi-tenant facilities.',
    faqs: [
      {
        question: 'Can inventory be kept separate for each client?',
        answer:
          'Yes. Multi-client inventory segregation keeps each customer stock distinct inside shared facilities.',
      },
      {
        question: 'Can we give clients their own reports?',
        answer:
          'Yes. Client-ready reporting is included, and customer and transporter portals are available through Prosper VMS.',
      },
      {
        question: 'Does it scale as we add sites or clients?',
        answer:
          'Yes. The platform is designed to scale across clients and sites without adding operational complexity.',
      },
    ],
  },

  '/industries/cold-chain': {
    summary:
      'Prosper cold chain solutions combine RFID and GPS tracking with automated reefer monitoring. Reefer Guard checks temperature, fuel and defrost status on arrival and departure and alerts you instantly to exceptions, giving an auditable record of each reefer unit and cold storage stock.',
    faqs: [
      {
        question: 'What does Reefer Guard check?',
        answer:
          'Temperature, fuel and defrost status of temperature-controlled containers and trailers, on arrival and departure, with instant alerts when something is out of range.',
      },
      {
        question: 'Does it help with compliance records?',
        answer:
          'Yes. It keeps an auditable, real-time record of every reefer unit condition and supports compliance-ready reporting.',
      },
      {
        question: 'Can it track stock inside cold storage?',
        answer:
          'Yes. Cold storage inventory tracking is part of the solution, using RFID and barcode scanning.',
      },
    ],
  },
}
