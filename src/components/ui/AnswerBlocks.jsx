import SectionHeading from './SectionHeading'
import FAQAccordion from './FAQAccordion'
import Reveal from '../motion/Reveal'

// Short direct answer shown near the top of a page ("what is this and what does it do").
export function AnswerSummary({ children }) {
  if (!children) return null
  return (
    <section className="max-w-4xl mx-auto px-6 pt-12">
      <Reveal>
        <p className="rounded-xl border-l-4 border-gold-dark bg-white/70 px-5 py-4 text-lg font-medium text-primary shadow-sm">
          {children}
        </p>
      </Reveal>
    </section>
  )
}

export function FAQBlock({ title, faqs }) {
  if (!faqs?.length) return null
  return (
    <section id="faqs" className="max-w-3xl mx-auto px-6 py-16 scroll-mt-36">
      <SectionHeading eyebrow="FAQs" title={title} />
      <div className="mt-8">
        <FAQAccordion items={faqs} />
      </div>
    </section>
  )
}
