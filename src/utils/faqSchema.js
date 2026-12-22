// Builds the FAQPage structured data for a list of { question, answer } items, and
// merges it with a page's existing schema so the page keeps a single JSON-LD block.
export function faqPage(faqs) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  }
}

export function withFaqSchema(schema, faqs) {
  if (!faqs?.length) return schema
  const { '@context': context, ...node } = schema
  return { '@context': context ?? 'https://schema.org', '@graph': [node, faqPage(faqs)] }
}
