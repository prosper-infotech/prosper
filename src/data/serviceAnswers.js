// Answer-first content for the Services pages and the IBM i / AS400 page (same idea as
// solutionAnswers.js and productAnswers.js). `summary` is a short, direct description shown at
// the top of the page; `faqs` become the on-page FAQ and the FAQPage structured data.
// Every statement comes from the service pages themselves. No prices, timelines or customer
// numbers are promised here, because the site does not publish them.
export const SERVICE_ANSWERS = {
  '/services': {
    summary:
      'Prosper Infotech offers AI software development, RFID services, industrial IoT services and technology resource outsourcing, covering consulting, development, implementation, integration and support. The same team also builds the products on this site, so services connect to real logistics deployments.',
    faqs: [
      {
        question: 'What services does Prosper Infotech provide?',
        answer:
          'AI software development (machine learning, computer vision and OCR, automation, analytics, integration, edge AI and custom logistics software), RFID services (consulting, implementation, integration and support), industrial IoT services, technology resource outsourcing, and IBM i (AS400) services.',
      },
      {
        question: 'Do you only work on your own products?',
        answer:
          'No. We also build custom software, integrate AI, IoT, RFID, GPS or OCR into existing platforms, and provide engineers who work inside your own architecture and repositories.',
      },
      {
        question: 'How do I get a quote for a service?',
        answer:
          'Contact us through the contact form or by phone or WhatsApp with a short description of your operation and what you want to achieve. We start with a requirement discussion and then propose an approach.',
      },
    ],
  },

  '/services/ai-software-development': {
    summary:
      'Prosper Infotech builds AI software for logistics and supply chain operations: machine learning, computer vision and OCR, automation, analytics and predictive intelligence, integration with enterprise systems, edge AI and custom logistics software. It covers yards, warehouses, container terminals, fleets and manufacturing.',
    faqs: [
      {
        question: 'What AI development services does Prosper Infotech offer?',
        answer:
          'Seven areas: AI and machine learning development, computer vision and OCR, AI automation development, AI analytics and predictive intelligence, AI integration and enterprise APIs, edge AI and IoT software, and custom logistics AI software.',
      },
      {
        question: 'Is the AI built for logistics or is it generic?',
        answer:
          'It is built around logistics workflows such as gate, yard, dock, warehouse and container terminal operations, and trained or tuned on operational data.',
      },
      {
        question: 'Can the AI connect to our existing systems?',
        answer:
          'Yes. We connect AI, RFID, GPS, OCR, IoT and edge systems with YMS, WMS, TMS, ERP, AS400, SAP, cloud platforms and customer applications.',
      },
      {
        question: 'Can I see examples of what you have built?',
        answer:
          'Our own products are examples: GateVision AI, YardVision AI, DockVision AI, ForkliftVision AI and ContainerVision AI. See the Videos page for demos.',
      },
    ],
  },

  '/services/ai-software-development/ai-machine-learning-development': {
    summary:
      'Prosper Infotech develops machine learning solutions for logistics: classification, forecasting, anomaly detection, pattern recognition, optimisation models and recommendation engines, plus AI decision engines that score confidence and prioritise tasks. Typical uses are predicting trailer dwell time, dock congestion and inventory shortages.',
    faqs: [
      {
        question: 'What kinds of machine learning models do you build?',
        answer:
          'Classification, forecasting, anomaly detection, pattern recognition, optimisation models and recommendation engines.',
      },
      {
        question: 'What can machine learning predict in a logistics operation?',
        answer:
          'Examples are trailer dwell time, dock congestion, warehouse workload, inventory shortages, operational anomalies and equipment maintenance needs.',
      },
      {
        question: 'What technologies do you use?',
        answer:
          'Python, TensorFlow, PyTorch, scikit-learn, OpenCV, NVIDIA and TensorRT, with PostgreSQL, Azure or AWS and REST APIs for delivery.',
      },
    ],
  },

  '/services/ai-software-development/ai-computer-vision-ocr': {
    summary:
      'Prosper Infotech develops computer vision and OCR that identify trailers, containers, vehicles, pallets, equipment, people, licence plates and documents. It combines cameras, edge AI, OCR, GPS, RFID and enterprise integrations to automate gate, yard, dock and forklift operations.',
    faqs: [
      {
        question: 'What can your computer vision and OCR read?',
        answer:
          'Container numbers, trailer numbers, licence plates and SCAC codes, plus detection of trucks, trailers, containers, pallets and people, and video analytics such as zone monitoring and entry and exit detection.',
      },
      {
        question: 'Which of your products use this technology?',
        answer:
          'GateVision AI, DockVision AI, ForkliftVision AI and ContainerVision AI.',
      },
      {
        question: 'Can you build a custom vision model for our site?',
        answer:
          'Yes. Custom object detection, OCR and analytics are developed around your cameras, workflows and systems.',
      },
    ],
  },

  '/services/ai-software-development/ai-automation-development': {
    summary:
      'Prosper Infotech develops AI automation platforms that detect operational events, make decisions, create tasks, update enterprise systems and trigger workflows automatically. They cover gate, yard, warehouse, dock and container terminal operations and connect to YMS, WMS, TMS, ERP, SAP and AS400 systems.',
    faqs: [
      {
        question: 'What does AI automation mean in a logistics operation?',
        answer:
          'Instead of only showing a dashboard, the system acts on events: it creates tasks, updates enterprise systems and triggers workflows when something happens at the gate, yard, dock or warehouse.',
      },
      {
        question: 'Which operations can be automated?',
        answer:
          'Gate operations, yard operations, warehouse operations, dock operations and container terminal operations.',
      },
      {
        question: 'Which systems can the automation update?',
        answer:
          'YMS, WMS, TMS, ERP, SAP and AS400 or IBM i, using REST APIs, MQTT and WebSockets.',
      },
    ],
  },

  '/services/ai-software-development/ai-analytics-predictive-intelligence': {
    summary:
      'Prosper Infotech builds AI analytics for logistics that turn data from yards, warehouses, fleets, docks, cameras, RFID, GPS and sensors into answers: what happened, why, what is happening now and what is likely next. It includes real-time dashboards, predictive analytics and operational intelligence.',
    faqs: [
      {
        question: 'What is the difference between real-time and predictive analytics?',
        answer:
          'Real-time analytics shows what is happening now. Predictive analytics estimates what is likely to happen next, for example dock delays or dwell time thresholds.',
      },
      {
        question: 'What data can it use?',
        answer:
          'Data from yards, warehouses, fleets, containers, docks, cameras, RFID systems, GPS devices, IoT sensors and enterprise systems.',
      },
      {
        question: 'What are example recommendations?',
        answer:
          'Predict dock delays, recommend alternate dock assignments, alert on dwell thresholds and optimise yard move priority.',
      },
    ],
  },

  '/services/ai-software-development/ai-integration-enterprise-apis': {
    summary:
      'Prosper Infotech connects AI, RFID, GPS, OCR, IoT and edge systems with existing YMS, WMS, TMS, ERP, AS400, SAP, cloud and customer applications through APIs, so AI results become part of daily workflows instead of a separate tool.',
    faqs: [
      {
        question: 'Why does AI need enterprise integration?',
        answer:
          'AI creates value only when its results reach the systems people already use. Integration passes events and recognitions into your YMS, WMS, TMS or ERP so work updates automatically.',
      },
      {
        question: 'Which enterprise systems can you integrate with?',
        answer:
          'YMS, WMS, TMS, ERP, AS400 or IBM i, SAP, cloud platforms and customer applications.',
      },
      {
        question: 'Do we have to replace anything?',
        answer:
          'No. Integration connects to your existing systems.',
      },
    ],
  },

  '/services/ai-software-development/edge-ai-iot-software-development': {
    summary:
      'Prosper Infotech develops edge AI and industrial IoT software that processes camera, RFID, GPS, PLC, sensor and machine data at the operational edge. This gives low-latency decisions, less cloud dependence, resilient operation and secure local processing, using the Prosper AI EdgeBox and EdgeBox gateway.',
    faqs: [
      {
        question: 'What is edge AI?',
        answer:
          'Edge AI runs AI models on a device at your site instead of in the cloud, so decisions are fast and still work when connectivity is poor.',
      },
      {
        question: 'What is the Prosper AI EdgeBox?',
        answer:
          'A compact industrial edge computer for computer vision at the yard or dock, built on NVIDIA Jetson Orin NX. Specifications are on the hardware page.',
      },
      {
        question: 'What data can the edge software handle?',
        answer:
          'Camera, RFID, GPS, PLC, sensor and machine data, with connectivity such as LoRaWAN, MQTT and industrial protocols.',
      },
    ],
  },

  '/services/ai-software-development/custom-logistics-ai-software': {
    summary:
      'Prosper Infotech designs custom logistics software that combines AI, machine learning, computer vision, OCR, RFID, GPS, IoT, cloud and enterprise integration to solve a specific operational problem. Delivery covers architecture, UX and UI, APIs, edge processing, cloud deployment, integration and production support.',
    faqs: [
      {
        question: 'When should we build custom logistics software?',
        answer:
          'When your yard, warehouse, fleet, terminal or supply chain works differently from standard products, or when you need AI, IoT, RFID, GPS or OCR added to an existing platform.',
      },
      {
        question: 'What does a custom project include?',
        answer:
          'Custom architecture, UX and UI, APIs, edge processing, cloud deployment, enterprise integration and production support.',
      },
      {
        question: 'Can you extend our team instead of building for us?',
        answer:
          'Yes. See Technology Resource Outsourcing for dedicated engineers, product pods and managed support.',
      },
    ],
  },

  '/services/rfid-services': {
    summary:
      'Prosper Infotech provides RFID services from start to finish: consulting to choose the right tags, readers and frequency before you buy, implementation including installation and antenna tuning, integration of tag reads into your ERP or WMS through APIs, and ongoing support after go-live.',
    faqs: [
      {
        question: 'What RFID services does Prosper Infotech offer?',
        answer:
          'RFID consulting, RFID implementation, RFID integration and RFID support.',
      },
      {
        question: 'What happens during RFID consulting?',
        answer:
          'We evaluate your operation, such as warehouse layout, asset types and read range needs, and recommend the right tags, readers and frequency bands before you invest in hardware.',
      },
      {
        question: 'Do you handle installation and training?',
        answer:
          'Yes. Implementation covers installing fixed and handheld readers, configuring middleware, tuning antenna placement, staff training and a phased go-live.',
      },
      {
        question: 'How does RFID data reach our systems?',
        answer:
          'We integrate tag reads into your ERP, WMS or custom platforms through APIs and middleware, so inventory counts, asset locations and gate events update automatically.',
      },
    ],
  },

  '/services/industrial-iot-services': {
    summary:
      'Prosper Infotech provides industrial IoT services: custom IoT firmware and software, LoRaWAN network design, integration of sensors, PLCs and cameras using protocols such as Modbus, OPC UA and MQTT, edge AI, and secure connectivity to AWS, Azure or your own cloud.',
    faqs: [
      {
        question: 'What industrial IoT services does Prosper Infotech offer?',
        answer:
          'IoT solution development, LoRaWAN networks, device and camera integration, edge AI and cloud connectivity.',
      },
      {
        question: 'Do we need to replace our existing equipment?',
        answer:
          'No. We integrate sensors, PLCs, meters and cameras you already have, using the protocols they speak, such as Modbus, OPC UA and MQTT.',
      },
      {
        question: 'When is LoRaWAN the right choice?',
        answer:
          'In facilities where Wi-Fi and cellular do not reach. LoRaWAN gives long range and long battery life for monitoring equipment, tanks and remote assets.',
      },
      {
        question: 'Which clouds can the data go to?',
        answer:
          'AWS, Azure or your own infrastructure.',
      },
    ],
  },

  '/services/technology-outsourcing': {
    summary:
      'Prosper Infotech provides engineers and engineering teams for AI, machine learning, computer vision, RFID, GPS and RTK, industrial IoT, edge AI and logistics software such as WMS and YMS. Engagement models run from a single specialist to a product pod to a full delivery stream, inside your own architecture.',
    faqs: [
      {
        question: 'What engagement models are available?',
        answer:
          'Individual engineers who extend your team, dedicated engineering pods, project-based development where Prosper owns delivery against an agreed scope, and managed support teams.',
      },
      {
        question: 'What skills can I get?',
        answer:
          'AI and machine learning, computer vision and OCR, industrial IoT, RFID, GPS and RTK telematics, edge AI and embedded systems, and logistics software engineering such as YMS, WMS, dock and fleet systems.',
      },
      {
        question: 'Do we meet the engineers before they start?',
        answer:
          'Yes. The process includes a technical evaluation where you meet and evaluate the proposed engineers, followed by onboarding into your tools, repositories and workflow.',
      },
      {
        question: 'Who owns the work?',
        answer:
          'Prosper works inside your architecture, on your product and platform. See the page for how engagements are structured.',
      },
    ],
  },

  '/ibm-i-as400': {
    summary:
      'Prosper Infotech provides IBM i (AS400) services: application development and support in RPG, RPGLE, COBOL and CL on DB2, system administration, integration and modernisation with REST APIs and web services, migration to newer Power Systems or the cloud, and 24x7 monitoring and remote support.',
    faqs: [
      {
        question: 'What is the difference between AS400 and IBM i?',
        answer:
          'IBM i is the current name of the platform that was known as AS400. Many companies still call their systems AS400.',
      },
      {
        question: 'What IBM i services does Prosper Infotech provide?',
        answer:
          'Application development and support, system administration and maintenance, integration and modernisation, migration, and 24x7 monitoring and remote support.',
      },
      {
        question: 'Which technologies do you support?',
        answer:
          'RPG and RPGLE, COBOL, CL programming, DB2 database and SQL on IBM i.',
      },
      {
        question: 'Can you modernise our green-screen application without replacing it?',
        answer:
          'Yes. Services include green-screen modernisation, web-based user interfaces, API enablement and integration with Microsoft 365, AWS, SAP and other enterprise applications.',
      },
    ],
  },
}
