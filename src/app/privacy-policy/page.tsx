'use client';

import { motion } from 'framer-motion';
import { Shield, Lock, Eye, FileText, Mail, Calendar } from 'lucide-react';
import { Header, Footer } from '../components';
import { fadeInUp, smoothTransition } from '@/lib/animations';

export default function PrivacyPolicyPage() {
  const sections = [
    {
      id: 'introduction',
      title: 'Introduction',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            At WordScopeAI, we are committed to protecting your privacy and ensuring the security of your personal information. 
            This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our 
            service, including our website, mobile applications, and related services (collectively, the &quot;Service&quot;).
          </p>
          <p className="text-muted-foreground leading-relaxed">
            By using WordScopeAI, you agree to the collection and use of information in accordance with this policy. 
            If you do not agree with our policies and practices, please do not use our Service.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Last Updated:</strong> January 15, 2024
          </p>
        </div>
      )
    },
    {
      id: 'information-collection',
      title: 'Information We Collect',
      icon: Eye,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Personal Information</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              We collect information that you provide directly to us, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Account registration information (email address, name)</li>
              <li>Authentication credentials (managed securely through third-party providers)</li>
              <li>Profile information and preferences</li>
              <li>Communication data when you contact our support team</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Usage Data</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              We automatically collect certain information when you use our Service:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Device information (type, operating system, browser)</li>
              <li>IP address and location data (general geographic area)</li>
              <li>Usage patterns and interaction data</li>
              <li>Error logs and performance metrics</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Content Data</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              To provide our Service, we collect and store:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Books and documents you upload</li>
              <li>Words you save to your notebook</li>
              <li>Search queries and lookup history</li>
              <li>Quiz results and learning progress</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'how-we-use',
      title: 'How We Use Your Information',
      icon: Lock,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We use the collected information for various purposes:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li><strong className="text-foreground">Service Provision:</strong> To provide, maintain, and improve our Service, including word lookups, translations, and learning features</li>
            <li><strong className="text-foreground">Account Management:</strong> To create and manage your account, authenticate users, and process transactions</li>
            <li><strong className="text-foreground">Personalization:</strong> To customize your experience and provide relevant content and recommendations</li>
            <li><strong className="text-foreground">Communication:</strong> To send you updates, respond to inquiries, and provide customer support</li>
            <li><strong className="text-foreground">Analytics:</strong> To analyze usage patterns, improve our Service, and develop new features</li>
            <li><strong className="text-foreground">Security:</strong> To detect, prevent, and address technical issues, fraud, and security threats</li>
            <li><strong className="text-foreground">Legal Compliance:</strong> To comply with legal obligations and enforce our terms of service</li>
          </ul>
        </div>
      )
    },
    {
      id: 'data-sharing',
      title: 'Data Sharing and Disclosure',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:
          </p>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Service Providers</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              We may share information with trusted third-party service providers who assist us in operating our Service, including:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Cloud storage and hosting services</li>
              <li>Translation and language processing services</li>
              <li>Analytics and monitoring tools</li>
              <li>Payment processors (if applicable)</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-3">
              These providers are contractually obligated to protect your information and use it only for the purposes we specify.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Legal Requirements</h3>
            <p className="text-muted-foreground leading-relaxed">
              We may disclose your information if required by law, court order, or governmental authority, or to protect our rights, property, or safety, or that of our users or others.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Business Transfers</h3>
            <p className="text-muted-foreground leading-relaxed">
              In the event of a merger, acquisition, or sale of assets, your information may be transferred to the acquiring entity, subject to the same privacy protections.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'data-security',
      title: 'Data Security',
      icon: Lock,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We implement industry-standard security measures to protect your personal information:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li><strong className="text-foreground">Encryption:</strong> Data is encrypted in transit using TLS/SSL and at rest using AES-256 encryption</li>
            <li><strong className="text-foreground">Access Controls:</strong> Strict access controls and authentication mechanisms limit who can access your data</li>
            <li><strong className="text-foreground">Regular Audits:</strong> We conduct regular security audits and vulnerability assessments</li>
            <li><strong className="text-foreground">Secure Infrastructure:</strong> Our servers are hosted on secure, compliant cloud infrastructure</li>
            <li><strong className="text-foreground">Employee Training:</strong> Our team is trained on data protection and privacy best practices</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            However, no method of transmission over the Internet or electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your information, we cannot guarantee absolute security.
          </p>
        </div>
      )
    },
    {
      id: 'your-rights',
      title: 'Your Rights and Choices',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            Depending on your location, you may have certain rights regarding your personal information:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li><strong className="text-foreground">Access:</strong> Request access to your personal information and receive a copy</li>
            <li><strong className="text-foreground">Correction:</strong> Request correction of inaccurate or incomplete information</li>
            <li><strong className="text-foreground">Deletion:</strong> Request deletion of your personal information (subject to legal retention requirements)</li>
            <li><strong className="text-foreground">Portability:</strong> Request transfer of your data in a machine-readable format</li>
            <li><strong className="text-foreground">Objection:</strong> Object to processing of your information for certain purposes</li>
            <li><strong className="text-foreground">Restriction:</strong> Request restriction of processing in certain circumstances</li>
            <li><strong className="text-foreground">Withdraw Consent:</strong> Withdraw consent where processing is based on consent</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            To exercise these rights, please contact us at <a href="mailto:privacy@wordscope.ai" className="text-primary hover:underline">privacy@wordscope.ai</a>. 
            We will respond to your request within 30 days.
          </p>
        </div>
      )
    },
    {
      id: 'data-retention',
      title: 'Data Retention',
      icon: Calendar,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We retain your personal information only for as long as necessary to fulfill the purposes outlined in this Privacy Policy, unless a longer retention period is required or permitted by law.
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li><strong className="text-foreground">Account Data:</strong> Retained while your account is active and for 30 days after deletion</li>
            <li><strong className="text-foreground">Usage Data:</strong> Retained for up to 2 years for analytics and service improvement</li>
            <li><strong className="text-foreground">Content Data:</strong> Retained while your account is active; deleted within 30 days of account deletion</li>
            <li><strong className="text-foreground">Legal Records:</strong> May be retained longer if required by law or for legal proceedings</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            When data is no longer needed, we securely delete or anonymize it in accordance with our data retention policies.
          </p>
        </div>
      )
    },
    {
      id: 'cookies',
      title: 'Cookies and Tracking Technologies',
      icon: Eye,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We use cookies and similar tracking technologies to track activity on our Service and store certain information. 
            Cookies are small data files stored on your device.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            We use both session cookies (which expire when you close your browser) and persistent cookies (which remain until deleted or expired) for:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Authentication and session management</li>
            <li>Preference storage and personalization</li>
            <li>Analytics and performance monitoring</li>
            <li>Security and fraud prevention</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            You can control cookies through your browser settings. However, disabling cookies may limit your ability to use certain features of our Service. 
            For more information, please see our <a href="/cookie-policy" className="text-primary hover:underline">Cookie Policy</a>.
          </p>
        </div>
      )
    },
    {
      id: 'children',
      title: "Children's Privacy",
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            Our Service is not intended for children under the age of 13 (or the applicable age of consent in your jurisdiction). 
            We do not knowingly collect personal information from children under 13.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately. 
            If we become aware that we have collected personal information from a child under 13, we will take steps to delete such information promptly.
          </p>
        </div>
      )
    },
    {
      id: 'international',
      title: 'International Data Transfers',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            Your information may be transferred to and processed in countries other than your country of residence. 
            These countries may have data protection laws that differ from those in your country.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            We ensure that appropriate safeguards are in place for international transfers, including:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Standard contractual clauses approved by relevant data protection authorities</li>
            <li>Compliance with GDPR and other applicable data protection regulations</li>
            <li>Regular security assessments of our data processing partners</li>
          </ul>
        </div>
      )
    },
    {
      id: 'changes',
      title: 'Changes to This Privacy Policy',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We may update this Privacy Policy from time to time to reflect changes in our practices or for other operational, legal, or regulatory reasons.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            We will notify you of any material changes by:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Posting the new Privacy Policy on this page</li>
            <li>Updating the &quot;Last Updated&quot; date at the top of this policy</li>
            <li>Sending you an email notification (for significant changes)</li>
            <li>Displaying a prominent notice on our Service</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            Your continued use of our Service after any changes constitutes acceptance of the updated Privacy Policy.
          </p>
        </div>
      )
    },
    {
      id: 'contact',
      title: 'Contact Us',
      icon: Mail,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:
          </p>
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <p className="text-foreground font-semibold">WordScopeAI Privacy Team</p>
            <p className="text-muted-foreground">
              Email: <a href="mailto:privacy@wordscope.ai" className="text-primary hover:underline">privacy@wordscope.ai</a>
            </p>
            <p className="text-muted-foreground">
              General Inquiries: <a href="mailto:hello@wordscope.ai" className="text-primary hover:underline">hello@wordscope.ai</a>
            </p>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            For EU residents, you also have the right to lodge a complaint with your local data protection authority if you believe we have not addressed your concerns adequately.
          </p>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={smoothTransition}
          className="text-center mb-12 md:mb-16"
        >
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Your privacy is important to us. This policy explains how we collect, use, and protect your personal information.
          </p>
        </motion.div>

        {/* Content Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <motion.section
              key={section.id}
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ ...smoothTransition, delay: index * 0.1 }}
              className="bg-card rounded-2xl p-6 md:p-8 border border-border"
            >
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <section.icon className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  {section.title}
                </h2>
              </div>
              <div className="prose prose-sm md:prose-base max-w-none">
                {section.content}
              </div>
            </motion.section>
          ))}
        </div>

        {/* Last Updated Notice */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.5 }}
          className="mt-12 text-center text-sm text-muted-foreground"
        >
          <p>This Privacy Policy was last updated on January 15, 2024.</p>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

