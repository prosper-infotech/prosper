import IconCardOverviewTemplate from '../components/templates/IconCardOverviewTemplate'
import { NAV } from '../data/navigation'
import { SERVICE_ICONS } from '../data/serviceIcons'
import { SERVICE_ANSWERS } from '../data/serviceAnswers'

const services = NAV.find((item) => item.label === 'Services').children

export default function ServicesOverview() {
  return (
    <IconCardOverviewTemplate
      title="Services"
      h1="RFID, IoT & AI Software Development Services"
      heading="Development, implementation, and support across our full solution stack"
      items={services}
      answers={SERVICE_ANSWERS['/services']}
      icons={SERVICE_ICONS}
      ctaTitle="Have a question about our Services?"
      ctaDescription="Talk to our team about the right fit for your operation."
      seoTitle="RFID, IoT & AI Software Development Services | Prosper Infotech"
      seoDescription="Development, implementation, and support services across software, RFID, IoT, and AS400 — explore what Prosper Infotech offers."
    />
  )
}
