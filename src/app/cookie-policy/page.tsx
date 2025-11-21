'use client';

import { motion } from 'framer-motion';
import { Cookie, Settings, Shield, Info, BarChart3, Lock } from 'lucide-react';
import { Header, Footer } from '../components';
import { fadeInUp, smoothTransition } from '@/lib/animations';

export default function CookiePolicyPage() {
  const cookieTypes = [
    {
      category: 'Essential Cookies',
      icon: Lock,
      description: 'These cookies are necessary for the Service to function and cannot be switched off. They are usually set in response to actions made by you such as setting your privacy preferences, logging in, or filling in forms.',
      cookies: [
        {
          name: 'session_id',
          purpose: 'Maintains your session and authentication state',
          duration: 'Session',
          type: 'First-party'
        },
        {
          name: 'csrf_token',
          purpose: 'Protects against cross-site request forgery attacks',
          duration: 'Session',
          type: 'First-party'
        },
        {
          name: 'preferences',
          purpose: 'Stores your language, theme, and other preferences',
          duration: '1 year',
          type: 'First-party'
        }
      ]
    },
    {
      category: 'Functional Cookies',
      icon: Settings,
      description: 'These cookies enable enhanced functionality and personalization. They may be set by us or by third-party providers whose services we have added to our pages.',
      cookies: [
        {
          name: 'language_preference',
          purpose: 'Remembers your selected language pair for translations',
          duration: '1 year',
          type: 'First-party'
        },
        {
          name: 'theme_preference',
          purpose: 'Stores your dark/light mode preference',
          duration: '1 year',
          type: 'First-party'
        },
        {
          name: 'recent_books',
          purpose: 'Remembers your recently accessed books for quick access',
          duration: '30 days',
          type: 'First-party'
        }
      ]
    },
    {
      category: 'Analytics Cookies',
      icon: BarChart3,
      description: 'These cookies help us understand how visitors interact with our Service by collecting and reporting information anonymously. This helps us improve our Service and user experience.',
      cookies: [
        {
          name: '_ga',
          purpose: 'Google Analytics - Distinguishes unique users',
          duration: '2 years',
          type: 'Third-party'
        },
        {
          name: '_gid',
          purpose: 'Google Analytics - Distinguishes unique users',
          duration: '24 hours',
          type: 'Third-party'
        },
        {
          name: '_gat',
          purpose: 'Google Analytics - Throttles request rate',
          duration: '1 minute',
          type: 'Third-party'
        }
      ]
    },
    {
      category: 'Performance Cookies',
      icon: Info,
      description: 'These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our Service. They help us know which pages are most and least popular.',
      cookies: [
        {
          name: 'performance_metrics',
          purpose: 'Tracks page load times and performance metrics',
          duration: '30 days',
          type: 'First-party'
        },
        {
          name: 'error_tracking',
          purpose: 'Helps identify and fix technical issues',
          duration: '7 days',
          type: 'First-party'
        }
      ]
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
            <Cookie className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Cookie Policy
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Learn about how we use cookies and similar technologies to enhance your experience on WordScopeAI.
          </p>
        </motion.div>

        {/* Introduction */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={smoothTransition}
          className="bg-card rounded-2xl p-6 md:p-8 border border-border mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            What Are Cookies?
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Cookies are small text files that are placed on your device when you visit a website. They are widely used to make websites work 
            more efficiently and provide information to the website owners. Cookies allow a website to recognize your device and store some 
            information about your preferences or past actions.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            WordScopeAI uses cookies and similar tracking technologies to track activity on our Service and store certain information. 
            This helps us provide you with a better experience and improve our Service.
          </p>
        </motion.section>

        {/* Cookie Types */}
        <div className="space-y-8 mb-8">
          {cookieTypes.map((type, index) => (
            <motion.section
              key={type.category}
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ ...smoothTransition, delay: index * 0.1 }}
              className="bg-card rounded-2xl p-6 md:p-8 border border-border"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <type.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl md:text-2xl font-bold text-foreground mb-2">
                    {type.category}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {type.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <h3 className="text-lg font-semibold text-foreground mb-3">
                  Cookies We Use
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Cookie Name</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Purpose</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Duration</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-foreground">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {type.cookies.map((cookie, cookieIndex) => (
                        <tr key={cookieIndex} className="border-b border-border/50">
                          <td className="py-3 px-4 text-sm text-muted-foreground font-mono">{cookie.name}</td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">{cookie.purpose}</td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">{cookie.duration}</td>
                          <td className="py-3 px-4 text-sm text-muted-foreground">
                            <span className={`px-2 py-1 rounded text-xs ${
                              cookie.type === 'First-party' 
                                ? 'bg-primary/10 text-primary' 
                                : 'bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400'
                            }`}>
                              {cookie.type}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.section>
          ))}
        </div>

        {/* Managing Cookies */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.4 }}
          className="bg-card rounded-2xl p-6 md:p-8 border border-border mb-8"
        >
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Settings className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Managing Your Cookie Preferences
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-muted-foreground leading-relaxed">
              You have the right to accept or reject cookies. Most web browsers automatically accept cookies, but you can usually modify your 
              browser settings to decline cookies if you prefer. However, this may prevent you from taking full advantage of our Service.
            </p>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Browser Settings</h3>
              <p className="text-muted-foreground leading-relaxed mb-3">
                You can control cookies through your browser settings. Here&apos;s how to manage cookies in popular browsers:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                <li><strong className="text-foreground">Chrome:</strong> Settings → Privacy and security → Cookies and other site data</li>
                <li><strong className="text-foreground">Firefox:</strong> Options → Privacy & Security → Cookies and Site Data</li>
                <li><strong className="text-foreground">Safari:</strong> Preferences → Privacy → Cookies and website data</li>
                <li><strong className="text-foreground">Edge:</strong> Settings → Privacy, search, and services → Cookies and site permissions</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Cookie Consent</h3>
              <p className="text-muted-foreground leading-relaxed">
                When you first visit our Service, you&apos;ll see a cookie consent banner. You can choose which types of cookies to accept. 
                Essential cookies cannot be disabled as they are necessary for the Service to function.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Third-Party Cookies</h3>
              <p className="text-muted-foreground leading-relaxed">
                Some cookies are placed by third-party services that appear on our pages. We do not control these cookies. 
                To manage third-party cookies, you may need to visit the relevant third-party website or use browser extensions designed 
                to block tracking cookies.
              </p>
            </div>
          </div>
        </motion.section>

        {/* Impact of Disabling */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.5 }}
          className="bg-card rounded-2xl p-6 md:p-8 border border-border mb-8"
        >
          <div className="flex items-start gap-4 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Impact of Disabling Cookies
            </h2>
          </div>
          <div className="space-y-4">
            <p className="text-muted-foreground leading-relaxed">
              If you choose to disable cookies, some features of our Service may not function properly:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
              <li>You may need to log in every time you visit</li>
              <li>Your preferences (language, theme) may not be saved</li>
              <li>Some features may not work as expected</li>
              <li>We won&apos;t be able to personalize your experience</li>
              <li>Performance and error tracking may be limited</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed">
              Essential cookies are required for basic functionality and cannot be disabled. Disabling other cookies may limit your 
              ability to use certain features of the Service.
            </p>
          </div>
        </motion.section>

        {/* Updates */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.6 }}
          className="bg-card rounded-2xl p-6 md:p-8 border border-border mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Updates to This Cookie Policy
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            We may update this Cookie Policy from time to time to reflect changes in our practices or for other operational, legal, 
            or regulatory reasons. We will notify you of any material changes by posting the new Cookie Policy on this page and updating 
            the &quot;Last Updated&quot; date.
          </p>
          <p className="text-muted-foreground leading-relaxed mt-4">
            <strong className="text-foreground">Last Updated:</strong> January 15, 2024
          </p>
        </motion.section>

        {/* Contact */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={{ ...smoothTransition, delay: 0.7 }}
          className="bg-gradient-to-r from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 rounded-2xl p-8 md:p-12 border border-primary/20 text-center"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Questions About Cookies?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            If you have any questions about our use of cookies or this Cookie Policy, please contact us.
          </p>
          <a
            href="mailto:privacy@wordscope.ai"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold"
          >
            Contact Us
          </a>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}

