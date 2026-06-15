import React from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";

import Navbar from "./Components/Navbar";

import RutasPage from "./Components/RUTAS";

import AdminPage from "./Components/AdminPage";

import Footer from "./Components/Footer";

import FloatingButtons from "./Components/FloatingButtons";



function AnimatedSection({ id, children, delay = 0 }) {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <motion.div
      id={id}
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay }}
      style={{ willChange: "opacity, transform" }}
    >
      {children}
    </motion.div>
  );
}

function App() {
  return (
    <>
      <Navbar />
      <main>
        <AnimatedSection id="RUTAS" delay={0.1}>
          <RutasPage />
        </AnimatedSection> 

        <AnimatedSection id="AdminPage" delay={0.2}>
          <AdminPage />
        </AnimatedSection> 



      </main>

      <FloatingButtons />
      <Footer />
    </>
  );
}

export default App;