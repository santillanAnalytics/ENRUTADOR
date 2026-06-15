import { motion } from "framer-motion";

export default function AdminPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: 0.6,
        }}
        className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-xl w-full"
      >
        <div className="text-8xl mb-4">
          🚧
        </div>

        <h1 className="text-4xl font-bold text-blue-700 mb-4">
          En Construcción
        </h1>

        <p className="text-gray-600 text-lg">
          Esta sección estará disponible próximamente.
        </p>

        <p className="text-gray-500 mt-3">
          Estamos trabajando para ofrecer nuevas funcionalidades.
        </p>

        <motion.div
          animate={{
            rotate: [0, 10, -10, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
          }}
          className="text-5xl mt-6"
        >
          ⚙️
        </motion.div>
      </motion.div>
    </div>
  );
}