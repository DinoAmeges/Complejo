import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, MessageCircle, Send, ArrowRight } from 'lucide-react';

const footerLinks = {
  servicios: [
    { label: 'Streaming', href: '/servicios/streaming' },
    { label: 'Academia Digital', href: '/servicios/academia' },
    { label: 'Hosting', href: '/servicios/hosting' },
    { label: 'Pronósticos', href: '/servicios/pronosticos' },
    { label: 'Recargas', href: '/servicios/recargas' },
  ],
  empresa: [
    { label: 'Sobre Nosotros', href: '/nosotros' },
    { label: 'Precios', href: '/precios' },
    { label: 'Contacto', href: '/contacto' },
    { label: 'Blog', href: '/blog' },
  ],
  legal: [
    { label: 'Términos de Servicio', href: '/terminos' },
    { label: 'Política de Privacidad', href: '/privacidad' },
    { label: 'Cookies', href: '/cookies' },
  ],
};

const socialLinks = [
  { icon: MessageCircle, href: 'https://wa.me/1234567890', label: 'WhatsApp' },
  { icon: Send, href: 'https://t.me/complejoalfa', label: 'Telegram' },
  {
    icon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561 19.9312 19.9312 0 005.9932 3.0397.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057 13.1073 13.1073 0 01-1.872-.8923.0766.0766 0 01-.0075-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286 19.8975 19.8975 0 006.0022-3.0397.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286z" />
      </svg>
    ),
    href: 'https://discord.gg/complejoalfa',
    label: 'Discord',
  },
];

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container-tight py-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center space-x-2 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600">
                <span className="text-lg font-bold text-white">CA</span>
              </div>
              <span className="text-xl font-bold">Complejo Alfa</span>
            </Link>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm leading-relaxed">
              Plataforma integral de servicios digitales. Streaming, academia, hosting y más para hacer crecer tu negocio.
            </p>
            <div className="space-y-3 text-sm text-muted-foreground">
              <a href="mailto:info@complejoalfa.com" className="flex items-center gap-2 hover:text-foreground transition-colors">
                <Mail className="h-4 w-4" />
                info@complejoalfa.com
              </a>
              <a href="tel:+541112345678" className="flex items-center gap-2 hover:text-foreground transition-colors">
                <Phone className="h-4 w-4" />
                +54 11 1234-5678
              </a>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Buenos Aires, Argentina
              </div>
            </div>
          </div>

          {/* Links */}
          {[
            { title: 'Servicios', links: footerLinks.servicios },
            { title: 'Empresa', links: footerLinks.empresa },
            { title: 'Legal', links: footerLinks.legal },
          ].map((group) => (
            <div key={group.title}>
              <h3 className="font-semibold text-sm mb-4">{group.title}</h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="mt-12 pt-8 border-t">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-semibold text-sm mb-1">Suscribite a nuestro newsletter</h3>
              <p className="text-sm text-muted-foreground">Recibí las últimas novedades y ofertas exclusivas.</p>
            </div>
            <div className="flex w-full sm:w-auto gap-2">
              <input
                type="email"
                placeholder="tu@email.com"
                className="flex h-11 w-full sm:w-72 rounded-xl border bg-background px-4 py-2.5 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary transition-all"
              />
              <button className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 transition-all">
                Suscribir
                <ArrowRight className="ml-1.5 h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Complejo Alfa. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-1">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl text-muted-foreground hover:text-foreground hover:bg-primary/10 hover:scale-110 transition-all duration-200"
                aria-label={social.label}
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
