'use client';

import { motion } from 'framer-motion';
import { Target, Eye, Heart, Users, Award, Globe, Sparkles } from 'lucide-react';

const values = [
  { icon: Target, title: 'Misión', description: 'Empoderar a las personas y empresas con soluciones digitales innovadoras.' },
  { icon: Eye, title: 'Visión', description: 'Ser líderes en servicios digitales en Latinoamérica para 2030.' },
  { icon: Heart, title: 'Valores', description: 'Innovación, integridad, excelencia y compromiso con el cliente.' },
];

const stats = [
  { icon: Users, value: '10,000+', label: 'Clientes activos' },
  { icon: Award, value: '5+', label: 'Años de experiencia' },
  { icon: Globe, value: '15', label: 'Países alcanzados' },
  { icon: Target, value: '99.9%', label: 'Uptime garantizado' },
];

const team = [
  { name: 'Alejandro Rossi', role: 'CEO & Fundador', initials: 'AR' },
  { name: 'María Fernández', role: 'CTO', initials: 'MF' },
  { name: 'Diego Herrera', role: 'Director de Producto', initials: 'DH' },
  { name: 'Sofía Martínez', role: 'Head de Diseño', initials: 'SM' },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export default function NosotrosPage() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative section-padding overflow-hidden">
        <div className="absolute inset-0 mesh-gradient" />
        <div className="absolute inset-0 grid-pattern" />
        <div className="container-tight relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4 text-primary" /> Sobre nosotros
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Construyendo el futuro <span className="gradient-text">digital</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Somos un equipo apasionado por la tecnología, dedicado a crear soluciones digitales que transforman negocios.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container-tight">
          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid gap-6 md:grid-cols-3 mb-20">
            {values.map((v) => (
              <motion.div key={v.title} variants={itemVariants} className="bg-card border rounded-2xl p-8 text-center card-hover">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-5">
                  <v.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">{v.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-20">
            {stats.map((s) => (
              <motion.div key={s.label} variants={itemVariants} className="text-center bg-card border rounded-2xl p-6 card-hover">
                <s.icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                <div className="text-3xl font-bold gradient-text mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>

          <div>
            <h2 className="text-3xl font-bold text-center mb-10">Nuestro <span className="gradient-text">equipo</span></h2>
            <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((member) => (
                <motion.div key={member.name} variants={itemVariants} className="bg-card border rounded-2xl p-6 text-center card-hover">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-white font-bold text-lg mx-auto mb-4">
                    {member.initials}
                  </div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.role}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
