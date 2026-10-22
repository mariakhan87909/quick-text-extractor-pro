import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ContentSeo from '@/components/tools/ContentSeo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, MessageSquare, Phone, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { CONTACT_COPY } from '@/i18n/copy/contact';
import type { LocaleCode } from '@/i18n/locales';

const CARD_ICONS = [Mail, MessageSquare, Phone, MapPin];

const Contact: React.FC<{ locale?: LocaleCode }> = ({ locale = 'en' }) => {
  const c = CONTACT_COPY[locale] ?? CONTACT_COPY.en;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Simulate form submission
    toast({
      title: c.toastTitle,
      description: c.toastDesc
    });

    // Reset form
    setFormData({
      name: '',
      email: '',
      subject: '',
      message: ''
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <ContentSeo
        slug="/contact"
        locale={locale}
        title={c.metaTitle}
        description={c.metaDescription}
        ogTitle={c.ogTitle}
        ogDescription={c.ogDescription}
        twTitle={c.twTitle}
        twDescription={c.twDescription}
        crumbName={c.crumbName}
        keywords={c.keywords}
        faqs={c.faqs}
      />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ContactPage",
            "name": c.pageName,
            "description": c.pageDesc,
            "url": "https://www.advimagetotext.com/contact",
            "mainEntity": {
              "@type": "Organization",
              "name": "Advance ImageToText",
              "email": "support@advimagetotext.com",
              "url": "https://www.advimagetotext.com"
            }
          })}
        </script>
      </Helmet>
      <Header />

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{c.h1}</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">{c.intro}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Contact Information */}
          <div className="space-y-6">
            {c.cards.map((card, i) => {
              const Icon = CARD_ICONS[i];
              return (
                <Card key={card.title}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Icon className="h-5 w-5 text-primary" />
                      <span>{card.title}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {card.address ? (
                      <address className="text-muted-foreground not-italic">
                        {card.address.map((line, li) => (
                          <React.Fragment key={li}>
                            {line}
                            {li < card.address!.length - 1 && <br />}
                          </React.Fragment>
                        ))}
                      </address>
                    ) : (
                      <>
                        <p className="text-muted-foreground mb-2">{card.line}</p>
                        {card.linkText && (
                          <a href={card.linkHref} className="text-primary hover:underline font-medium">
                            {card.linkText}
                          </a>
                        )}
                        {card.plainValue && <p className="font-medium">{card.plainValue}</p>}
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{c.formTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="name" className="text-sm font-medium mb-2 block">
                        {c.nameLabel}
                      </label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder={c.namePlaceholder}
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="text-sm font-medium mb-2 block">
                        {c.emailLabel}
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder={c.emailPlaceholder}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="text-sm font-medium mb-2 block">
                      {c.subjectLabel}
                    </label>
                    <Input
                      id="subject"
                      name="subject"
                      type="text"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      placeholder={c.subjectPlaceholder}
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="text-sm font-medium mb-2 block">
                      {c.messageLabel}
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      placeholder={c.messagePlaceholder}
                      className="min-h-[120px]"
                    />
                  </div>

                  <Button type="submit" className="w-full">
                    {c.submit}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* FAQ Section */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>{c.faqCardTitle}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {c.bodyFaqs.map((f) => (
                    <div key={f.q}>
                      <h3 className="font-medium mb-2">{f.q}</h3>
                      <p className="text-muted-foreground text-sm">{f.a}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <RelatedLinks currentPath="/contact" locale={locale} />
      <Footer />
    </div>
  );
};

export default Contact;
