import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

export default function FAQAccordion({ items }) {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => {
        const isOpen = openIndex === i
        return (
          <div
            key={item.question}
            className="rounded-lg border border-ink-300 bg-white overflow-hidden transition-colors hover:border-gold/50"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-semibold text-ink-900">{item.question}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-primary transition-transform duration-300 ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {/* Every answer stays in the page (just collapsed) so search engines and AI
                crawlers that read the saved HTML can quote all of them, not only the open one. */}
            <motion.div
              initial={false}
              animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
              aria-hidden={!isOpen}
              style={{ visibility: isOpen ? 'visible' : 'hidden' }}
            >
              <p className="px-5 pb-4 text-sm text-ink-600">{item.answer}</p>
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}
