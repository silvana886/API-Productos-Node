const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/inventario");

        console.log("✅ MongoDB conectada");
    } catch (error) {
        console.error("❌ Error al conectar MongoDB");
        console.error(error);
        process.exit(1);
    }
};

module.exports = conectarDB;