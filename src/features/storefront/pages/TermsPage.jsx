import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { LegalPolicyLayout } from '../components/legal/LegalPolicyLayout.jsx'
import {
  termsSectionAcceptance,
  termsSectionAccounts,
  termsSectionProducts,
  termsSectionHygiene,
} from './termsSections1.jsx'
import {
  termsSectionAllergy,
  termsSectionPricing,
  termsSectionLimitation,
  termsSectionContact,
} from './termsSections2.jsx'

export default function TermsPage() {
  useSeo({
    title: 'شروط الخدمة والاستخدام',
    description: 'شروط الخدمة والاستخدام الخاصة بمتجر ميلانو لمستحضرات التجميل الفاخرة - القواعد والأحكام المنظمة.',
    canonicalUrl: `${SITE_URL}/terms`,
  })

  const sections = [
    termsSectionAcceptance,
    termsSectionAccounts,
    termsSectionProducts,
    termsSectionHygiene,
    termsSectionAllergy,
    termsSectionPricing,
    termsSectionLimitation,
    termsSectionContact,
  ]

  return (
    <LegalPolicyLayout
      headerTitle="شروط الخدمة"
      tocAriaLabel="فهرس شروط الخدمة"
      sections={sections}
    />
  )
}
