import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { LegalPolicyLayout } from '../components/legal/LegalPolicyLayout.jsx'
import {
  privacySectionIntro,
  privacySectionCollection,
  privacySectionSecurity,
  privacySectionCookies,
} from './privacyPolicySections1.jsx'
import {
  privacySectionSharing,
  privacySectionRights,
  privacySectionChanges,
  privacySectionContact,
} from './privacyPolicySections2.jsx'

export default function PrivacyPolicyPage() {
  useSeo({
    title: 'سياسة الخصوصية',
    description: 'سياسة الخصوصية لمتجر ميلانو لمستحضرات التجميل الفاخرة - التزامنا بحماية سرية وسلامة بياناتك.',
    canonicalUrl: `${SITE_URL}/privacy-policy`,
  })

  const sections = [
    privacySectionIntro,
    privacySectionCollection,
    privacySectionSecurity,
    privacySectionCookies,
    privacySectionSharing,
    privacySectionRights,
    privacySectionChanges,
    privacySectionContact,
  ]

  return (
    <LegalPolicyLayout
      headerTitle="سياسة الخصوصية"
      tocAriaLabel="فهرس سياسة الخصوصية"
      sections={sections}
    />
  )
}
