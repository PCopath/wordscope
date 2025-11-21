'use client';

import { motion } from 'framer-motion';
import { FileText, Scale, AlertTriangle, Shield, Users, Ban } from 'lucide-react';
import { Header, Footer } from '../components';
import { fadeInUp, smoothTransition } from '@/lib/animations';

export default function TermsOfServicePage() {
  const sections = [
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            By accessing and using WordScopeAI (&quot;the Service&quot;), you accept and agree to be bound by the terms and provision of this agreement. 
            If you do not agree to abide by the above, please do not use this service.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            These Terms of Service (&quot;Terms&quot;) govern your access to and use of WordScopeAI, including our website, mobile applications, 
            and related services. By using our Service, you agree to these Terms. If you disagree with any part of these Terms, 
            then you may not access the Service.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Last Updated:</strong> January 15, 2024
          </p>
        </div>
      )
    },
    {
      id: 'definitions',
      title: 'Definitions',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li><strong className="text-foreground">&quot;Service&quot;</strong> refers to WordScopeAI, including all features, functionality, and content</li>
            <li><strong className="text-foreground">&quot;User&quot;</strong> or <strong className="text-foreground">&quot;You&quot;</strong> refers to any individual or entity accessing or using the Service</li>
            <li><strong className="text-foreground">&quot;Content&quot;</strong> refers to all text, graphics, images, software, and other materials available through the Service</li>
            <li><strong className="text-foreground">&quot;User Content&quot;</strong> refers to books, documents, words, and other materials uploaded or created by you</li>
            <li><strong className="text-foreground">&quot;We&quot;</strong>, <strong className="text-foreground">&quot;Us&quot;</strong>, or <strong className="text-foreground">&quot;Our&quot;</strong> refers to WordScopeAI and its operators</li>
          </ul>
        </div>
      )
    },
    {
      id: 'eligibility',
      title: 'Eligibility and Account Registration',
      icon: Users,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            To use certain features of the Service, you must register for an account. When you register, you agree to:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Provide accurate, current, and complete information</li>
            <li>Maintain and promptly update your account information</li>
            <li>Maintain the security of your password and identification</li>
            <li>Accept all responsibility for activities that occur under your account</li>
            <li>Notify us immediately of any unauthorized use of your account</li>
            <li>Be at least 13 years of age (or the age of majority in your jurisdiction)</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. 
            We are not liable for any loss or damage arising from your failure to comply with this obligation.
          </p>
        </div>
      )
    },
    {
      id: 'use-of-service',
      title: 'Use of the Service',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Permitted Use</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              You may use the Service for lawful purposes only and in accordance with these Terms. You agree to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Use the Service for personal, non-commercial educational purposes</li>
              <li>Comply with all applicable laws and regulations</li>
              <li>Respect intellectual property rights</li>
              <li>Not interfere with or disrupt the Service or servers</li>
              <li>Not attempt to gain unauthorized access to any part of the Service</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Prohibited Activities</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              You agree not to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>Upload, post, or transmit any content that is illegal, harmful, or violates any rights</li>
              <li>Upload copyrighted material without authorization</li>
              <li>Use the Service to violate any laws or regulations</li>
              <li>Attempt to reverse engineer, decompile, or disassemble the Service</li>
              <li>Use automated systems (bots, scrapers) to access the Service without permission</li>
              <li>Impersonate any person or entity or misrepresent your affiliation</li>
              <li>Transmit viruses, malware, or other harmful code</li>
              <li>Interfere with or disrupt the integrity or performance of the Service</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'user-content',
      title: 'User Content and Intellectual Property',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Your Content</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              You retain ownership of any User Content you upload to the Service. By uploading User Content, you grant us:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>A worldwide, non-exclusive, royalty-free license to use, store, and process your User Content to provide the Service</li>
              <li>The right to use your User Content for service improvement and analytics (in anonymized form)</li>
              <li>Permission to display your User Content as necessary to provide the Service</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed mt-3">
              You are solely responsible for ensuring you have the right to upload and use any User Content, including obtaining necessary permissions for copyrighted materials.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Our Intellectual Property</h3>
            <p className="text-muted-foreground leading-relaxed mb-3">
              The Service and its original content, features, and functionality are owned by WordScopeAI and are protected by international copyright, 
              trademark, patent, trade secret, and other intellectual property laws.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              You may not copy, modify, distribute, sell, or lease any part of our Service or included software, nor may you reverse engineer or attempt 
              to extract the source code of that software, unless laws prohibit those restrictions or you have our written permission.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'service-availability',
      title: 'Service Availability and Modifications',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We strive to provide a reliable Service but do not guarantee that the Service will be available at all times or free from errors, 
            interruptions, or security issues. We reserve the right to:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Modify, suspend, or discontinue any part of the Service at any time</li>
            <li>Perform maintenance that may temporarily interrupt service</li>
            <li>Update features, functionality, or content without prior notice</li>
            <li>Limit access to certain features based on your subscription tier</li>
            <li>Remove or refuse to process any User Content that violates these Terms</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            We are not liable for any loss or damage resulting from service interruptions, modifications, or discontinuation.
          </p>
        </div>
      )
    },
    {
      id: 'disclaimers',
      title: 'Disclaimers and Limitations',
      icon: AlertTriangle,
      content: (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Service Disclaimer</h3>
            <p className="text-muted-foreground leading-relaxed">
              THE SERVICE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot; WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING, 
              BUT NOT LIMITED TO, IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.
            </p>
            <p className="text-muted-foreground leading-relaxed mt-3">
              We do not warrant that:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>The Service will meet your specific requirements</li>
              <li>The Service will be uninterrupted, timely, secure, or error-free</li>
              <li>Results obtained from the Service will be accurate or reliable</li>
              <li>Defects or errors will be corrected</li>
            </ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Translation and Definition Accuracy</h3>
            <p className="text-muted-foreground leading-relaxed">
              While we strive for accuracy, translations, definitions, and other content provided by the Service are generated using AI and automated systems. 
              We do not guarantee the accuracy, completeness, or reliability of translations or definitions. For critical translations or legal documents, 
              please consult professional translation services.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Limitation of Liability</h3>
            <p className="text-muted-foreground leading-relaxed">
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL WORDSCPEAI, ITS AFFILIATES, OR THEIR RESPECTIVE OFFICERS, DIRECTORS, 
              EMPLOYEES, OR AGENTS BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, 
              LOSS OF PROFITS, DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM YOUR USE OF THE SERVICE.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'termination',
      title: 'Termination',
      icon: Ban,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, for any reason, 
            including if you breach these Terms.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Upon termination:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Your right to use the Service will immediately cease</li>
            <li>We may delete your account and all associated data</li>
            <li>You remain responsible for all activities that occurred before termination</li>
            <li>Provisions that by their nature should survive termination will remain in effect</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            You may terminate your account at any time by contacting us or using the account deletion feature in your settings.
          </p>
        </div>
      )
    },
    {
      id: 'indemnification',
      title: 'Indemnification',
      icon: Shield,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            You agree to defend, indemnify, and hold harmless WordScopeAI, its affiliates, and their respective officers, directors, employees, 
            and agents from and against any claims, liabilities, damages, losses, and expenses, including without limitation reasonable legal 
            and accounting fees, arising out of or in any way connected with:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Your access to or use of the Service</li>
            <li>Your violation of these Terms</li>
            <li>Your violation of any third-party right, including intellectual property or privacy rights</li>
            <li>Your User Content</li>
            <li>Any activity related to your account</li>
          </ul>
        </div>
      )
    },
    {
      id: 'governing-law',
      title: 'Governing Law and Dispute Resolution',
      icon: Scale,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which WordScopeAI operates, 
            without regard to its conflict of law provisions.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Any disputes arising out of or relating to these Terms or the Service shall be resolved through:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Good faith negotiations between the parties</li>
            <li>Mediation, if negotiations fail</li>
            <li>Binding arbitration in accordance with applicable arbitration rules</li>
            <li>Court proceedings only as a last resort, in the appropriate jurisdiction</li>
          </ul>
        </div>
      )
    },
    {
      id: 'changes',
      title: 'Changes to Terms',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            We reserve the right to modify or replace these Terms at any time at our sole discretion. If a revision is material, 
            we will provide at least 30 days&apos; notice prior to any new terms taking effect.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            What constitutes a material change will be determined at our sole discretion. We will notify you of changes by:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
            <li>Posting the new Terms on this page</li>
            <li>Updating the &quot;Last Updated&quot; date</li>
            <li>Sending you an email notification (for significant changes)</li>
            <li>Displaying a prominent notice on the Service</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed">
            Your continued use of the Service after any changes constitutes acceptance of the new Terms. If you do not agree to the new Terms, 
            you must stop using the Service and may delete your account.
          </p>
        </div>
      )
    },
    {
      id: 'contact',
      title: 'Contact Information',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <p className="text-muted-foreground leading-relaxed">
            If you have any questions about these Terms of Service, please contact us:
          </p>
          <div className="bg-muted/50 rounded-lg p-4 space-y-2">
            <p className="text-foreground font-semibold">WordScopeAI Legal Team</p>
            <p className="text-muted-foreground">
              Email: <a href="mailto:legal@wordscope.ai" className="text-primary hover:underline">legal@wordscope.ai</a>
            </p>
            <p className="text-muted-foreground">
              General Inquiries: <a href="mailto:hello@wordscope.ai" className="text-primary hover:underline">hello@wordscope.ai</a>
            </p>
          </div>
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
            <Scale className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Terms of Service
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Please read these terms carefully before using WordScopeAI. By using our Service, you agree to these terms.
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
          <p>These Terms of Service were last updated on January 15, 2024.</p>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}

